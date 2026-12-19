import json
import httpx
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, joinedload

from app.config import DATA_DIR, get_settings
from app.database.session import get_db
from app.models import (
    AudioAsset,
    Favourite,
    FoodCategory,
    GalleryImage,
    Locality,
    Pandal,
    PandalTheme,
    PujaSchedule,
    Quote,
    Restaurant,
    Route,
    RouteStop,
    SavedItinerary,
    SourceReference,
    User,
)
from app.schemas.api import (
    FavouriteIn,
    ItineraryBuildIn,
    PandalDetailOut,
    PandalImageOut,
    PandalSummaryOut,
    RestaurantOut,
    RouteOptimizeIn,
)
from app.services.routing import STATION_ORIGIN, Waypoint, compute_road_route, haversine_km

router = APIRouter(prefix="/api/v1", tags=["public"])


def serialize_pandal_summary(p: Pandal) -> PandalSummaryOut:
    theme_2026 = next((t for t in p.themes if t.year == 2026), p.themes[0] if p.themes else None)
    primary_img = next((img for img in p.images if img.is_primary), p.images[0] if p.images else None)
    return PandalSummaryOut(
        id=p.id,
        slug=p.slug,
        name_bn=p.name_bn,
        name_en=p.name_en,
        committee_name_bn=p.committee.name_bn,
        committee_name_en=p.committee.name_en,
        locality_bn=p.locality.name_bn,
        locality_en=p.locality.name_en,
        address_bn=p.address_bn,
        address_en=p.address_en,
        latitude=p.coordinate.latitude,
        longitude=p.coordinate.longitude,
        puja_style=p.puja_style,
        theme_2026_bn=theme_2026.theme_bn if theme_2026 else None,
        theme_2026_en=theme_2026.theme_en if theme_2026 else None,
        description_bn=p.description_bn,
        description_en=p.description_en,
        special_attraction_bn=p.special_attraction_bn,
        special_attraction_en=p.special_attraction_en,
        walking_available=p.walking_available,
        toto_available=p.toto_available,
        estimated_distance_km=p.estimated_distance_km,
        estimated_travel_min=p.estimated_travel_min,
        distance_source_note=p.distance_source_note,
        verification_status=p.verification_status,
        primary_image=PandalImageOut(
            id=primary_img.id,
            image_url=primary_img.image_url,
            source_url=primary_img.source_url,
            photographer=primary_img.photographer,
            year=primary_img.year,
            license=primary_img.license,
            attribution_required=primary_img.attribution_required,
            verified=primary_img.verified,
            is_primary=primary_img.is_primary,
        )
        if primary_img
        else None,
    )


def serialize_restaurant(r: Restaurant) -> RestaurantOut:
    primary_img = r.images[0] if r.images else None
    return RestaurantOut(
        id=r.id,
        slug=r.slug,
        name_bn=r.name_bn,
        name_en=r.name_en,
        kind=r.kind,
        category_slug=r.category.slug,
        category_bn=r.category.name_bn,
        category_en=r.category.name_en,
        locality_bn=r.locality.name_bn,
        locality_en=r.locality.name_en,
        address_bn=r.address_bn,
        address_en=r.address_en,
        latitude=r.coordinate.latitude,
        longitude=r.coordinate.longitude,
        cuisine_bn=r.cuisine_bn,
        cuisine_en=r.cuisine_en,
        price_range=r.price_range,
        price_note_bn=r.price_note_bn,
        price_note_en=r.price_note_en,
        opening_hours_bn=r.opening_hours_bn,
        opening_hours_en=r.opening_hours_en,
        contact_number=r.contact_number,
        website_url=r.website_url,
        description_bn=r.description_bn,
        description_en=r.description_en,
        station_distance_km=r.station_distance_km,
        image_url=primary_img.image_url if primary_img else None,
        image_attribution=primary_img.attribution if primary_img else None,
        verification_status=r.verification_status,
    )


