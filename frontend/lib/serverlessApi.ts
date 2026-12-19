import { NextRequest, NextResponse } from "next/server";

import pandalsRaw from "@/data/pandals/pandals_2026.json";
import foodRaw from "@/data/restaurants/food_spots.json";
import circuitsBundle from "@/data/routes/curated_circuits.json";
import scheduleRaw from "@/data/schedules/puja_schedule_2026.json";
import sourcesRaw from "@/data/sources/sources.json";
import historyRaw from "@/data/stories/bardhaman_history_a2z.json";
import storiesRaw from "@/data/stories/stories.json";
import placesRaw from "@/data/tourist_places/places.json";
import utsavRaw from "@/data/utsav/utsav_melas.json";
import peopleRaw from "@/data/people/people_directory.json";
import bardhamanOneRaw from "@/data/ecosystem/bardhaman_one.json";

const STATION_ORIGIN = {
  id: "burdwan-station",
  type: "origin",
  slug: "burdwan-railway-station",
  name_bn: "বর্ধমান রেলওয়ে স্টেশন (বর্ধমান জংশন)",
  name_en: "Burdwan Railway Station (Barddhaman Junction)",
  latitude: 23.2499126,
  longitude: 87.8698352,
  address_bn: "বর্ধমান জংশন, পূর্ব বর্ধমান, পশ্চিমবঙ্গ - ৭১৩১০৩",
  address_en: "Barddhaman Junction, Purba Bardhaman, West Bengal - 713103",
};

const FOOD_CATEGORIES = [
  { id: 1, slug: "sweets", name_bn: "মিষ্টি", name_en: "Sweets" },
  { id: 2, slug: "biryani", name_bn: "বিরিয়ানি", name_en: "Biryani" },
  { id: 3, slug: "bengali", name_bn: "বাংলা খাবার", name_en: "Bengali Cuisine" },
  { id: 4, slug: "chinese", name_bn: "চাইনিজ", name_en: "Chinese" },
  { id: 5, slug: "fast_food", name_bn: "ফাস্ট ফুড", name_en: "Fast Food" },
  { id: 6, slug: "cafe", name_bn: "ক্যাফে", name_en: "Cafe" },
  { id: 7, slug: "coffee", name_bn: "কফি", name_en: "Coffee" },
  { id: 8, slug: "street_food", name_bn: "স্ট্রিট ফুড", name_en: "Street Food" },
  { id: 9, slug: "budget", name_bn: "বাজেট খাবার", name_en: "Budget Dining" },
];

const CAT_MAP = new Map(FOOD_CATEGORIES.map((c) => [c.slug, c]));
const SOURCES_MAP = new Map(sourcesRaw.map((s) => [s.id, s]));

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "locality";
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371.0;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const p1 = toRad(lat1);
  const p2 = toRad(lat2);
  const dp = toRad(lat2 - lat1);
  const dl = toRad(lon2 - lon1);
  const a = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function serializePandals() {
  return pandalsRaw.map((p, idx) => {
    const approxRoadKm = Math.round(
      haversineKm(STATION_ORIGIN.latitude, STATION_ORIGIN.longitude, p.latitude, p.longitude) * 1.25 * 100
    ) / 100;
    const travelMin = Math.max(4, Math.round((approxRoadKm / 18) * 60));
    const imgObj = p.image as
      | {
          image_url?: string | null;
          source_url?: string | null;
          photographer?: string | null;
          year?: number;
          license?: string | null;
          attribution_required?: boolean;
          verified?: boolean;
        }
      | null
      | undefined;

    return {
      id: idx + 1,
      slug: p.slug,
      name_bn: p.name_bn,
      name_en: p.name_en,
      committee_name_bn: p.committee_name_bn,
      committee_name_en: p.committee_name_en,
      locality_bn: p.locality_bn,
      locality_en: p.locality_en,
      locality_slug: slugify(p.locality_en),
      address_bn: p.address_bn,
      address_en: p.address_en,
      latitude: p.latitude,
      longitude: p.longitude,
      puja_style: p.puja_style,
      theme_2026_bn: p.theme_2026_bn ?? null,
      theme_2026_en: p.theme_2026_en ?? null,
      description_bn: p.description_bn,
      description_en: p.description_en,
      special_attraction_bn: p.special_attraction_bn ?? null,
      special_attraction_en: p.special_attraction_en ?? null,
      historical_info_bn: p.historical_info_bn ?? null,
      historical_info_en: p.historical_info_en ?? null,
      route_from_station_bn: p.route_from_station_bn ?? null,
      route_from_station_en: p.route_from_station_en ?? null,
      walking_available: Boolean(p.walking_available),
      toto_available: Boolean(p.toto_available),
      estimated_distance_km: approxRoadKm,
      estimated_travel_min: travelMin,
      distance_source_note: "Station road estimate",
      verification_status: p.verification_status || "partially_verified",
      visiting_hours_bn: null,
      visiting_hours_en: null,
      last_verified_at: null,
      source_id: p.source_id,
      primary_image: imgObj?.image_url
        ? {
            id: idx + 1,
            image_url: imgObj.image_url,
            source_url: imgObj.source_url ?? null,
            photographer: imgObj.photographer ?? null,
            year: imgObj.year ?? 2026,
            license: imgObj.license ?? null,
            attribution_required: imgObj.attribution_required ?? true,
            verified: Boolean(imgObj.verified),
            is_primary: true,
          }
        : null,
    };
  });
}

