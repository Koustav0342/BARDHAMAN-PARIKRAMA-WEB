import re
import secrets
from datetime import datetime, timezone
from pathlib import Path
from fastapi import APIRouter, Depends, File, Form, HTTPException, Response, UploadFile, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.api.deps import require_admin
from app.api.public import serialize_pandal_summary, serialize_restaurant
from app.database.session import get_db
from app.models import (
    AdminUser,
    Committee,
    FoodCategory,
    GeographicalCoordinate,
    Locality,
    Pandal,
    PandalImage,
    PandalTheme,
    Quote,
    Restaurant,
    VerificationRecord,
)
from app.schemas.api import (
    AdminLoginIn,
    PandalCreateIn,
    PandalUpdateIn,
    QuoteCreateIn,
    RestaurantCreateIn,
)
from app.services.security import create_session_token, verify_password

router = APIRouter(prefix="/api/v1/admin", tags=["admin"])
UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads" / "pandals"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


def slugify(text: str) -> str:
    return re.sub(r"[^a-zA-Z0-9]+", "-", text.lower()).strip("-") or "item"


@router.post("/login")
def admin_login(payload: AdminLoginIn, response: Response, db: Session = Depends(get_db)):
    user = db.scalar(select(AdminUser).where(AdminUser.username == payload.username, AdminUser.is_active == True))  # noqa: E712
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid username or password")
    token = create_session_token(user.username, user.role)
    response.set_cookie(
        key="admin_session",
        value=token,
        httponly=True,
        samesite="lax",
        max_age=86400 * 7,
    )
    return {"token": token, "username": user.username, "role": user.role}


@router.post("/logout")
def admin_logout(response: Response):
    response.delete_cookie("admin_session")
    return {"status": "logged_out"}


@router.get("/me")
def admin_me(admin: dict = Depends(require_admin)):
    return {"username": admin["sub"], "role": admin["role"]}


@router.post("/pandals", status_code=201)
def create_pandal(payload: PandalCreateIn, admin: dict = Depends(require_admin), db: Session = Depends(get_db)):
    if db.scalar(select(Pandal).where(Pandal.slug == payload.slug)):
        raise HTTPException(status_code=409, detail="Pandal slug already exists")

    loc_slug = slugify(payload.locality_en)
    loc = db.scalar(select(Locality).where(Locality.slug == loc_slug))
    if not loc:
        loc = Locality(slug=loc_slug, name_bn=payload.locality_bn, name_en=payload.locality_en)
        db.add(loc)
        db.flush()

    comm = Committee(name_bn=payload.committee_name_bn, name_en=payload.committee_name_en)
    db.add(comm)
    db.flush()

    coord = GeographicalCoordinate(latitude=payload.latitude, longitude=payload.longitude, accuracy_note="Admin entry")
    db.add(coord)
    db.flush()

    p = Pandal(
        slug=payload.slug,
        name_bn=payload.name_bn,
        name_en=payload.name_en,
        address_bn=payload.address_bn,
        address_en=payload.address_en,
        puja_style=payload.puja_style,
        description_bn=payload.description_bn,
        description_en=payload.description_en,
        special_attraction_bn=payload.special_attraction_bn,
        special_attraction_en=payload.special_attraction_en,
        historical_info_bn=payload.historical_info_bn,
        historical_info_en=payload.historical_info_en,
        route_from_station_bn=payload.route_from_station_bn,
        route_from_station_en=payload.route_from_station_en,
        walking_available=payload.walking_available,
        toto_available=payload.toto_available,
        visiting_hours_bn=payload.visiting_hours_bn,
        visiting_hours_en=payload.visiting_hours_en,
        verification_status=payload.verification_status,
        last_verified_at=datetime.now(timezone.utc),
        locality_id=loc.id,
        committee_id=comm.id,
        coordinate_id=coord.id,
    )
    db.add(p)
    db.flush()

    db.add(
        PandalTheme(
            pandal_id=p.id,
            year=2026,
            theme_bn=payload.theme_2026_bn,
            theme_en=payload.theme_2026_en,
            verification_status="verified" if payload.theme_2026_bn else "unverified",
        )
    )
    db.add(
        PandalImage(
            pandal_id=p.id,
            image_url=payload.image_url,
            source_url=payload.image_source_url,
            photographer=payload.image_photographer,
            license=payload.image_license,
            verified=payload.image_verified,
            is_primary=True,
        )
    )
    db.add(
        VerificationRecord(
            entity_type="pandal",
            entity_id=p.id,
            status=payload.verification_status,
            notes="Created via Admin Dashboard",
            verified_by=admin["sub"],
        )
    )
    db.commit()
    loaded = db.scalar(
        select(Pandal)
        .where(Pandal.id == p.id)
        .options(
            joinedload(Pandal.locality),
            joinedload(Pandal.committee),
            joinedload(Pandal.coordinate),
            joinedload(Pandal.themes),
            joinedload(Pandal.images),
        )
    )
    return serialize_pandal_summary(loaded)