@router.get("/health")
def health_check(db: Session = Depends(get_db)):
    settings = get_settings()
    pandal_count = db.query(Pandal).count()
    return {
        "status": "ok",
        "database": "connected",
        "pandals_count": pandal_count,
        "integrations": {
            "google_maps_js": bool(settings.google_maps_api_key),
            "google_directions": bool(settings.google_directions_api_key or settings.google_maps_api_key),
            "google_places": bool(settings.google_places_api_key or settings.google_maps_api_key),
            "osrm_fallback_enabled": True,
        },
    }


@router.get("/stats")
def get_festival_stats(db: Session = Depends(get_db)):
    places_path = DATA_DIR / "tourist_places" / "places.json"
    tourist_count = len(json.loads(places_path.read_text(encoding="utf-8"))) if places_path.exists() else 0
    return {
        "pandals_count": db.query(Pandal).count(),
        "routes_count": db.query(Route).count(),
        "restaurants_count": db.query(Restaurant).count(),
        "gallery_count": db.query(GalleryImage).count(),
        "schedule_days_count": db.query(PujaSchedule).count(),
        "tourist_places_count": tourist_count,
        "verified_themes_count": db.query(PandalTheme).filter(PandalTheme.verification_status == "verified").count(),
        "origin": STATION_ORIGIN,
    }


@router.get("/pandals", response_model=list[PandalSummaryOut])
def list_pandals(
    style: str | None = Query(default=None),
    locality: str | None = Query(default=None),
    q: str | None = Query(default=None),
    near_station: bool = Query(default=False),
    db: Session = Depends(get_db),
):
    stmt = (
        select(Pandal)
        .options(
            joinedload(Pandal.locality),
            joinedload(Pandal.committee),
            joinedload(Pandal.coordinate),
            joinedload(Pandal.themes),
            joinedload(Pandal.images),
        )
        .order_by(Pandal.id)
    )
    rows = db.scalars(stmt).unique().all()

    results = []
    for p in rows:
        if style and style != "all" and p.puja_style != style:
            continue
        if locality and locality != "all" and p.locality.slug != locality:
            continue
        if near_station:
            d = p.estimated_distance_km
            if d is not None and d > 2.5:
                continue
            if d is None and not p.walking_available:
                continue
        if q:
            ql = q.lower().strip()
            theme_txt = " ".join((t.theme_bn or "") + " " + (t.theme_en or "") for t in p.themes).lower()
            hay = " ".join([
                p.name_bn, p.name_en, p.committee.name_bn, p.committee.name_en,
                p.locality.name_bn, p.locality.name_en, p.address_bn, p.address_en, theme_txt,
            ]).lower()
            if ql not in hay:
                continue
        results.append(serialize_pandal_summary(p))
    return results


