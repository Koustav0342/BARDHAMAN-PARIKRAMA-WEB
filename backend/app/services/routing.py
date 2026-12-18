import math
from dataclasses import dataclass
import httpx

from app.config import get_settings

STATION_ORIGIN = {
    "id": "burdwan-station",
    "type": "origin",
    "slug": "burdwan-railway-station",
    "name_bn": "বর্ধমান রেলওয়ে স্টেশন (বর্ধমান জংশন)",
    "name_en": "Burdwan Railway Station (Barddhaman Junction)",
    "latitude": 23.2499126,
    "longitude": 87.8698352,
}


@dataclass
class Waypoint:
    id: str
    item_type: str  # origin | pandal | food
    slug: str
    name_bn: str
    name_en: str
    latitude: float
    longitude: float
    locality_bn: str = ""
    locality_en: str = ""
    visit_minutes: int = 20


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return r * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def optimize_stop_order(origin: Waypoint, stops: list[Waypoint], round_trip: bool = False) -> list[Waypoint]:
    """Nearest-neighbor + 2-opt refinement starting from origin (never claims geodesic == road distance)."""
    if len(stops) <= 2:
        return list(stops)

    remaining = list(stops)
    ordered: list[Waypoint] = []
    current = origin
    while remaining:
        nearest_idx = min(
            range(len(remaining)),
            key=lambda i: haversine_km(current.latitude, current.longitude, remaining[i].latitude, remaining[i].longitude),
        )
        nxt = remaining.pop(nearest_idx)
        ordered.append(nxt)
        current = nxt

    def total_score(seq: list[Waypoint]) -> float:
        pts = [origin] + seq + ([origin] if round_trip else [])
        return sum(haversine_km(pts[i].latitude, pts[i].longitude, pts[i + 1].latitude, pts[i + 1].longitude) for i in range(len(pts) - 1))

    improved = True
    while improved:
        improved = False
        best_dist = total_score(ordered)
        for i in range(len(ordered) - 1):
            for j in range(i + 2, len(ordered) + 1):
                candidate = ordered[:i] + list(reversed(ordered[i:j])) + ordered[j:]
                cand_dist = total_score(candidate)
                if cand_dist + 1e-6 < best_dist:
                    ordered = candidate
                    best_dist = cand_dist
                    improved = True
    return ordered


def _decode_polyline(encoded: str) -> list[list[float]]:
    points: list[list[float]] = []
    index = lat = lng = 0
    while index < len(encoded):
        for is_lng in (False, True):
            shift = result = 0
            while True:
                b = ord(encoded[index]) - 63
                index += 1
                result |= (b & 0x1F) << shift
                shift += 5
                if b < 0x20:
                    break
            d = ~(result >> 1) if (result & 1) else (result >> 1)
            if is_lng:
                lng += d
            else:
                lat += d
        points.append([lat / 1e5, lng / 1e5])
    return points


def _osrm_profile(mode: str) -> tuple[str, float]:
    # Returns (OSRM profile, speed adjustment multiplier for local Bardhaman traffic/toto)
    if mode == "walking":
        return "foot", 1.0
    if mode in ("toto", "public_transport"):
        return "driving", 1.35  # slower urban toto / public transit pace
    if mode == "two_wheeler":
        return "driving", 0.9
    return "driving", 1.0


def _google_mode(mode: str) -> str:
    if mode == "walking":
        return "walking"
    if mode == "public_transport":
        return "transit"
    return "driving"