@router.patch("/pandals/{pandal_id}")
def update_pandal(
    pandal_id: int,
    payload: PandalUpdateIn,
    admin: dict = Depends(require_admin),
    db: Session = Depends(get_db),
):
    p = db.scalar(
        select(Pandal)
        .where(Pandal.id == pandal_id)
        .options(
            joinedload(Pandal.locality),
            joinedload(Pandal.committee),
            joinedload(Pandal.coordinate),
            joinedload(Pandal.themes),
            joinedload(Pandal.images),
        )
    )
    if not p:
        raise HTTPException(status_code=404, detail="Pandal not found")

    for field in ("name_bn", "name_en", "address_bn", "address_en", "puja_style", "description_bn", "description_en", "visiting_hours_bn", "visiting_hours_en"):
        val = getattr(payload, field)
        if val is not None:
            setattr(p, field, val)

    if payload.latitude is not None:
        p.coordinate.latitude = payload.latitude
    if payload.longitude is not None:
        p.coordinate.longitude = payload.longitude

    if payload.theme_2026_bn is not None or payload.theme_2026_en is not None:
        theme = next((t for t in p.themes if t.year == 2026), None)
        if not theme:
            theme = PandalTheme(pandal_id=p.id, year=2026)
            db.add(theme)
        if payload.theme_2026_bn is not None:
            theme.theme_bn = payload.theme_2026_bn or None
        if payload.theme_2026_en is not None:
            theme.theme_en = payload.theme_2026_en or None
        theme.verification_status = "verified" if theme.theme_bn else "unverified"

    if payload.image_url is not None or payload.image_verified is not None:
        img = next((i for i in p.images if i.is_primary), None)
        if not img:
            img = PandalImage(pandal_id=p.id, is_primary=True)
            db.add(img)
        if payload.image_url is not None:
            img.image_url = payload.image_url or None
        if payload.image_source_url is not None:
            img.source_url = payload.image_source_url
        if payload.image_photographer is not None:
            img.photographer = payload.image_photographer
        if payload.image_license is not None:
            img.license = payload.image_license
        if payload.image_verified is not None:
            img.verified = payload.image_verified

    if payload.verification_status is not None:
        p.verification_status = payload.verification_status
        p.last_verified_at = datetime.now(timezone.utc)
        db.add(
            VerificationRecord(
                entity_type="pandal",
                entity_id=p.id,
                status=payload.verification_status,
                notes=payload.verification_notes or "Updated via Admin Dashboard",
                verified_by=admin["sub"],
            )
        )

    db.commit()
    db.refresh(p)
    return serialize_pandal_summary(p)


@router.post("/pandals/{pandal_id}/upload-image")
async def upload_pandal_image(
    pandal_id: int,
    file: UploadFile = File(...),
    photographer: str = Form(default="Committee / Admin Upload"),
    license_name: str = Form(default="Authorized Committee Photo"),
    year: int = Form(default=2026),
    admin: dict = Depends(require_admin),
    db: Session = Depends(get_db),
):
    p = db.scalar(select(Pandal).where(Pandal.id == pandal_id).options(joinedload(Pandal.images)))
    if not p:
        raise HTTPException(status_code=404, detail="Pandal not found")
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Only image files are allowed")

    ext = Path(file.filename or "photo.jpg").suffix.lower()
    if ext not in {".jpg", ".jpeg", ".png", ".webp"}:
        ext = ".jpg"
    fname = f"{p.slug}-{secrets.token_hex(4)}{ext}"
    dest = UPLOAD_DIR / fname
    content = await file.read()
    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image size must be under 10 MB")
    dest.write_bytes(content)

    image_url = f"/uploads/pandals/{fname}"
    primary = next((i for i in p.images if i.is_primary), None)
    if primary:
        primary.image_url = image_url
        primary.photographer = photographer
        primary.license = license_name
        primary.year = year
        primary.verified = True
    else:
        db.add(
            PandalImage(
                pandal_id=p.id,
                image_url=image_url,
                photographer=photographer,
                license=license_name,
                year=year,
                verified=True,
                is_primary=True,
            )
        )
    db.add(
        VerificationRecord(
            entity_type="pandal_image",
            entity_id=p.id,
            status="verified",
            notes=f"Uploaded image {fname}",
            verified_by=admin["sub"],
        )
    )
    db.commit()
    return {"image_url": image_url, "verified": True}