@router.get("/pandals/{slug}", response_model=PandalDetailOut)
def get_pandal_detail(slug: str, db: Session = Depends(get_db)):
    stmt = (
        select(Pandal)
        .where(Pandal.slug == slug)
        .options(
            joinedload(Pandal.locality),
            joinedload(Pandal.committee),
            joinedload(Pandal.coordinate),
            joinedload(Pandal.themes),
            joinedload(Pandal.images),
            joinedload(Pandal.source),
        )
    )
    p = db.scalars(stmt).unique().first()
    if not p:
        raise HTTPException(status_code=404, detail="Pandal not found")

    summary = serialize_pandal_summary(p)
    all_pandals = (
        db.scalars(
            select(Pandal)
            .where(Pandal.id != p.id)
            .options(
                joinedload(Pandal.locality),
                joinedload(Pandal.committee),
                joinedload(Pandal.coordinate),
                joinedload(Pandal.themes),
                joinedload(Pandal.images),
            )
        )
        .unique()
        .all()
    )
    nearby_p = sorted(
        all_pandals,
        key=lambda other: haversine_km(
            p.coordinate.latitude, p.coordinate.longitude, other.coordinate.latitude, other.coordinate.longitude
        ),
    )[:4]

    all_rests = (
        db.scalars(
            select(Restaurant).options(
                joinedload(Restaurant.category),
                joinedload(Restaurant.locality),
                joinedload(Restaurant.coordinate),
                joinedload(Restaurant.images),
            )
        )
        .unique()
        .all()
    )
    nearby_r = sorted(
        all_rests,
        key=lambda r: haversine_km(
            p.coordinate.latitude, p.coordinate.longitude, r.coordinate.latitude, r.coordinate.longitude
        ),
    )[:4]

    return PandalDetailOut(
        **summary.model_dump(),
        historical_info_bn=p.historical_info_bn,
        historical_info_en=p.historical_info_en,
        route_from_station_bn=p.route_from_station_bn,
        route_from_station_en=p.route_from_station_en,
        visiting_hours_bn=p.visiting_hours_bn,
        visiting_hours_en=p.visiting_hours_en,
        last_verified_at=p.last_verified_at,
        source_title=p.source.title if p.source else None,
        source_url=p.source.url if p.source else None,
        images=[
            PandalImageOut(
                id=img.id,
                image_url=img.image_url,
                source_url=img.source_url,
                photographer=img.photographer,
                year=img.year,
                license=img.license,
                attribution_required=img.attribution_required,
                verified=img.verified,
                is_primary=img.is_primary,
            )
            for img in p.images
        ],
        nearby_pandals=[serialize_pandal_summary(np) for np in nearby_p],
        nearby_restaurants=[serialize_restaurant(nr) for nr in nearby_r],
    )


@router.get("/routes")
def list_curated_routes(db: Session = Depends(get_db)):
    routes = (
        db.scalars(
            select(Route)
            .options(
                joinedload(Route.stops)
                .joinedload(RouteStop.pandal)
                .joinedload(Pandal.coordinate),
                joinedload(Route.stops)
                .joinedload(RouteStop.pandal)
                .joinedload(Pandal.locality),
                joinedload(Route.stops)
                .joinedload(RouteStop.pandal)
                .joinedload(Pandal.committee),
                joinedload(Route.stops)
                .joinedload(RouteStop.pandal)
                .joinedload(Pandal.themes),
                joinedload(Route.stops)
                .joinedload(RouteStop.pandal)
                .joinedload(Pandal.images),
            )
            .order_by(Route.id)
        )
        .unique()
        .all()
    )
    out = []
    for r in routes:
        out.append({
            "id": r.id,
            "slug": r.slug,
            "name_bn": r.name_bn,
            "name_en": r.name_en,
            "subtitle_bn": r.subtitle_bn,
            "subtitle_en": r.subtitle_en,
            "description_bn": r.description_bn,
            "description_en": r.description_en,
            "recommended_mode": r.recommended_mode,
            "total_distance_km": r.total_distance_km,
            "estimated_duration_min": r.estimated_duration_min,
            "polyline": r.polyline_json or [],
            "routing_provider": r.routing_provider,
            "verification_status": r.verification_status,
            "stops_count": len(r.stops),
            "stops": [
                {
                    "stop_order": s.stop_order,
                    "leg_distance_km": s.leg_distance_km,
                    "leg_duration_min": s.leg_duration_min,
                    "pandal": serialize_pandal_summary(s.pandal).model_dump(),
                }
                for s in r.stops
            ],
        })
    return out