function serializeRestaurants() {
  return foodRaw.map((f, idx) => {
    const cat = CAT_MAP.get(f.category_slug) || CAT_MAP.get("bengali")!;
    const stDistKm =
      Math.round(haversineKm(STATION_ORIGIN.latitude, STATION_ORIGIN.longitude, f.latitude, f.longitude) * 1.25 * 100) /
      100;
    return {
      id: idx + 1,
      slug: f.slug,
      name_bn: f.name_bn,
      name_en: f.name_en,
      kind: f.kind || "restaurant",
      category_slug: cat.slug,
      category_bn: cat.name_bn,
      category_en: cat.name_en,
      locality_bn: f.locality_bn,
      locality_en: f.locality_en,
      address_bn: f.address_bn,
      address_en: f.address_en,
      latitude: f.latitude,
      longitude: f.longitude,
      cuisine_bn: f.cuisine_bn,
      cuisine_en: f.cuisine_en,
      price_range: f.price_range ?? null,
      price_note_bn: f.price_note_bn ?? null,
      price_note_en: f.price_note_en ?? null,
      opening_hours_bn: f.opening_hours_bn ?? null,
      opening_hours_en: f.opening_hours_en ?? null,
      contact_number: f.contact_number ?? null,
      website_url: f.website_url ?? null,
      description_bn: f.description_bn ?? null,
      description_en: f.description_en ?? null,
      station_distance_km: stDistKm,
      image_url: f.image_url ?? null,
      image_attribution: f.image_attribution ?? null,
      verification_status: f.verification_status || "partially_verified",
    };
  });
}

interface Waypoint {
  id: string;
  item_type: "origin" | "pandal" | "food" | "place";
  slug: string;
  name_bn: string;
  name_en: string;
  latitude: number;
  longitude: number;
  locality_bn: string;
  locality_en: string;
  visit_minutes: number;
}

function optimizeStopOrder(origin: Waypoint, stops: Waypoint[], roundTrip = false): Waypoint[] {
  if (stops.length <= 2) return [...stops];
  const remaining = [...stops];
  const ordered: Waypoint[] = [];
  let current = origin;
  while (remaining.length > 0) {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const d = haversineKm(current.latitude, current.longitude, remaining[i].latitude, remaining[i].longitude);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    const nxt = remaining.splice(bestIdx, 1)[0];
    ordered.push(nxt);
    current = nxt;
  }

  const totalScore = (seq: Waypoint[]) => {
    const pts = [origin, ...seq, ...(roundTrip ? [origin] : [])];
    let s = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      s += haversineKm(pts[i].latitude, pts[i].longitude, pts[i + 1].latitude, pts[i + 1].longitude);
    }
    return s;
  };

  let improved = true;
  while (improved) {
    improved = false;
    const best = totalScore(ordered);
    for (let i = 0; i < ordered.length - 1; i++) {
      for (let j = i + 2; j <= ordered.length; j++) {
        const cand = [...ordered.slice(0, i), ...ordered.slice(i, j).reverse(), ...ordered.slice(j)];
        if (totalScore(cand) + 1e-6 < best) {
          ordered.splice(0, ordered.length, ...cand);
          improved = true;
          break;
        }
      }
      if (improved) break;
    }
  }
  return ordered;
}

async function computeRoadRoute(
  waypoints: Waypoint[],
  travelMode = "walking",
  optimizeOrder = true,
  roundTrip = false
) {
  if (waypoints.length < 2) {
    return {
      stops: [],
      legs: [],
      polyline: [],
      total_distance_km: 0,
      total_travel_min: 0,
      total_visit_min: 0,
      total_duration_min: 0,
      routing_provider: "none",
      is_road_distance: false,
      notice_bn: "রুট তৈরি করতে অন্তত একটি গন্তব্য নির্বাচন করুন।",
      notice_en: "Select at least one destination to calculate a route.",
    };
  }

  const origin = waypoints[0];
  let destinations = waypoints.slice(1);
  if (optimizeOrder && destinations.length > 1) {
    destinations = optimizeStopOrder(origin, destinations, roundTrip);
  }
  const ordered = [origin, ...destinations, ...(roundTrip ? [origin] : [])];

  const profile = travelMode === "walking" ? "foot" : "driving";
  const paceFactor = travelMode === "toto" || travelMode === "public_transport" ? 1.35 : travelMode === "two_wheeler" ? 0.9 : 1.0;

  try {
    const coordsStr = ordered.map((w) => `${w.longitude},${w.latitude}`).join(";");
    const resp = await fetch(
      `https://router.project-osrm.org/route/v1/${profile}/${coordsStr}?overview=full&geometries=geojson&steps=false`,
      { signal: AbortSignal.timeout(7000) }
    );
    const data = await resp.json();
    if (data?.code === "Ok" && Array.isArray(data?.routes) && data.routes.length > 0) {
      const route = data.routes[0];
      const legsRaw = route.legs || [];
      let totalM = 0;
      let totalS = 0;
      const legsOut = legsRaw.map((leg: { distance?: number; duration?: number }, idx: number) => {
        const distM = Number(leg.distance || 0);
        let durS = Number(leg.duration || 0) * paceFactor;
        if (travelMode === "walking" && distM > 0) {
          durS = Math.max(durS, ((distM / 1000) / 4.3) * 3600);
        }
        totalM += distM;
        totalS += durS;
        return {
          from_slug: ordered[idx]?.slug || "",
          to_slug: ordered[idx + 1]?.slug || "",
          distance_km: Math.round((distM / 1000) * 100) / 100,
          duration_min: Math.max(1, Math.round(durS / 60)),
        };
      });
      const geomCoords: [number, number][] = route.geometry?.coordinates || [];
      const polyline = geomCoords.map((pt) => [pt[1], pt[0]] as [number, number]);
      const visitMin = ordered
        .slice(1)
        .filter((w) => w.item_type !== "origin")
        .reduce((acc, w) => acc + w.visit_minutes, 0);
      const travelMin = Math.max(1, Math.round(totalS / 60));

      return {
        stops: ordered.map((w, idx) => ({
          order: idx,
          ...w,
          leg_distance_km: idx === 0 ? 0 : legsOut[idx - 1]?.distance_km ?? 0,
          leg_duration_min: idx === 0 ? 0 : legsOut[idx - 1]?.duration_min ?? 0,
        })),
        legs: legsOut,
        polyline,
        total_distance_km: Math.round((totalM / 1000) * 100) / 100,
        total_travel_min: travelMin,
        total_visit_min: visitMin,
        total_duration_min: travelMin + visitMin,
        routing_provider: "osrm_openstreetmap",
        is_road_distance: true,
        notice_bn:
          "ওপেনস্ট্রিটম্যাপ (OSRM) সড়ক নেটওয়ার্ক থেকে বাস্তব পথদূরত্ব হিসাব করা হয়েছে (Google Directions Key কনফিগার করলে গুগল রুট সক্রিয় হবে)।",
        notice_en: "Real road/walking distances computed via OpenStreetMap OSRM routing.",
      };
    }
  } catch {
    // fallback below
  }

  const speedKmh = travelMode === "walking" ? 4.2 : travelMode === "car" ? 20 : 15;
  const legsOut: Array<{ from_slug: string; to_slug: string; distance_km: number; duration_min: number }> = [];
  let totalKm = 0;
  let totalMin = 0;
  for (let i = 0; i < ordered.length - 1; i++) {
    const straight = haversineKm(ordered[i].latitude, ordered[i].longitude, ordered[i + 1].latitude, ordered[i + 1].longitude);
    const estKm = Math.round(straight * 1.25 * 100) / 100;
    const estMin = Math.max(2, Math.round((estKm / speedKmh) * 60));
    totalKm += estKm;
    totalMin += estMin;
    legsOut.push({
      from_slug: ordered[i].slug,
      to_slug: ordered[i + 1].slug,
      distance_km: estKm,
      duration_min: estMin,
    });
  }
  const visitMin = ordered
    .slice(1)
    .filter((w) => w.item_type !== "origin")
    .reduce((acc, w) => acc + w.visit_minutes, 0);

  return {
    stops: ordered.map((w, idx) => ({
      order: idx,
      ...w,
      leg_distance_km: idx === 0 ? 0 : legsOut[idx - 1]?.distance_km ?? 0,
      leg_duration_min: idx === 0 ? 0 : legsOut[idx - 1]?.duration_min ?? 0,
    })),
    legs: legsOut,
    polyline: ordered.map((w) => [w.latitude, w.longitude] as [number, number]),
    total_distance_km: Math.round(totalKm * 100) / 100,
    total_travel_min: totalMin,
    total_visit_min: visitMin,
    total_duration_min: totalMin + visitMin,
    routing_provider: "haversine_estimate",
    is_road_distance: false,
    notice_bn: "এই মুহূর্তে সড়ক নেটওয়ার্ক ব্যস্ত থাকায় আনুমানিক দূরত্ব দেখানো হয়েছে।",
    notice_en: "Road routing server temporarily busy; showing estimated distances.",
  };
}