async def compute_road_route(
    waypoints: list[Waypoint],
    travel_mode: str = "walking",
    optimize_order: bool = True,
    round_trip: bool = False,
) -> dict:
    """
    Calculates actual road/walking route legs using Google Directions API if configured,
    otherwise OpenStreetMap OSRM road network. Never presents straight-line distance as road distance.
    """
    if len(waypoints) < 2:
        return {
            "stops": [],
            "legs": [],
            "polyline": [],
            "total_distance_km": 0.0,
            "total_travel_min": 0,
            "total_visit_min": 0,
            "total_duration_min": 0,
            "routing_provider": "none",
            "is_road_distance": False,
            "notice_bn": "রুট তৈরি করতে অন্তত একটি গন্তব্য নির্বাচন করুন।",
            "notice_en": "Select at least one destination to calculate a route.",
        }

    origin = waypoints[0]
    destinations = waypoints[1:]
    if optimize_order and len(destinations) > 1:
        destinations = optimize_stop_order(origin, destinations, round_trip=round_trip)

    ordered = [origin] + destinations + ([origin] if round_trip else [])
    settings = get_settings()
    directions_key = settings.google_directions_api_key or settings.google_maps_api_key

    # 1. Try Google Directions API when key is configured and <= 25 waypoints
    if directions_key and len(ordered) <= 27:
        try:
            g_mode = _google_mode(travel_mode)
            params: dict[str, str] = {
                "origin": f"{ordered[0].latitude},{ordered[0].longitude}",
                "destination": f"{ordered[-1].latitude},{ordered[-1].longitude}",
                "mode": g_mode,
                "key": directions_key,
            }
            if len(ordered) > 2:
                mid = "|".join(f"{w.latitude},{w.longitude}" for w in ordered[1:-1])
                prefix = "optimize:true|" if optimize_order and g_mode != "transit" else ""
                params["waypoints"] = f"{prefix}{mid}"

            async with httpx.AsyncClient(timeout=12.0) as client:
                resp = await client.get("https://maps.googleapis.com/maps/api/directions/json", params=params)
                data = resp.json()

            if data.get("status") == "OK" and data.get("routes"):
                route = data["routes"][0]
                wp_order = route.get("waypoint_order") or []
                if optimize_order and wp_order and len(ordered) > 2:
                    mids = [ordered[1 + idx] for idx in wp_order]
                    ordered = [ordered[0]] + mids + [ordered[-1]]

                legs_out = []
                total_m = 0
                total_s = 0
                for idx, leg in enumerate(route.get("legs", [])):
                    dist_m = leg.get("distance", {}).get("value", 0)
                    dur_s = leg.get("duration", {}).get("value", 0)
                    total_m += dist_m
                    total_s += dur_s
                    legs_out.append({
                        "from_slug": ordered[idx].slug,
                        "to_slug": ordered[idx + 1].slug,
                        "distance_km": round(dist_m / 1000.0, 2),
                        "duration_min": max(1, round(dur_s / 60.0)),
                    })

                polyline = _decode_polyline(route.get("overview_polyline", {}).get("points", ""))
                visit_min = sum(w.visit_minutes for w in ordered[1:] if w.item_type != "origin")
                travel_min = max(1, round(total_s / 60.0))
                return {
                    "stops": _serialize_stops(ordered, legs_out),
                    "legs": legs_out,
                    "polyline": polyline,
                    "total_distance_km": round(total_m / 1000.0, 2),
                    "total_travel_min": travel_min,
                    "total_visit_min": visit_min,
                    "total_duration_min": travel_min + visit_min,
                    "routing_provider": "google_directions",
                    "is_road_distance": True,
                    "notice_bn": "গুগল ডিরেকশনস এপিআই থেকে বাস্তব সড়ক দূরত্ব হিসাব করা হয়েছে।",
                    "notice_en": "Real road/walking distances computed via Google Directions API.",
                }
        except Exception:
            pass

    # 2. OSRM OpenStreetMap Road Network (handles up to 50 waypoints reliably)
    profile, pace_factor = _osrm_profile(travel_mode)
    coords_str = ";".join(f"{w.longitude},{w.latitude}" for w in ordered)
    osrm_url = f"https://router.project-osrm.org/route/v1/{profile}/{coords_str}"
    try:
        async with httpx.AsyncClient(timeout=12.0) as client:
            resp = await client.get(
                osrm_url,
                params={"overview": "full", "geometries": "geojson", "steps": "false"},
            )
            data = resp.json()

        if data.get("code") == "Ok" and data.get("routes"):
            route = data["routes"][0]
            legs_raw = route.get("legs", [])
            legs_out = []
            total_m = 0.0
            total_s = 0.0
            for idx, leg in enumerate(legs_raw):
                dist_m = float(leg.get("distance", 0.0))
                dur_s = float(leg.get("duration", 0.0)) * pace_factor
                # OSRM foot profile sometimes uses car fallback on public server; normalize realistic walking ~4.5 km/h
                if travel_mode == "walking" and dist_m > 0:
                    walking_s = (dist_m / 1000.0) / 4.3 * 3600.0
                    dur_s = max(dur_s, walking_s)
                total_m += dist_m
                total_s += dur_s
                legs_out.append({
                    "from_slug": ordered[idx].slug,
                    "to_slug": ordered[idx + 1].slug,
                    "distance_km": round(dist_m / 1000.0, 2),
                    "duration_min": max(1, round(dur_s / 60.0)),
                })

            geom_coords = route.get("geometry", {}).get("coordinates", [])
            polyline = [[pt[1], pt[0]] for pt in geom_coords]
            visit_min = sum(w.visit_minutes for w in ordered[1:] if w.item_type != "origin")
            travel_min = max(1, round(total_s / 60.0))
            return {
                "stops": _serialize_stops(ordered, legs_out),
                "legs": legs_out,
                "polyline": polyline,
                "total_distance_km": round(total_m / 1000.0, 2),
                "total_travel_min": travel_min,
                "total_visit_min": visit_min,
                "total_duration_min": travel_min + visit_min,
                "routing_provider": "osrm_openstreetmap",
                "is_road_distance": True,
                "notice_bn": "ওপেনস্ট্রিটম্যাপ (OSRM) সড়ক নেটওয়ার্ক থেকে বাস্তব পথদূরত্ব হিসাব করা হয়েছে (Google Directions Key কনফিগার করলে গুগল রুট সক্রিয় হবে)।",
                "notice_en": "Real road/path distances computed via OpenStreetMap OSRM (configure GOOGLE_DIRECTIONS_API_KEY for Google Directions).",
            }
    except Exception:
        pass

    # 3. Honest fallback when external routing providers are unreachable (explicitly NOT labelled as road distance)
    visit_min = sum(w.visit_minutes for w in ordered[1:] if w.item_type != "origin")
    return {
        "stops": _serialize_stops(ordered, []),
        "legs": [],
        "polyline": [[w.latitude, w.longitude] for w in ordered],
        "total_distance_km": None,
        "total_travel_min": None,
        "total_visit_min": visit_min,
        "total_duration_min": None,
        "routing_provider": "unavailable",
        "is_road_distance": False,
        "notice_bn": "রাউটিং সার্ভারের সাথে সংযোগ সম্ভব হয়নি; তাই আনুমানিক সরলরৈখিক দূরত্বকে সড়ক-দূরত্ব হিসেবে দেখানো হচ্ছে না।",
        "notice_en": "Routing provider unreachable; road distance is unavailable (straight-line distance is intentionally not shown as road distance).",
    }


def _serialize_stops(ordered: list[Waypoint], legs: list[dict]) -> list[dict]:
    out = []
    for idx, w in enumerate(ordered):
        leg_in = legs[idx - 1] if idx > 0 and idx - 1 < len(legs) else None
        out.append({
            "order": idx,
            "id": w.id,
            "item_type": w.item_type,
            "slug": w.slug,
            "name_bn": w.name_bn,
            "name_en": w.name_en,
            "locality_bn": w.locality_bn,
            "locality_en": w.locality_en,
            "latitude": w.latitude,
            "longitude": w.longitude,
            "visit_minutes": 0 if w.item_type == "origin" else w.visit_minutes,
            "leg_distance_km": leg_in["distance_km"] if leg_in else 0.0,
            "leg_duration_min": leg_in["duration_min"] if leg_in else 0,
        })
    return out