@router.post("/routes/optimize")
async def optimize_route(payload: RouteOptimizeIn, db: Session = Depends(get_db)):
    pandals = []
    if payload.pandal_slugs:
        pandals = (
            db.scalars(
                select(Pandal)
                .where(Pandal.slug.in_(payload.pandal_slugs))
                .options(joinedload(Pandal.coordinate), joinedload(Pandal.locality))
            )
            .unique()
            .all()
        )
    pandal_by_slug = {p.slug: p for p in pandals}

    foods = []
    if payload.food_slugs:
        foods = (
            db.scalars(
                select(Restaurant)
                .where(Restaurant.slug.in_(payload.food_slugs))
                .options(joinedload(Restaurant.coordinate), joinedload(Restaurant.locality))
            )
            .unique()
            .all()
        )
    food_by_slug = {f.slug: f for f in foods}

    places_by_slug = {}
    if payload.place_slugs:
        tp_path = DATA_DIR / "tourist_places" / "places.json"
        if tp_path.exists():
            raw_tp = json.loads(tp_path.read_text(encoding="utf-8"))
            tp_items = raw_tp if isinstance(raw_tp, list) else raw_tp.get("items", [])
            places_by_slug = {item["slug"]: item for item in tp_items}

    origin = Waypoint(
        id=STATION_ORIGIN["id"],
        item_type="origin",
        slug=STATION_ORIGIN["slug"],
        name_bn=payload.origin_name_bn or STATION_ORIGIN["name_bn"],
        name_en=payload.origin_name_en or STATION_ORIGIN["name_en"],
        latitude=payload.origin_lat if payload.origin_lat is not None else STATION_ORIGIN["latitude"],
        longitude=payload.origin_lon if payload.origin_lon is not None else STATION_ORIGIN["longitude"],
    )

    # Deduplicate while preserving input order
    seen: set[str] = set()
    waypoints: list[Waypoint] = [origin]
    for s in payload.pandal_slugs:
        if s in pandal_by_slug and f"p:{s}" not in seen:
            seen.add(f"p:{s}")
            p = pandal_by_slug[s]
            waypoints.append(
                Waypoint(
                    id=str(p.id),
                    item_type="pandal",
                    slug=p.slug,
                    name_bn=p.name_bn,
                    name_en=p.name_en,
                    latitude=p.coordinate.latitude,
                    longitude=p.coordinate.longitude,
                    locality_bn=p.locality.name_bn,
                    locality_en=p.locality.name_en,
                    visit_minutes=20,
                )
            )
    for ps in payload.place_slugs:
        if ps in places_by_slug and f"tp:{ps}" not in seen:
            seen.add(f"tp:{ps}")
            tp = places_by_slug[ps]
            waypoints.append(
                Waypoint(
                    id=f"place-{tp['slug']}",
                    item_type="place",
                    slug=tp["slug"],
                    name_bn=tp["name_bn"],
                    name_en=tp["name_en"],
                    latitude=float(tp["latitude"]),
                    longitude=float(tp["longitude"]),
                    locality_bn=tp.get("locality_bn", ""),
                    locality_en=tp.get("locality_en", ""),
                    visit_minutes=25,
                )
            )
    for fs in payload.food_slugs:
        if fs in food_by_slug and f"f:{fs}" not in seen:
            seen.add(f"f:{fs}")
            f = food_by_slug[fs]
            waypoints.append(
                Waypoint(
                    id=str(f.id),
                    item_type="food",
                    slug=f.slug,
                    name_bn=f.name_bn,
                    name_en=f.name_en,
                    latitude=f.coordinate.latitude,
                    longitude=f.coordinate.longitude,
                    locality_bn=f.locality.name_bn,
                    locality_en=f.locality.name_en,
                    visit_minutes=35,
                )
            )

    return await compute_road_route(
        waypoints=waypoints,
        travel_mode=payload.travel_mode,
        optimize_order=payload.optimize_order,
        round_trip=payload.round_trip,
    )