@router.delete("/pandals/{pandal_id}")
def delete_pandal(pandal_id: int, admin: dict = Depends(require_admin), db: Session = Depends(get_db)):
    p = db.get(Pandal, pandal_id)
    if not p:
        raise HTTPException(status_code=404, detail="Pandal not found")
    db.delete(p)
    db.commit()
    return {"status": "deleted", "id": pandal_id}


@router.post("/restaurants", status_code=201)
def create_restaurant(
    payload: RestaurantCreateIn,
    admin: dict = Depends(require_admin),
    db: Session = Depends(get_db),
):
    if db.scalar(select(Restaurant).where(Restaurant.slug == payload.slug)):
        raise HTTPException(status_code=409, detail="Restaurant slug already exists")
    cat = db.scalar(select(FoodCategory).where(FoodCategory.slug == payload.category_slug))
    if not cat:
        cat = db.scalar(select(FoodCategory))
    loc_slug = slugify(payload.locality_en)
    loc = db.scalar(select(Locality).where(Locality.slug == loc_slug))
    if not loc:
        loc = Locality(slug=loc_slug, name_bn=payload.locality_bn, name_en=payload.locality_en)
        db.add(loc)
        db.flush()
    coord = GeographicalCoordinate(latitude=payload.latitude, longitude=payload.longitude, accuracy_note="Admin entry")
    db.add(coord)
    db.flush()

    r = Restaurant(
        slug=payload.slug,
        name_bn=payload.name_bn,
        name_en=payload.name_en,
        kind=payload.kind,
        address_bn=payload.address_bn,
        address_en=payload.address_en,
        cuisine_bn=payload.cuisine_bn,
        cuisine_en=payload.cuisine_en,
        price_range=payload.price_range,
        opening_hours_bn=payload.opening_hours_bn,
        opening_hours_en=payload.opening_hours_en,
        contact_number=payload.contact_number,
        website_url=payload.website_url,
        description_bn=payload.description_bn,
        description_en=payload.description_en,
        verification_status=payload.verification_status,
        category_id=cat.id,
        locality_id=loc.id,
        coordinate_id=coord.id,
    )
    db.add(r)
    db.commit()
    loaded = db.scalar(
        select(Restaurant)
        .where(Restaurant.id == r.id)
        .options(
            joinedload(Restaurant.category),
            joinedload(Restaurant.locality),
            joinedload(Restaurant.coordinate),
            joinedload(Restaurant.images),
        )
    )
    return serialize_restaurant(loaded)


@router.delete("/restaurants/{rest_id}")
def delete_restaurant(rest_id: int, admin: dict = Depends(require_admin), db: Session = Depends(get_db)):
    r = db.get(Restaurant, rest_id)
    if not r:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    db.delete(r)
    db.commit()
    return {"status": "deleted", "id": rest_id}


@router.post("/quotes", status_code=201)
def create_quote(payload: QuoteCreateIn, admin: dict = Depends(require_admin), db: Session = Depends(get_db)):
    q = Quote(text_bn=payload.text_bn, text_en=payload.text_en, attribution_bn=payload.attribution_bn)
    db.add(q)
    db.commit()
    db.refresh(q)
    return {"id": q.id, "text_bn": q.text_bn, "text_en": q.text_en, "attribution_bn": q.attribution_bn}


@router.delete("/quotes/{quote_id}")
def delete_quote(quote_id: int, admin: dict = Depends(require_admin), db: Session = Depends(get_db)):
    q = db.get(Quote, quote_id)
    if not q:
        raise HTTPException(status_code=404, detail="Quote not found")
    db.delete(q)
    db.commit()
    return {"status": "deleted", "id": quote_id}


@router.get("/verification-logs")
def get_verification_logs(admin: dict = Depends(require_admin), db: Session = Depends(get_db)):
    rows = db.scalars(select(VerificationRecord).order_by(VerificationRecord.id.desc()).limit(50)).all()
    return [
        {
            "id": r.id,
            "entity_type": r.entity_type,
            "entity_id": r.entity_id,
            "status": r.status,
            "notes": r.notes,
            "verified_by": r.verified_by,
            "created_at": r.created_at,
        }
        for r in rows
    ]
