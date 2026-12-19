import asyncio
import json
import re
from datetime import datetime, timezone
import httpx
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import DATA_DIR, get_settings
from app.database.session import Base, SessionLocal, engine
from app.models import (
    AdminUser,
    AudioAsset,
    Cafe,
    Committee,
    FoodCategory,
    GalleryImage,
    GeographicalCoordinate,
    Locality,
    Pandal,
    PandalImage,
    PandalTheme,
    PujaEvent,
    PujaSchedule,
    Quote,
    Restaurant,
    RestaurantImage,
    Route,
    RouteStop,
    SourceReference,
    VerificationRecord,
)
from app.services.routing import STATION_ORIGIN, Waypoint, compute_road_route
from app.services.security import hash_password


def slugify(text: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9]+", "-", text.lower()).strip("-")
    return s or "locality"


def fetch_station_road_matrix(coords: list[tuple[float, float]]) -> tuple[list[float | None], list[int | None], str]:
    """Single OSRM Table API call from Burdwan Railway Station to all points."""
    if not coords:
        return [], [], "none"
    origin = f"{STATION_ORIGIN['longitude']},{STATION_ORIGIN['latitude']}"
    dests = ";".join(f"{lon},{lat}" for lat, lon in coords)
    url = f"https://router.project-osrm.org/table/v1/driving/{origin};{dests}"
    dest_indices = ";".join(str(i + 1) for i in range(len(coords)))
    try:
        with httpx.Client(timeout=12.0) as client:
            r = client.get(
                url,
                params={
                    "sources": "0",
                    "destinations": dest_indices,
                    "annotations": "distance,duration",
                },
            )
            data = r.json()
        if data.get("code") == "Ok":
            dists = data.get("distances", [[]])[0]
            durs = data.get("durations", [[]])[0]
            km_list = [round(d / 1000.0, 2) if d is not None else None for d in dists]
            min_list = [max(2, round((s * 1.25) / 60.0)) if s is not None else None for s in durs]
            return km_list, min_list, "OpenStreetMap OSRM road network"
    except Exception:
        pass
    return [None] * len(coords), [None] * len(coords), "unavailable"