@router.get("/nearby")
def discover_nearby_from_point(
    lat: float = Query(...),
    lon: float = Query(...),
    pandal_limit: int = Query(default=10, ge=1, le=30),
    place_limit: int = Query(default=13, ge=1, le=20),
    food_limit: int = Query(default=6, ge=1, le=24),
    db: Session = Depends(get_db),
):
    """Discover nearest Pujo Pandals and Tour Places/Temples separately around any GPS or Map-selected coordinate."""
    pandals = (
        db.scalars(
            select(Pandal).options(
                joinedload(Pandal.locality),
                joinedload(Pandal.committee),
                joinedload(Pandal.coordinate),
                joinedload(Pandal.themes),
                joinedload(Pandal.images),
            )
        )
        .unique()
        .all()
    )
    ranked_pandals = sorted(
        (
            {
                **serialize_pandal_summary(p).model_dump(),
                "approx_distance_km": round(haversine_km(lat, lon, p.coordinate.latitude, p.coordinate.longitude), 2),
            }
            for p in pandals
        ),
        key=lambda x: x["approx_distance_km"],
    )[:pandal_limit]

    tp_path = DATA_DIR / "tourist_places" / "places.json"
    if tp_path.exists():
        raw_tp = json.loads(tp_path.read_text(encoding="utf-8"))
        tp_items = raw_tp if isinstance(raw_tp, list) else raw_tp.get("items", [])
    else:
        tp_items = []
    ranked_places = sorted(
        (
            {
                **item,
                "approx_distance_km": round(haversine_km(lat, lon, float(item["latitude"]), float(item["longitude"])), 2),
            }
            for item in tp_items
        ),
        key=lambda x: x["approx_distance_km"],
    )[:place_limit]

    rests = (
        db.scalars(
            select(Restaurant).options(
                joinedload(Restaurant.category),
                joinedload(Restaurant.locality),
                joinedload(Restaurant.coordinate),
                joinedload(Restaurant.images),
            )
        )
        .unique()
        .all()
    )
    ranked_foods = sorted(
        (
            {
                **serialize_restaurant(r).model_dump(),
                "approx_distance_km": round(haversine_km(lat, lon, r.coordinate.latitude, r.coordinate.longitude), 2),
            }
            for r in rests
        ),
        key=lambda x: x["approx_distance_km"],
    )[:food_limit]

    return {
        "origin": {"latitude": lat, "longitude": lon},
        "distance_basis_note_bn": "দূরত্ব অনুযায়ী নিকটবর্তী তালিকা (সরলরৈখিক নৈকট্য); রুট তৈরি করলে বাস্তব সড়ক দূরত্ব দেখাবে।",
        "distance_basis_note_en": "Ranked by proximity from selected GPS/Map point; generating a route computes real road distance.",
        "nearby_pandals": ranked_pandals,
        "nearby_places": ranked_places,
        "nearby_foods": ranked_foods,
    }


@router.post("/itineraries/build")
async def build_itinerary(payload: ItineraryBuildIn, db: Session = Depends(get_db)):
    route_result = await optimize_route(payload, db)
    saved_id = None
    if payload.save and payload.session_token:
        user = db.scalar(select(User).where(User.session_token == payload.session_token))
        if not user:
            user = User(session_token=payload.session_token)
            db.add(user)
            db.flush()
        saved = SavedItinerary(
            user_id=user.id,
            title=payload.title,
            travel_mode=payload.travel_mode,
            stops_json=route_result["stops"],
            total_distance_km=route_result["total_distance_km"],
            estimated_duration_min=route_result["total_duration_min"],
        )
        db.add(saved)
        db.commit()
        db.refresh(saved)
        saved_id = saved.id
    return {**route_result, "title": payload.title, "saved_itinerary_id": saved_id}


@router.get("/itineraries")
def list_itineraries(session_token: str = Query(...), db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.session_token == session_token))
    if not user:
        return []
    rows = db.scalars(
        select(SavedItinerary).where(SavedItinerary.user_id == user.id).order_by(SavedItinerary.id.desc())
    ).all()
    return [
        {
            "id": row.id,
            "title": row.title,
            "travel_mode": row.travel_mode,
            "stops": row.stops_json,
            "total_distance_km": row.total_distance_km,
            "estimated_duration_min": row.estimated_duration_min,
            "created_at": row.created_at,
        }
        for row in rows
    ]


@router.get("/food-categories")
def list_food_categories(db: Session = Depends(get_db)):
    cats = db.scalars(select(FoodCategory).order_by(FoodCategory.id)).all()
    return [{"id": c.id, "slug": c.slug, "name_bn": c.name_bn, "name_en": c.name_en} for c in cats]