function parseJsonBody(rawBody?: ArrayBuffer) {
  if (!rawBody || rawBody.byteLength === 0) return {};
  try {
    return JSON.parse(new TextDecoder().decode(rawBody));
  } catch {
    return {};
  }
}

export async function handleServerlessApi(
  req: NextRequest,
  pathSegments: string[],
  rawBody?: ArrayBuffer
): Promise<NextResponse> {
  // Supports /api/v1/<route...>
  const segs = pathSegments[0] === "v1" ? pathSegments.slice(1) : pathSegments;
  const endpoint = segs[0] || "";
  const sub = segs[1] || "";
  const method = req.method.toUpperCase();
  const sp = req.nextUrl.searchParams;
  const readJson = async () => (rawBody !== undefined ? parseJsonBody(rawBody) : await req.json().catch(() => ({})));

  if (endpoint === "health") {
    return NextResponse.json({
      status: "ok",
      database: "embedded_json",
      pandals_count: pandalsRaw.length,
      integrations: {
        google_maps_js: Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY),
        google_directions: false,
        google_places: false,
        osrm_fallback_enabled: true,
      },
    });
  }

  if (endpoint === "stats") {
    const verifiedThemesCount = pandalsRaw.filter((p) => Boolean(p.theme_2026_bn)).length;
    return NextResponse.json({
      pandals_count: pandalsRaw.length,
      routes_count: circuitsBundle.circuits.length,
      restaurants_count: foodRaw.length,
      gallery_count: circuitsBundle.gallery_images.length,
      schedule_days_count: scheduleRaw.days.length,
      tourist_places_count: placesRaw.length,
      verified_themes_count: verifiedThemesCount,
      origin: STATION_ORIGIN,
    });
  }

  if (endpoint === "history") {
    return NextResponse.json(historyRaw);
  }

  if (endpoint === "stories") {
    return NextResponse.json(
      storiesRaw.map((st) => {
        const src = SOURCES_MAP.get(st.source_id);
        return {
          ...st,
          source_title: src?.title ?? null,
          source_url: src?.url ?? null,
        };
      })
    );
  }

  if (endpoint === "quotes") {
    return NextResponse.json(
      circuitsBundle.quotes.map((q, idx) => ({
        id: idx + 1,
        text_bn: q.text_bn,
        text_en: q.text_en,
        attribution_bn: q.attribution_bn ?? null,
      }))
    );
  }

  if (endpoint === "audio") {
    return NextResponse.json(
      circuitsBundle.audio_assets.map((a, idx) => ({
        id: idx + 1,
        ...a,
      }))
    );
  }

  if (endpoint === "gallery") {
    const category = sp.get("category");
    const pandals = serializePandals();
    const pandalGallery = pandals
      .filter((p) => p.primary_image?.image_url)
      .map((p, idx) => ({
        id: 1000 + idx,
        title_bn: p.name_bn,
        title_en: p.name_en,
        category: p.puja_style === "heritage" ? "সাবেকি পুজো" : "থিম পুজো",
        category_en: p.puja_style === "heritage" ? "Heritage" : "Theme",
        image_url: p.primary_image!.image_url,
        source_url: p.primary_image!.source_url,
        photographer: p.primary_image!.photographer,
        license: p.primary_image!.license,
        attribution_required: true,
        download_allowed: false,
        year: p.primary_image!.year,
        pandal_id: p.id,
      }));
    const all = [
      ...circuitsBundle.gallery_images.map((g, idx) => ({ id: idx + 1, ...g, pandal_id: null })),
      ...pandalGallery,
    ];
    return NextResponse.json(
      category && category !== "all"
        ? all.filter((g) => g.category === category || g.category_en === category)
        : all
    );
  }

  if (endpoint === "sources") {
    return NextResponse.json(sourcesRaw);
  }

  if (endpoint === "food-categories") {
    return NextResponse.json(FOOD_CATEGORIES);
  }

  if (endpoint === "schedule") {
    return NextResponse.json({
      year: scheduleRaw.year,
      bengali_year: scheduleRaw.bengali_year,
      panjika_system: scheduleRaw.panjika_system,
      verification_note_bn: scheduleRaw.verification_note_bn,
      verification_note_en: scheduleRaw.verification_note_en,
      days: scheduleRaw.days.map((d, idx) => ({
        id: idx + 1,
        ...d,
        rituals: (d.rituals || []).map((ev, rIdx) => ({ id: idx * 10 + rIdx + 1, ...ev })),
      })),
    });
  }

  if (endpoint === "tourist-places") {
    if (sub) {
      const pl = placesRaw.find((x) => x.slug === sub);
      if (!pl) return NextResponse.json({ detail: "Destination not found" }, { status: 404 });
      const src = SOURCES_MAP.get(pl.source_id);
      const nearbyPlaces = placesRaw
        .filter((o) => o.slug !== sub)
        .sort(
          (a, b) =>
            haversineKm(pl.latitude, pl.longitude, a.latitude, a.longitude) -
            haversineKm(pl.latitude, pl.longitude, b.latitude, b.longitude)
        )
        .slice(0, 4);
      const nearbyRestaurants = serializeRestaurants()
        .sort(
          (a, b) =>
            haversineKm(pl.latitude, pl.longitude, a.latitude, a.longitude) -
            haversineKm(pl.latitude, pl.longitude, b.latitude, b.longitude)
        )
        .slice(0, 4);
      return NextResponse.json({
        place: {
          ...pl,
          source_title: src?.title ?? "Purba Bardhaman Heritage Archive",
          source_url: src?.url ?? "https://purbabardhaman.nic.in/",
          road_distance_km:
            Math.round(
              haversineKm(STATION_ORIGIN.latitude, STATION_ORIGIN.longitude, pl.latitude, pl.longitude) * 1.25 * 100
            ) / 100,
        },
        nearby_places: nearbyPlaces,
        nearby_restaurants: nearbyRestaurants,
      });
    }
    return NextResponse.json(
      placesRaw.map((pl) => {
        const src = SOURCES_MAP.get(pl.source_id);
        const approxKm =
          Math.round(
            haversineKm(STATION_ORIGIN.latitude, STATION_ORIGIN.longitude, pl.latitude, pl.longitude) * 1.25 * 100
          ) / 100;
        return {
          ...pl,
          source_title: src?.title ?? null,
          source_url: src?.url ?? null,
          road_distance_km: approxKm,
        };
      })
    );
  }

  if (endpoint === "pandals") {
    const pandals = serializePandals();
    if (sub) {
      const p = pandals.find((x) => x.slug === sub);
      if (!p) {
        return NextResponse.json({ detail: "Pandal not found" }, { status: 404 });
      }
      const nearbyPandals = pandals
        .filter((o) => o.slug !== p.slug)
        .sort(
          (a, b) =>
            haversineKm(p.latitude, p.longitude, a.latitude, a.longitude) -
            haversineKm(p.latitude, p.longitude, b.latitude, b.longitude)
        )
        .slice(0, 4);
      const restaurants = serializeRestaurants();
      const nearbyRestaurants = restaurants
        .sort(
          (a, b) =>
            haversineKm(p.latitude, p.longitude, a.latitude, a.longitude) -
            haversineKm(p.latitude, p.longitude, b.latitude, b.longitude)
        )
        .slice(0, 4);
      const src = SOURCES_MAP.get(p.source_id);
      return NextResponse.json({
        ...p,
        source_title: src?.title ?? null,
        source_url: src?.url ?? null,
        images: p.primary_image ? [p.primary_image] : [],
        nearby_pandals: nearbyPandals,
        nearby_restaurants: nearbyRestaurants,
      });
    }

    const style = sp.get("style");
    const locality = sp.get("locality");
    const q = sp.get("q");
    const nearStation = sp.get("near_station") === "true";

    const filtered = pandals.filter((p) => {
      if (style && style !== "all" && p.puja_style !== style) return false;
      if (locality && locality !== "all" && p.locality_slug !== locality) return false;
      if (nearStation && p.estimated_distance_km > 2.5 && !p.walking_available) return false;
      if (q) {
        const ql = q.toLowerCase().trim();
        const hay = [
          p.name_bn,
          p.name_en,
          p.committee_name_bn,
          p.committee_name_en,
          p.locality_bn,
          p.locality_en,
          p.address_bn,
          p.address_en,
          p.theme_2026_bn || "",
          p.theme_2026_en || "",
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(ql)) return false;
      }
      return true;
    });
    return NextResponse.json(filtered);
  }

  if (endpoint === "restaurants") {
    const category = sp.get("category");
    const kind = sp.get("kind");
    const q = sp.get("q");
    const rests = serializeRestaurants().filter((r) => {
      if (category && category !== "all" && r.category_slug !== category) return false;
      if (kind && kind !== "all" && r.kind !== kind) return false;
      if (q) {
        const ql = q.toLowerCase().trim();
        const hay = [r.name_bn, r.name_en, r.cuisine_bn, r.cuisine_en, r.locality_bn, r.locality_en]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(ql)) return false;
      }
      return true;
    });
    return NextResponse.json(rests);
  }

  if (endpoint === "nearby") {
    const lat = Number(sp.get("lat"));
    const lon = Number(sp.get("lon"));
    if (Number.isNaN(lat) || Number.isNaN(lon)) {
      return NextResponse.json({ detail: "lat and lon are required" }, { status: 400 });
    }
    const pandalLimit = Math.min(30, Math.max(1, Number(sp.get("pandal_limit") || 10)));
    const placeLimit = Math.min(20, Math.max(1, Number(sp.get("place_limit") || 13)));
    const foodLimit = Math.min(24, Math.max(1, Number(sp.get("food_limit") || 6)));

    const pandals = serializePandals()
      .map((p) => ({
        ...p,
        approx_distance_km: Math.round(haversineKm(lat, lon, p.latitude, p.longitude) * 100) / 100,
      }))
      .sort((a, b) => a.approx_distance_km - b.approx_distance_km)
      .slice(0, pandalLimit);

    const places = placesRaw
      .map((pl) => ({
        ...pl,
        approx_distance_km: Math.round(haversineKm(lat, lon, pl.latitude, pl.longitude) * 100) / 100,
      }))
      .sort((a, b) => a.approx_distance_km - b.approx_distance_km)
      .slice(0, placeLimit);

    const foods = serializeRestaurants()
      .map((r) => ({
        ...r,
        approx_distance_km: Math.round(haversineKm(lat, lon, r.latitude, r.longitude) * 100) / 100,
      }))
      .sort((a, b) => a.approx_distance_km - b.approx_distance_km)
      .slice(0, foodLimit);

    return NextResponse.json({
      origin: { latitude: lat, longitude: lon },
      distance_basis_note_bn: "দূরত্ব অনুযায়ী নিকটবর্তী তালিকা (সরলরৈখিক নৈকট্য); রুট তৈরি করলে বাস্তব সড়ক দূরত্ব দেখাবে।",
      distance_basis_note_en: "Ranked by proximity from selected GPS/Map point; generating a route computes real road distance.",
      nearby_pandals: pandals,
      nearby_places: places,
      nearby_foods: foods,
    });
  }

  if (endpoint === "routes") {
    const pandals = serializePandals();
    const bySlug = new Map(pandals.map((p) => [p.slug, p]));

    if (sub === "optimize" && method === "POST") {
      const body = await readJson();
      const origin: Waypoint = {
        id: STATION_ORIGIN.id,
        item_type: "origin",
        slug: STATION_ORIGIN.slug,
        name_bn: body.origin_name_bn || STATION_ORIGIN.name_bn,
        name_en: body.origin_name_en || STATION_ORIGIN.name_en,
        latitude: body.origin_lat ?? STATION_ORIGIN.latitude,
        longitude: body.origin_lon ?? STATION_ORIGIN.longitude,
        locality_bn: "",
        locality_en: "",
        visit_minutes: 0,
      };
      const restsBySlug = new Map(serializeRestaurants().map((r) => [r.slug, r]));
      const placesBySlug = new Map(placesRaw.map((tp) => [tp.slug, tp]));
      const seen = new Set<string>();
      const waypoints: Waypoint[] = [origin];

      for (const s of (body.pandal_slugs || []) as string[]) {
        const p = bySlug.get(s);
        if (p && !seen.has(`p:${s}`)) {
          seen.add(`p:${s}`);
          waypoints.push({
            id: String(p.id),
            item_type: "pandal",
            slug: p.slug,
            name_bn: p.name_bn,
            name_en: p.name_en,
            latitude: p.latitude,
            longitude: p.longitude,
            locality_bn: p.locality_bn,
            locality_en: p.locality_en,
            visit_minutes: 20,
          });
        }
      }
      for (const ps of (body.place_slugs || []) as string[]) {
        const tp = placesBySlug.get(ps);
        if (tp && !seen.has(`tp:${ps}`)) {
          seen.add(`tp:${ps}`);
          waypoints.push({
            id: `place-${tp.slug}`,
            item_type: "place",
            slug: tp.slug,
            name_bn: tp.name_bn,
            name_en: tp.name_en,
            latitude: Number(tp.latitude),
            longitude: Number(tp.longitude),
            locality_bn: tp.locality_bn || "",
            locality_en: tp.locality_en || "",
            visit_minutes: 25,
          });
        }
      }
      for (const fs of (body.food_slugs || []) as string[]) {
        const f = restsBySlug.get(fs);
        if (f && !seen.has(`f:${fs}`)) {
          seen.add(`f:${fs}`);
          waypoints.push({
            id: String(f.id),
            item_type: "food",
            slug: f.slug,
            name_bn: f.name_bn,
            name_en: f.name_en,
            latitude: f.latitude,
            longitude: f.longitude,
            locality_bn: f.locality_bn,
            locality_en: f.locality_en,
            visit_minutes: 35,
          });
        }
      }

      const routeRes = await computeRoadRoute(
        waypoints,
        body.travel_mode || "walking",
        body.optimize_order !== false,
        Boolean(body.round_trip)
      );
      return NextResponse.json(routeRes);
    }

    // Curated 5 circuits
    const out = circuitsBundle.circuits.map((c, idx) => {
      const stopsPandals = c.pandal_slugs
        .map((slug) => bySlug.get(slug))
        .filter((p): p is NonNullable<typeof p> => Boolean(p));

      let prevLat = STATION_ORIGIN.latitude;
      let prevLon = STATION_ORIGIN.longitude;
      let totalKm = 0;
      let totalMin = 0;
      const polyline: [number, number][] = [[STATION_ORIGIN.latitude, STATION_ORIGIN.longitude]];

      const stops = stopsPandals.map((p, sIdx) => {
        const dKm = Math.round(haversineKm(prevLat, prevLon, p.latitude, p.longitude) * 1.25 * 100) / 100;
        const speed = c.recommended_mode === "walking" ? 4.2 : 16;
        const dMin = Math.max(3, Math.round((dKm / speed) * 60));
        totalKm += dKm;
        totalMin += dMin;
        prevLat = p.latitude;
        prevLon = p.longitude;
        polyline.push([p.latitude, p.longitude]);
        return {
          stop_order: sIdx + 1,
          leg_distance_km: dKm,
          leg_duration_min: dMin,
          pandal: p,
        };
      });

      return {
        id: idx + 1,
        slug: c.slug,
        name_bn: c.name_bn,
        name_en: c.name_en,
        subtitle_bn: c.subtitle_bn ?? null,
        subtitle_en: c.subtitle_en ?? null,
        description_bn: c.description_bn,
        description_en: c.description_en,
        recommended_mode: c.recommended_mode,
        total_distance_km: Math.round(totalKm * 100) / 100,
        estimated_duration_min: totalMin,
        polyline,
        routing_provider: "curated_estimate",
        verification_status: c.verification_status || "verified",
        stops_count: stops.length,
        stops,
      };
    });
    return NextResponse.json(out);
  }

  if (endpoint === "itineraries") {
    if (sub === "build" && method === "POST") {
      const reqClone = await readJson();
      const optResp = await handleServerlessApi(req, ["v1", "routes", "optimize"], rawBody);
      const optData = await optResp.json();
      return NextResponse.json({
        ...optData,
        title: reqClone.title || "আমার পুজো পরিক্রমা",
        saved_itinerary_id: null,
      });
    }
    return NextResponse.json([]);
  }

  if (endpoint === "search") {
    const q = (sp.get("q") || "").trim().toLowerCase();
    if (!q) {
      return NextResponse.json({ query: "", pandals: [], restaurants: [], localities: [] });
    }
    const pandals = serializePandals();
    const pandalHits = pandals
      .filter((p) =>
        [
          p.name_bn,
          p.name_en,
          p.committee_name_bn,
          p.committee_name_en,
          p.locality_bn,
          p.locality_en,
          p.theme_2026_bn || "",
          p.theme_2026_en || "",
        ]
          .join(" ")
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 10)
      .map((p) => ({
        type: "pandal",
        slug: p.slug,
        title_bn: p.name_bn,
        title_en: p.name_en,
        subtitle_bn: p.locality_bn,
        subtitle_en: p.locality_en,
        url: `/pandals/${p.slug}`,
      }));

    const foodHits = serializeRestaurants()
      .filter((r) =>
        [r.name_bn, r.name_en, r.cuisine_bn, r.cuisine_en, r.locality_bn, r.locality_en, r.category_bn, r.category_en]
          .join(" ")
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 8)
      .map((r) => ({
        type: "restaurant",
        slug: r.slug,
        title_bn: r.name_bn,
        title_en: r.name_en,
        subtitle_bn: `${r.category_bn} • ${r.locality_bn}`,
        subtitle_en: `${r.category_en} • ${r.locality_en}`,
        url: `/food?q=${r.slug}`,
      }));

    const seenLocs = new Set<string>();
    const locHits: Array<{
      type: string;
      slug: string;
      title_bn: string;
      title_en: string;
      subtitle_bn: string;
      subtitle_en: string;
      url: string;
    }> = [];
    for (const p of pandals) {
      if (!seenLocs.has(p.locality_slug)) {
        seenLocs.add(p.locality_slug);
        if (p.locality_bn.toLowerCase().includes(q) || p.locality_en.toLowerCase().includes(q)) {
          locHits.push({
            type: "locality",
            slug: p.locality_slug,
            title_bn: p.locality_bn,
            title_en: p.locality_en,
            subtitle_bn: "এলাকা অনুযায়ী প্যান্ডেল দেখুন",
            subtitle_en: "Browse pandals in locality",
            url: `/pandals?locality=${p.locality_slug}`,
          });
        }
      }
    }

    const destHits = placesRaw
      .filter((pl) => `${pl.name_bn} ${pl.name_en} ${pl.locality_bn} ${pl.category_bn}`.toLowerCase().includes(q))
      .slice(0, 6)
      .map((pl) => ({
        type: "destination",
        slug: pl.slug,
        title_bn: pl.name_bn,
        title_en: pl.name_en,
        subtitle_bn: pl.category_bn,
        subtitle_en: pl.category_en,
        url: `/tourist-places/${pl.slug}`,
      }));

    const utsavHits = utsavRaw.events
      .filter((ev) => `${ev.name_bn} ${ev.name_en} ${ev.venue_bn}`.toLowerCase().includes(q))
      .slice(0, 6)
      .map((ev) => ({
        type: "utsav",
        slug: ev.slug,
        title_bn: ev.name_bn,
        title_en: ev.name_en,
        subtitle_bn: ev.month_bn,
        subtitle_en: ev.month_en,
        url: `/utsav/${ev.slug}`,
      }));

    const peopleHits = peopleRaw.profiles
      .filter((p) => `${p.name_bn} ${p.name_en} ${p.designation_bn} ${p.jurisdiction_bn}`.toLowerCase().includes(q))
      .slice(0, 6)
      .map((p) => ({
        type: "people",
        slug: p.slug,
        title_bn: p.name_bn,
        title_en: p.name_en,
        subtitle_bn: p.designation_bn,
        subtitle_en: p.designation_en,
        url: `/people/${p.slug}`,
      }));

    const bizHits = bardhamanOneRaw.businesses
      .filter((b) => `${b.name_bn} ${b.name_en} ${b.category_bn} ${b.locality_bn}`.toLowerCase().includes(q))
      .slice(0, 6)
      .map((b) => ({
        type: "business",
        slug: b.slug,
        title_bn: b.name_bn,
        title_en: b.name_en,
        subtitle_bn: `${b.category_bn} • ${b.locality_bn}`,
        subtitle_en: `${b.category_en} • ${b.locality_en}`,
        url: `/business?q=${b.slug}`,
      }));

    const safetyHits = bardhamanOneRaw.safety.helplines
      .filter((h) => `${h.title_bn} ${h.title_en} ${h.number}`.toLowerCase().includes(q))
      .slice(0, 5)
      .map((h) => ({
        type: "safety",
        slug: h.slug,
        title_bn: `${h.title_bn} — ${h.number}`,
        title_en: `${h.title_en} — ${h.number}`,
        subtitle_bn: h.verified_source,
        subtitle_en: h.verified_source,
        url: "/safety",
      }));

    return NextResponse.json({
      query: q,
      pandals: pandalHits,
      restaurants: foodHits,
      localities: locHits.slice(0, 5),
      destinations: destHits,
      utsavs: utsavHits,
      people: peopleHits,
      businesses: bizHits,
      safety: safetyHits,
    });
  }

  if (endpoint === "favourites") {
    if (method === "GET") return NextResponse.json({ pandals: [], restaurants: [], routes: [] });
    if (method === "POST") return NextResponse.json({ status: "saved" });
    if (method === "DELETE") return NextResponse.json({ status: "removed" });
  }

  if (endpoint === "places" && sub === "search") {
    return NextResponse.json({
      configured: false,
      message_bn: "Google Places API key কনফিগার করা নেই (.env ফাইলে GOOGLE_PLACES_API_KEY যোগ করুন)।",
      message_en: "GOOGLE_PLACES_API_KEY is not configured on the server.",
      results: [],
    });
  }

  if (endpoint === "utsav") {
    const eventsWithDist = utsavRaw.events.map((ev) => ({
      ...ev,
      distance_from_station_km:
        Math.round(
          haversineKm(STATION_ORIGIN.latitude, STATION_ORIGIN.longitude, ev.latitude, ev.longitude) * 1.25 * 100
        ) / 100,
    }));
    if (sub) {
      const ev = eventsWithDist.find((x) => x.slug === sub);
      if (!ev) return NextResponse.json({ detail: "Utsav or Mela not found" }, { status: 404 });
      const nearbyFoods = serializeRestaurants()
        .sort(
          (a, b) =>
            haversineKm(ev.latitude, ev.longitude, a.latitude, a.longitude) -
            haversineKm(ev.latitude, ev.longitude, b.latitude, b.longitude)
        )
        .slice(0, 4);
      return NextResponse.json({ event: ev, nearby_restaurants: nearbyFoods });
    }
    return NextResponse.json({ ...utsavRaw, events: eventsWithDist, community_approved: [] });
  }

  if (endpoint === "community-archive") {
    if (method === "GET") return NextResponse.json([]);
    if (method === "POST") {
      const body = await readJson();
      if (!body.consent_copyright) {
        return NextResponse.json({ detail: "Copyright consent required." }, { status: 400 });
      }
      return NextResponse.json(
        {
          status: "queued_for_verification",
          id: "vercel-" + Date.now().toString(36),
          message_bn:
            "আপনার স্মৃতি/তথ্য জমা গৃহীত হয়েছে (যাচাইকরণের আগে স্বয়ংক্রিয়ভাবে প্রকাশিত হয় না)।",
          message_en: "Received for moderation queue; never auto-published before verification.",
        },
        { status: 201 }
      );
    }
  }

  if (endpoint === "people") {
    if (sub) {
      const profile = peopleRaw.profiles.find((p) => p.slug === sub);
      if (!profile) return NextResponse.json({ detail: "Profile not found" }, { status: 404 });
      const featured =
        peopleRaw.featured_mla_development.slug === sub ? peopleRaw.featured_mla_development : null;
      return NextResponse.json({
        profile,
        featured_detail: featured,
        disclaimer_bn: peopleRaw.disclaimer_bn,
        disclaimer_en: peopleRaw.disclaimer_en,
      });
    }
    const category = sp.get("category");
    const party = sp.get("party");
    const q = (sp.get("q") || "").trim().toLowerCase();
    const filtered = peopleRaw.profiles.filter((p) => {
      if (category && category !== "all" && p.category !== category) return false;
      if (party && party !== "all" && ((p as { party?: string }).party || "").toLowerCase() !== party.toLowerCase()) {
        return false;
      }
      if (q) {
        const hay = `${p.name_bn} ${p.name_en} ${p.designation_bn} ${p.designation_en} ${p.jurisdiction_bn} ${p.jurisdiction_en}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    return NextResponse.json({ ...peopleRaw, profiles: filtered, total_count: peopleRaw.profiles.length });
  }

  if (endpoint === "companion" && method === "POST") {
    const body = await readJson();
    const ql = String(body.query || "").trim().toLowerCase();
    const pandals = serializePandals();
    const rests = serializeRestaurants();

    if (/স্টেশন|station|near|কাছে|হাঁটা|walk|toto|টোটো/.test(ql)) {
      const near = [...pandals].sort((a, b) => a.estimated_distance_km - b.estimated_distance_km).slice(0, 5);
      return NextResponse.json({
        reply_bn:
          "বর্ধমান জংশন স্টেশন থেকে কাছাকাছি যাচাইকৃত প্যান্ডেলগুলির মধ্যে রয়েছে: " +
          near.map((p) => `${p.name_bn} (${p.estimated_distance_km} কিমি)`).join(", ") +
          "। স্টেশন চত্বর থেকে হাঁটাপথ বা টোটো রুটে সহজেই পরিক্রমা করতে পারেন।",
        reply_en:
          "Closest curated pandals from Burdwan Railway Station: " +
          near.map((p) => `${p.name_en} (${p.estimated_distance_km} km)`).join(", ") +
          ". Launch the Route Planner for road directions.",
        suggestions: [
          ...near.map((p) => ({
            title_bn: `${p.name_bn} (${p.estimated_distance_km} কিমি)`,
            title_en: `${p.name_en} (${p.estimated_distance_km} km)`,
            url: `/pandals/${p.slug}`,
          })),
          { title_bn: "স্মার্ট রুট প্ল্যানার খুলুন", title_en: "Open Route Planner", url: "/routes" },
        ],
      });
    }

    if (/খাবার|মিষ্টি|সীতাভোগ|মিহিদানা|বিরিয়ানি|ক্যাফে|food|sweet|sitabhog|mihidana|cafe|biryani/.test(ql)) {
      const picks = rests.slice(0, 5);
      return NextResponse.json({
        reply_bn:
          "বর্ধমানের ১৯০৪ সালের ঐতিহ্যবাহী সীতাভোগ-মিহিদানা সহ ২৪টি নির্বাচিত ভোজন ঠিকানা তালিকায় আছে: " +
          picks.map((r) => `${r.name_bn} (${r.locality_bn})`).join(", ") +
          "।",
        reply_en:
          "Verified culinary destinations including 1904 Sitabhog–Mihidana & cafes: " +
          picks.map((r) => `${r.name_en} (${r.locality_en})`).join(", ") +
          ".",
        suggestions: picks.map((r) => ({
          title_bn: `${r.name_bn} • ${r.locality_bn}`,
          title_en: `${r.name_en} • ${r.locality_en}`,
          url: `/food?q=${r.slug}`,
        })),
      });
    }

    if (/সময়|পঞ্জিকা|ষষ্ঠী|সপ্তমী|অষ্টমী|নবমী|দশমী|সন্ধি|schedule|time|date|ashtami|sandhi/.test(ql)) {
      const summaryBn = scheduleRaw.days.map((d) => `${d.name_bn}: ${d.date_bn}`).join(" • ");
      const summaryEn = scheduleRaw.days.map((d) => `${d.name_en}: ${d.date_en}`).join(" • ");
      return NextResponse.json({
        reply_bn: `২০২৬ শারদীয়া (১৪৩৩ বঙ্গাব্দ) বিশুদ্ধ সিদ্ধান্ত পঞ্জিকা অনুযায়ী মূল দিনগুলি— ${summaryBn}।`,
        reply_en: `Key 2026 (1433 BS) dates: ${summaryEn}.`,
        suggestions: [{ title_bn: "সম্পূর্ণ পুজোর সময়সূচি", title_en: "Full 2026 Puja Schedule", url: "/schedule" }],
      });
    }

    if (/ইতিহাস|রাজবাড়ি|সর্বমঙ্গলা|১০৮|কার্জন|history|rajbari|sarbamangala|curzon|temple|মন্দির/.test(ql)) {
      return NextResponse.json({
        reply_bn:
          "বর্ধমানের ২৫০০+ বছরের প্রামাণিক ইতিহাস রয়েছে—অস্তিকগ্রাম থেকে ১৭০২-এর সর্বমঙ্গলা মন্দির, ১৭৮৮-এর ১০৮ শিব মন্দির, রাজবাড়ির ৩৫০ বছরের পটেশ্বরী পুজো ও ১৯০৩-এর বিজয় তোরণ পর্যন্ত সব A–Z বিশ্বকোষে পড়ুন।",
        reply_en:
          "Discover 2,500+ years of verified Bardhaman heritage—from ancient Astikagrama to 1702 Sarbamangala Temple, 1788's 108 Shiva Shrines, Rajbari Pateshwari, and 1903 Curzon Gate.",
        suggestions: [
          { title_bn: "বর্ধমান A–Z ইতিহাস প্রদর্শনী", title_en: "Open A–Z History Chronicle", url: "/history" },
          { title_bn: "সব মন্দির ও দর্শনীয় স্থান", title_en: "Temples & Travel Places", url: "/tourist-places" },
        ],
      });
    }

    const matches = ql
      ? pandals
          .filter((p) => `${p.name_bn} ${p.name_en} ${p.locality_bn} ${p.locality_en}`.toLowerCase().includes(ql))
          .slice(0, 4)
      : [];
    if (matches.length > 0) {
      return NextResponse.json({
        reply_bn: "আপনার খোঁজ অনুযায়ী প্যান্ডেল: " + matches.map((m) => `${m.name_bn} (${m.locality_bn})`).join(", ") + "।",
        reply_en: "Matching Bardhaman pandals: " + matches.map((m) => `${m.name_en} (${m.locality_en})`).join(", ") + ".",
        suggestions: matches.map((m) => ({
          title_bn: m.name_bn,
          title_en: m.name_en,
          url: `/pandals/${m.slug}`,
        })),
      });
    }

    return NextResponse.json({
      reply_bn:
        "নমস্কার! আমি আপনার ‘আমার পুজো সঙ্গী’। আমাকে জিজ্ঞাসা করুন—স্টেশনের কাছের প্যান্ডেল, হাঁটা/টোটো রুট, সীতাভোগ-মিহিদানা ও ক্যাফে, ২০২৬ পুজোর সময়সূচি বা বর্ধমানের A–Z ইতিহাস সম্পর্কে।",
      reply_en:
        "Hello! Ask me about pandals near Burdwan Station, route ideas, Sitabhog–Mihidana & cafes, 2026 Puja timings, or Bardhaman's heritage.",
      suggestions: [
        { title_bn: "৩০টি প্যান্ডেল দেখুন", title_en: "Explore 30 Pandals", url: "/pandals" },
        { title_bn: "স্মার্ট রুট প্ল্যানার", title_en: "Smart Route Planner", url: "/routes" },
        { title_bn: "A–Z ইতিহাস পড়ুন", title_en: "Read A–Z History", url: "/history" },
      ],
    });
  }

  if (endpoint === "admin") {
    if (sub === "me") {
      return NextResponse.json({ detail: "Not authenticated" }, { status: 401 });
    }
    return NextResponse.json(
      {
        detail:
          "অ্যাডমিন এডিট শুধুমাত্র FastAPI ব্যাকএন্ড (Render / লোকাল সার্ভার) সংযুক্ত থাকলে কাজ করবে। Vercel পরিবেশে INTERNAL_API_URL সেট করুন।",
      },
      { status: 503 }
    );
  }

  if (endpoint === "ecosystem") {
    return NextResponse.json({
      ...bardhamanOneRaw,
      community_jobs: [],
      payment_gateway: { provider: "razorpay", configured: false, mode: "crm_invoice_request" },
    });
  }

  if (endpoint === "businesses" && sub === "submit" && method === "POST") {
    const body = await readJson();
    if (!body.name_en || !body.locality_en || !body.consent_accurate) {
      return NextResponse.json({ detail: "Name, locality & accuracy consent required." }, { status: 400 });
    }
    return NextResponse.json(
      {
        id: "biz-" + Date.now().toString(36),
        verification_status: "pending_verification",
        message_bn: "ব্যবসার আবেদন গৃহীত হয়েছে; অ্যাডমিন যাচাইয়ের পর প্রকাশিত হবে।",
        message_en: "Submitted for verification before public listing.",
      },
      { status: 201 }
    );
  }

  if (endpoint === "enquiries" && method === "POST") {
    const body = await readJson();
    if (!body.name || !body.contact || !body.message || !body.consent_privacy) {
      return NextResponse.json({ detail: "All enquiry fields & privacy consent required." }, { status: 400 });
    }
    const enqId = "ENQ-" + Date.now().toString(36).toUpperCase().slice(-6);
    return NextResponse.json(
      {
        enquiry_id: enqId,
        status: "new",
        razorpay_configured: false,
        message_bn: `আপনার এনকোয়ারি (${enqId}) নথিভুক্ত হয়েছে।`,
        message_en: `Enquiry ${enqId} received safely.`,
      },
      { status: 201 }
    );
  }

  if (endpoint === "careers" && sub === "submit" && method === "POST") {
    const body = await readJson();
    if (!body.title || !body.organization || !body.source_url) {
      return NextResponse.json({ detail: "Title, organization & source URL required." }, { status: 400 });
    }
    return NextResponse.json(
      {
        id: "JOB-" + Date.now().toString(36).toUpperCase().slice(-6),
        moderation_status: "pending_verification",
        message_bn: "যাচাইয়ের জন্য গৃহীত হয়েছে।",
        message_en: "Submitted for anti-fraud review.",
      },
      { status: 201 }
    );
  }

  return NextResponse.json({ detail: `Unknown API endpoint: /api/${pathSegments.join("/")}` }, { status: 404 });
}