async def seed_database(db: Session) -> dict:
    settings = get_settings()
    now = datetime.now(timezone.utc)

    # 1. Sources
    sources_data = json.loads((DATA_DIR / "sources" / "sources.json").read_text(encoding="utf-8"))
    for s in sources_data:
        existing = db.get(SourceReference, s["id"])
        if not existing:
            db.add(SourceReference(**s))
    db.flush()

    # 2. Food Categories
    categories = [
        ("sweets", "মিষ্টি", "Sweets"),
        ("biryani", "বিরিয়ানি", "Biryani"),
        ("bengali", "বাংলা খাবার", "Bengali Cuisine"),
        ("chinese", "চাইনিজ", "Chinese"),
        ("fast_food", "ফাস্ট ফুড", "Fast Food"),
        ("cafe", "ক্যাফে", "Cafe"),
        ("coffee", "কফি", "Coffee"),
        ("street_food", "স্ট্রিট ফুড", "Street Food"),
        ("budget", "বাজেট খাবার", "Budget Dining"),
    ]
    cat_map: dict[str, FoodCategory] = {}
    for slug, bn, en in categories:
        obj = db.scalar(select(FoodCategory).where(FoodCategory.slug == slug))
        if not obj:
            obj = FoodCategory(slug=slug, name_bn=bn, name_en=en)
            db.add(obj)
            db.flush()
        cat_map[slug] = obj

    # Helper for locality
    def get_or_create_locality(name_bn: str, name_en: str) -> Locality:
        loc_slug = slugify(name_en)
        loc = db.scalar(select(Locality).where(Locality.slug == loc_slug))
        if not loc:
            loc = Locality(slug=loc_slug, name_bn=name_bn, name_en=name_en)
            db.add(loc)
            db.flush()
        return loc

    # 3. Pandals (exactly 30)
    pandals_data = json.loads((DATA_DIR / "pandals" / "pandals_2026.json").read_text(encoding="utf-8"))
    pandal_coords = [(p["latitude"], p["longitude"]) for p in pandals_data]
    p_dists, p_mins, dist_note = fetch_station_road_matrix(pandal_coords)

    pandal_map: dict[str, Pandal] = {}
    for idx, p in enumerate(pandals_data):
        existing = db.scalar(select(Pandal).where(Pandal.slug == p["slug"]))
        if existing:
            pandal_map[p["slug"]] = existing
            # Sync verified image metadata if newly provided in seed JSON
            img = p.get("image")
            if img and img.get("verified"):
                primary = next((i for i in existing.images if i.is_primary), None)
                if primary and not primary.verified:
                    primary.image_url = img["image_url"]
                    primary.source_url = img.get("source_url")
                    primary.photographer = img.get("photographer")
                    primary.year = img.get("year", 2026)
                    primary.license = img.get("license")
                    primary.verified = True
            continue

        loc = get_or_create_locality(p["locality_bn"], p["locality_en"])
        comm = Committee(name_bn=p["committee_name_bn"], name_en=p["committee_name_en"])
        db.add(comm)
        db.flush()

        coord = GeographicalCoordinate(
            latitude=p["latitude"],
            longitude=p["longitude"],
            accuracy_note="OpenStreetMap Nominatim / Bardhaman Town Locality Coordinates",
            source_id="src-osm",
        )
        db.add(coord)
        db.flush()

        pandal = Pandal(
            slug=p["slug"],
            name_bn=p["name_bn"],
            name_en=p["name_en"],
            address_bn=p["address_bn"],
            address_en=p["address_en"],
            puja_style=p["puja_style"],
            description_bn=p["description_bn"],
            description_en=p["description_en"],
            special_attraction_bn=p.get("special_attraction_bn"),
            special_attraction_en=p.get("special_attraction_en"),
            historical_info_bn=p.get("historical_info_bn"),
            historical_info_en=p.get("historical_info_en"),
            route_from_station_bn=p.get("route_from_station_bn"),
            route_from_station_en=p.get("route_from_station_en"),
            walking_available=p.get("walking_available", False),
            toto_available=p.get("toto_available", True),
            estimated_distance_km=p_dists[idx],
            estimated_travel_min=p_mins[idx],
            distance_source_note=dist_note if p_dists[idx] is not None else "road_distance_unavailable",
            verification_status=p.get("verification_status", "partially_verified"),
            last_verified_at=now,
            locality_id=loc.id,
            committee_id=comm.id,
            coordinate_id=coord.id,
            source_id=p.get("source_id"),
        )
        db.add(pandal)
        db.flush()

        theme_status = "verified" if p.get("theme_2026_bn") else "unverified"
        db.add(
            PandalTheme(
                pandal_id=pandal.id,
                year=2026,
                theme_bn=p.get("theme_2026_bn"),
                theme_en=p.get("theme_2026_en"),
                verification_status=theme_status,
                source_id=p.get("source_id"),
            )
        )
        # Store image metadata honestly (no fabricated 2026 photos)
        img = p.get("image")
        db.add(
            PandalImage(
                pandal_id=pandal.id,
                image_url=img["image_url"] if img else None,
                source_url=img["source_url"] if img else None,
                photographer=img["photographer"] if img else None,
                year=2026,
                license=img["license"] if img else None,
                attribution_required=True,
                verified=bool(img and img.get("verified")),
                is_primary=True,
            )
        )
        db.add(
            VerificationRecord(
                entity_type="pandal",
                entity_id=pandal.id,
                status=pandal.verification_status,
                notes="Initial 2026 Bardhaman research seed",
                source_id=p.get("source_id"),
                verified_by="seed_pipeline",
            )
        )
        pandal_map[p["slug"]] = pandal
    db.flush()

    # 4. Restaurants / Food Spots
    food_data = json.loads((DATA_DIR / "restaurants" / "food_spots.json").read_text(encoding="utf-8"))
    f_coords = [(f["latitude"], f["longitude"]) for f in food_data]
    f_dists, _, _ = fetch_station_road_matrix(f_coords)

    for idx, f in enumerate(food_data):
        existing = db.scalar(select(Restaurant).where(Restaurant.slug == f["slug"]))
        if existing:
            continue
        loc = get_or_create_locality(f["locality_bn"], f["locality_en"])
        coord = GeographicalCoordinate(
            latitude=f["latitude"],
            longitude=f["longitude"],
            accuracy_note="Bardhaman Food Locality Coordinates",
            source_id="src-osm",
        )
        db.add(coord)
        db.flush()

        cat = cat_map.get(f["category_slug"], cat_map["bengali"])
        rest = Restaurant(
            slug=f["slug"],
            name_bn=f["name_bn"],
            name_en=f["name_en"],
            kind=f.get("kind", "restaurant"),
            address_bn=f["address_bn"],
            address_en=f["address_en"],
            cuisine_bn=f["cuisine_bn"],
            cuisine_en=f["cuisine_en"],
            price_range=f.get("price_range"),
            price_note_bn=f.get("price_note_bn"),
            price_note_en=f.get("price_note_en"),
            opening_hours_bn=f.get("opening_hours_bn"),
            opening_hours_en=f.get("opening_hours_en"),
            contact_number=f.get("contact_number"),
            website_url=f.get("website_url"),
            description_bn=f.get("description_bn"),
            description_en=f.get("description_en"),
            station_distance_km=f_dists[idx],
            verification_status=f.get("verification_status", "partially_verified"),
            category_id=cat.id,
            locality_id=loc.id,
            coordinate_id=coord.id,
            source_id=f.get("source_id"),
        )
        db.add(rest)
        db.flush()
        if f.get("kind") == "cafe":
            db.add(Cafe(restaurant_id=rest.id, specialty_bn=f["cuisine_bn"], specialty_en=f["cuisine_en"]))
        if f.get("image_url"):
            db.add(
                RestaurantImage(
                    restaurant_id=rest.id,
                    image_url=f["image_url"],
                    attribution=f.get("image_attribution"),
                    verified=True,
                )
            )

    # 5. Curated Circuits, Quotes, Audio, Gallery
    circuits_bundle = json.loads((DATA_DIR / "routes" / "curated_circuits.json").read_text(encoding="utf-8"))
    origin_wp = Waypoint(
        id=STATION_ORIGIN["id"],
        item_type="origin",
        slug=STATION_ORIGIN["slug"],
        name_bn=STATION_ORIGIN["name_bn"],
        name_en=STATION_ORIGIN["name_en"],
        latitude=STATION_ORIGIN["latitude"],
        longitude=STATION_ORIGIN["longitude"],
    )

    for c in circuits_bundle["circuits"]:
        existing_route = db.scalar(select(Route).where(Route.slug == c["slug"]))
        if existing_route:
            continue
        wps = [origin_wp]
        stop_pandals: list[Pandal] = []
        for p_slug in c["pandal_slugs"]:
            p_obj = pandal_map.get(p_slug)
            if p_obj:
                stop_pandals.append(p_obj)
                wps.append(
                    Waypoint(
                        id=str(p_obj.id),
                        item_type="pandal",
                        slug=p_obj.slug,
                        name_bn=p_obj.name_bn,
                        name_en=p_obj.name_en,
                        latitude=p_obj.coordinate.latitude,
                        longitude=p_obj.coordinate.longitude,
                        locality_bn=p_obj.locality.name_bn,
                        locality_en=p_obj.locality.name_en,
                    )
                )
        computed = await compute_road_route(
            wps, travel_mode=c.get("recommended_mode", "walking"), optimize_order=False
        )
        route = Route(
            slug=c["slug"],
            name_bn=c["name_bn"],
            name_en=c["name_en"],
            subtitle_bn=c.get("subtitle_bn"),
            subtitle_en=c.get("subtitle_en"),
            description_bn=c["description_bn"],
            description_en=c["description_en"],
            recommended_mode=c.get("recommended_mode", "walking"),
            total_distance_km=computed.get("total_distance_km"),
            estimated_duration_min=computed.get("total_travel_min"),
            polyline_json=computed.get("polyline"),
            routing_provider=computed.get("routing_provider"),
            verification_status=c.get("verification_status", "verified"),
            source_id=c.get("source_id"),
        )
        db.add(route)
        db.flush()

        legs = computed.get("legs", [])
        for order_idx, p_obj in enumerate(stop_pandals, start=1):
            leg = legs[order_idx - 1] if order_idx - 1 < len(legs) else None
            db.add(
                RouteStop(
                    route_id=route.id,
                    pandal_id=p_obj.id,
                    stop_order=order_idx,
                    leg_distance_km=leg["distance_km"] if leg else None,
                    leg_duration_min=leg["duration_min"] if leg else None,
                )
            )

    for q in circuits_bundle["quotes"]:
        if not db.scalar(select(Quote).where(Quote.text_bn == q["text_bn"])):
            db.add(Quote(**q))

    for a in circuits_bundle["audio_assets"]:
        existing_audio = db.scalar(select(AudioAsset).where(AudioAsset.slug == a["slug"]))
        if existing_audio:
            existing_audio.title_bn = a["title_bn"]
            existing_audio.title_en = a["title_en"]
            existing_audio.audio_url = a["audio_url"]
            existing_audio.fallback_synth = a["fallback_synth"]
            existing_audio.source_url = a["source_url"]
            existing_audio.attribution = a["attribution"]
            existing_audio.license = a["license"]
            existing_audio.duration_seconds = a["duration_seconds"]
        else:
            db.add(AudioAsset(**a))

    for g in circuits_bundle["gallery_images"]:
        if not db.scalar(select(GalleryImage).where(GalleryImage.image_url == g["image_url"])):
            db.add(GalleryImage(**g))

    # 6. Puja Schedule 2026
    sched_bundle = json.loads((DATA_DIR / "schedules" / "puja_schedule_2026.json").read_text(encoding="utf-8"))
    for d in sched_bundle["days"]:
        if db.scalar(select(PujaSchedule).where(PujaSchedule.day_key == d["day_key"])):
            continue
        sched = PujaSchedule(
            day_key=d["day_key"],
            year=2026,
            name_bn=d["name_bn"],
            name_en=d["name_en"],
            date_iso=d["date_iso"],
            date_bn=d["date_bn"],
            date_en=d["date_en"],
            bengali_tithi_bn=d["bengali_tithi_bn"],
            bengali_tithi_en=d["bengali_tithi_en"],
            pushpanjali_bn=d["pushpanjali_bn"],
            pushpanjali_en=d["pushpanjali_en"],
            sandhi_puja_bn=d["sandhi_puja_bn"],
            sandhi_puja_en=d["sandhi_puja_en"],
            evening_aarti_bn=d["evening_aarti_bn"],
            evening_aarti_en=d["evening_aarti_en"],
            verification_status=d.get("verification_status", "verified"),
            source_id=d.get("source_id"),
        )
        db.add(sched)
        db.flush()
        for r in d.get("rituals", []):
            db.add(
                PujaEvent(
                    schedule_id=sched.id,
                    time_bn=r["time_bn"],
                    time_en=r["time_en"],
                    title_bn=r["title_bn"],
                    title_en=r["title_en"],
                    description_bn=r["description_bn"],
                    description_en=r.get("description_en", r["title_en"]),
                )
            )

    # 6.5 Also update Tourist Places count check or keep CORS flexible
    # 7. Default Admin User (only create if no admin user exists yet so owner renames stay exclusive)
    if db.query(AdminUser).count() == 0:
        db.add(
            AdminUser(
                username=settings.admin_default_username,
                password_hash=hash_password(settings.admin_default_password),
                role="superadmin",
                is_active=True,
            )
        )

    db.commit()
    return {"pandals": len(pandal_map), "status": "seeded"}


def main() -> None:
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        res = asyncio.run(seed_database(db))
        print("Seed completed:", res)


if __name__ == "__main__":
    main()