@router.get("/restaurants", response_model=list[RestaurantOut])
def list_restaurants(
    category: str | None = Query(default=None),
    kind: str | None = Query(default=None),
    q: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    rows = (
        db.scalars(
            select(Restaurant)
            .options(
                joinedload(Restaurant.category),
                joinedload(Restaurant.locality),
                joinedload(Restaurant.coordinate),
                joinedload(Restaurant.images),
            )
            .order_by(Restaurant.id)
        )
        .unique()
        .all()
    )
    out = []
    for r in rows:
        if category and category != "all" and r.category.slug != category:
            continue
        if kind and kind != "all" and r.kind != kind:
            continue
        if q:
            ql = q.lower().strip()
            hay = " ".join([
                r.name_bn, r.name_en, r.cuisine_bn, r.cuisine_en, r.locality.name_bn, r.locality.name_en
            ]).lower()
            if ql not in hay:
                continue
        out.append(serialize_restaurant(r))
    return out


@router.get("/schedule")
def get_puja_schedule(db: Session = Depends(get_db)):
    meta = json.loads((DATA_DIR / "schedules" / "puja_schedule_2026.json").read_text(encoding="utf-8"))
    days = (
        db.scalars(select(PujaSchedule).options(joinedload(PujaSchedule.events)).order_by(PujaSchedule.id))
        .unique()
        .all()
    )
    return {
        "year": meta["year"],
        "bengali_year": meta["bengali_year"],
        "panjika_system": meta["panjika_system"],
        "verification_note_bn": meta["verification_note_bn"],
        "verification_note_en": meta["verification_note_en"],
        "days": [
            {
                "id": d.id,
                "day_key": d.day_key,
                "name_bn": d.name_bn,
                "name_en": d.name_en,
                "date_iso": d.date_iso,
                "date_bn": d.date_bn,
                "date_en": d.date_en,
                "bengali_tithi_bn": d.bengali_tithi_bn,
                "bengali_tithi_en": d.bengali_tithi_en,
                "pushpanjali_bn": d.pushpanjali_bn,
                "pushpanjali_en": d.pushpanjali_en,
                "sandhi_puja_bn": d.sandhi_puja_bn,
                "sandhi_puja_en": d.sandhi_puja_en,
                "evening_aarti_bn": d.evening_aarti_bn,
                "evening_aarti_en": d.evening_aarti_en,
                "verification_status": d.verification_status,
                "rituals": [
                    {
                        "id": ev.id,
                        "time_bn": ev.time_bn,
                        "time_en": ev.time_en,
                        "title_bn": ev.title_bn,
                        "title_en": ev.title_en,
                        "description_bn": ev.description_bn,
                        "description_en": ev.description_en,
                    }
                    for ev in d.events
                ],
            }
            for d in days
        ],
    }


@router.get("/gallery")
def list_gallery(category: str | None = Query(default=None), db: Session = Depends(get_db)):
    rows = db.scalars(select(GalleryImage).order_by(GalleryImage.id)).all()
    out = []
    for g in rows:
        if category and category != "all" and g.category != category and g.category_en != category:
            continue
        out.append({
            "id": g.id,
            "title_bn": g.title_bn,
            "title_en": g.title_en,
            "category": g.category,
            "category_en": g.category_en,
            "image_url": g.image_url,
            "source_url": g.source_url,
            "photographer": g.photographer,
            "license": g.license,
            "attribution_required": g.attribution_required,
            "download_allowed": g.download_allowed,
            "year": g.year,
            "pandal_id": g.pandal_id,
        })
    return out


@router.get("/quotes")
def list_quotes(db: Session = Depends(get_db)):
    rows = db.scalars(select(Quote).where(Quote.is_active == True).order_by(Quote.id)).all()  # noqa: E712
    return [
        {"id": q.id, "text_bn": q.text_bn, "text_en": q.text_en, "attribution_bn": q.attribution_bn}
        for q in rows
    ]


@router.get("/audio")
def list_audio(db: Session = Depends(get_db)):
    rows = db.scalars(select(AudioAsset).order_by(AudioAsset.id)).all()
    return [
        {
            "id": a.id,
            "slug": a.slug,
            "title_bn": a.title_bn,
            "title_en": a.title_en,
            "category": a.category,
            "audio_url": a.audio_url,
            "fallback_synth": a.fallback_synth,
            "source_url": a.source_url,
            "attribution": a.attribution,
            "license": a.license,
            "duration_seconds": a.duration_seconds,
        }
        for a in rows
    ]


@router.get("/stories")
def list_stories(db: Session = Depends(get_db)):
    stories = json.loads((DATA_DIR / "stories" / "stories.json").read_text(encoding="utf-8"))
    sources = {s.id: s for s in db.scalars(select(SourceReference)).all()}
    for st in stories:
        src = sources.get(st.get("source_id"))
        st["source_title"] = src.title if src else None
        st["source_url"] = src.url if src else None
    return stories


@router.get("/history")
def get_bardhaman_history():
    return json.loads((DATA_DIR / "stories" / "bardhaman_history_a2z.json").read_text(encoding="utf-8"))


@router.get("/tourist-places")
async def list_tourist_places(db: Session = Depends(get_db)):
    places = json.loads((DATA_DIR / "tourist_places" / "places.json").read_text(encoding="utf-8"))
    sources = {s.id: s for s in db.scalars(select(SourceReference)).all()}
    # Real road distance matrix from Burdwan Railway Station via OSRM
    road_dists: list[float | None] = [None] * len(places)
    try:
        origin_str = f"{STATION_ORIGIN['longitude']},{STATION_ORIGIN['latitude']}"
        dests = ";".join(f"{p['longitude']},{p['latitude']}" for p in places)
        dest_idx = ";".join(str(i + 1) for i in range(len(places)))
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.get(
                f"https://router.project-osrm.org/table/v1/driving/{origin_str};{dests}",
                params={"sources": "0", "destinations": dest_idx, "annotations": "distance"},
            )
            data = resp.json()
        if data.get("code") == "Ok":
            road_dists = [round(d / 1000.0, 2) if d is not None else None for d in data.get("distances", [[]])[0]]
    except Exception:
        pass

    for idx, pl in enumerate(places):
        src = sources.get(pl.get("source_id"))
        pl["source_title"] = src.title if src else None
        pl["source_url"] = src.url if src else None
        pl["road_distance_km"] = road_dists[idx]
    return places


@router.get("/sources")
def list_sources(db: Session = Depends(get_db)):
    return [
        {"id": s.id, "title": s.title, "url": s.url, "source_type": s.source_type, "notes": s.notes}
        for s in db.scalars(select(SourceReference).order_by(SourceReference.id)).all()
    ]


@router.get("/search")
def global_search(q: str = Query(..., min_length=1), db: Session = Depends(get_db)):
    ql = q.strip().lower()
    pandals = (
        db.scalars(
            select(Pandal).options(
                joinedload(Pandal.locality),
                joinedload(Pandal.committee),
                joinedload(Pandal.themes),
            )
        )
        .unique()
        .all()
    )
    pandal_hits = []
    for p in pandals:
        theme_str = " ".join((t.theme_bn or "") + " " + (t.theme_en or "") for t in p.themes)
        hay = " ".join([
            p.name_bn, p.name_en, p.committee.name_bn, p.committee.name_en,
            p.locality.name_bn, p.locality.name_en, theme_str,
        ]).lower()
        if ql in hay:
            pandal_hits.append({
                "type": "pandal",
                "slug": p.slug,
                "title_bn": p.name_bn,
                "title_en": p.name_en,
                "subtitle_bn": p.locality.name_bn,
                "subtitle_en": p.locality.name_en,
                "url": f"/pandals/{p.slug}",
            })

    rests = (
        db.scalars(select(Restaurant).options(joinedload(Restaurant.category), joinedload(Restaurant.locality)))
        .unique()
        .all()
    )
    food_hits = []
    for r in rests:
        hay = " ".join([
            r.name_bn, r.name_en, r.cuisine_bn, r.cuisine_en,
            r.locality.name_bn, r.locality.name_en, r.category.name_bn, r.category.name_en,
        ]).lower()
        if ql in hay:
            food_hits.append({
                "type": "restaurant",
                "slug": r.slug,
                "title_bn": r.name_bn,
                "title_en": r.name_en,
                "subtitle_bn": f"{r.category.name_bn} • {r.locality.name_bn}",
                "subtitle_en": f"{r.category.name_en} • {r.locality.name_en}",
                "url": f"/food?q={r.slug}",
            })

    localities = db.scalars(select(Locality).where(or_(Locality.name_bn.ilike(f"%{ql}%"), Locality.name_en.ilike(f"%{ql}%")))).all()
    loc_hits = [
        {
            "type": "locality",
            "slug": loc.slug,
            "title_bn": loc.name_bn,
            "title_en": loc.name_en,
            "subtitle_bn": "এলাকা অনুযায়ী প্যান্ডেল দেখুন",
            "subtitle_en": "Browse pandals in locality",
            "url": f"/pandals?locality={loc.slug}",
        }
        for loc in localities
    ]

    return {
        "query": q,
        "pandals": pandal_hits[:10],
        "restaurants": food_hits[:8],
        "localities": loc_hits[:5],
    }


@router.get("/favourites")
def get_favourites(session_token: str = Query(...), db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.session_token == session_token))
    if not user:
        return {"pandals": [], "restaurants": [], "routes": []}
    favs = db.scalars(select(Favourite).where(Favourite.user_id == user.id)).all()
    return {
        "pandals": [f.item_id for f in favs if f.item_type == "pandal"],
        "restaurants": [f.item_id for f in favs if f.item_type == "restaurant"],
        "routes": [f.item_id for f in favs if f.item_type == "route"],
    }


@router.post("/favourites")
def add_favourite(payload: FavouriteIn, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.session_token == payload.session_token))
    if not user:
        user = User(session_token=payload.session_token)
        db.add(user)
        db.flush()
    existing = db.scalar(
        select(Favourite).where(
            Favourite.user_id == user.id,
            Favourite.item_type == payload.item_type,
            Favourite.item_id == payload.item_id,
        )
    )
    if not existing:
        db.add(Favourite(user_id=user.id, item_type=payload.item_type, item_id=payload.item_id))
        db.commit()
    return {"status": "saved"}


@router.delete("/favourites")
def remove_favourite(
    session_token: str = Query(...),
    item_type: str = Query(...),
    item_id: int = Query(...),
    db: Session = Depends(get_db),
):
    user = db.scalar(select(User).where(User.session_token == session_token))
    if not user:
        return {"status": "ok"}
    existing = db.scalar(
        select(Favourite).where(
            Favourite.user_id == user.id,
            Favourite.item_type == item_type,
            Favourite.item_id == item_id,
        )
    )
    if existing:
        db.delete(existing)
        db.commit()
    return {"status": "removed"}


@router.get("/places/search")
async def search_google_places(query: str = Query(..., min_length=2)):
    """Server-side Google Places proxy (never exposes key to browser; returns graceful status if unconfigured)."""
    settings = get_settings()
    key = settings.google_places_api_key or settings.google_maps_api_key
    if not key:
        return {
            "configured": False,
            "message_bn": "Google Places API key কনফিগার করা নেই (.env ফাইলে GOOGLE_PLACES_API_KEY যোগ করুন)।",
            "message_en": "GOOGLE_PLACES_API_KEY is not configured on the server.",
            "results": [],
        }
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(
                "https://maps.googleapis.com/maps/api/place/textsearch/json",
                params={"query": f"{query} Bardhaman West Bengal", "key": key},
            )
            data = resp.json()
        return {"configured": True, "status": data.get("status"), "results": data.get("results", [])[:5]}
    except Exception as exc:
        return {"configured": True, "status": "error", "error": str(exc), "results": []}
