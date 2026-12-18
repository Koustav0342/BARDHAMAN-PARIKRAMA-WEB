from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.session import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


# 1. source_references
class SourceReference(Base, TimestampMixin):
    __tablename__ = "source_references"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    url: Mapped[str] = mapped_column(String(512), nullable=False)
    source_type: Mapped[str] = mapped_column(String(64), default="web")
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)


# 2. localities
class Locality(Base, TimestampMixin):
    __tablename__ = "localities"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    slug: Mapped[str] = mapped_column(String(128), unique=True, nullable=False, index=True)
    name_bn: Mapped[str] = mapped_column(String(200), nullable=False)
    name_en: Mapped[str] = mapped_column(String(200), nullable=False)
    pin_code: Mapped[str | None] = mapped_column(String(16), nullable=True)


# 3. geographical_coordinates
class GeographicalCoordinate(Base, TimestampMixin):
    __tablename__ = "geographical_coordinates"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    latitude: Mapped[float] = mapped_column(Float, nullable=False)
    longitude: Mapped[float] = mapped_column(Float, nullable=False)
    accuracy_note: Mapped[str | None] = mapped_column(String(255), nullable=True)
    source_id: Mapped[str | None] = mapped_column(ForeignKey("source_references.id"), nullable=True)


# 4. committees
class Committee(Base, TimestampMixin):
    __tablename__ = "committees"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name_bn: Mapped[str] = mapped_column(String(255), nullable=False)
    name_en: Mapped[str] = mapped_column(String(255), nullable=False)
    established_year: Mapped[int | None] = mapped_column(Integer, nullable=True)
    official_page_url: Mapped[str | None] = mapped_column(String(512), nullable=True)


# 5. pandals
class Pandal(Base, TimestampMixin):
    __tablename__ = "pandals"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    slug: Mapped[str] = mapped_column(String(128), unique=True, nullable=False, index=True)
    name_bn: Mapped[str] = mapped_column(String(255), nullable=False)
    name_en: Mapped[str] = mapped_column(String(255), nullable=False)
    address_bn: Mapped[str] = mapped_column(Text, nullable=False)
    address_en: Mapped[str] = mapped_column(Text, nullable=False)
    puja_style: Mapped[str] = mapped_column(String(32), default="theme")  # theme | heritage | traditional
    description_bn: Mapped[str] = mapped_column(Text, nullable=False)
    description_en: Mapped[str] = mapped_column(Text, nullable=False)
    special_attraction_bn: Mapped[str | None] = mapped_column(Text, nullable=True)
    special_attraction_en: Mapped[str | None] = mapped_column(Text, nullable=True)
    historical_info_bn: Mapped[str | None] = mapped_column(Text, nullable=True)
    historical_info_en: Mapped[str | None] = mapped_column(Text, nullable=True)
    route_from_station_bn: Mapped[str | None] = mapped_column(Text, nullable=True)
    route_from_station_en: Mapped[str | None] = mapped_column(Text, nullable=True)
    walking_available: Mapped[bool] = mapped_column(Boolean, default=False)
    toto_available: Mapped[bool] = mapped_column(Boolean, default=True)
    estimated_distance_km: Mapped[float | None] = mapped_column(Float, nullable=True)
    estimated_travel_min: Mapped[int | None] = mapped_column(Integer, nullable=True)
    distance_source_note: Mapped[str | None] = mapped_column(String(128), nullable=True)
    visiting_hours_bn: Mapped[str | None] = mapped_column(String(255), nullable=True)
    visiting_hours_en: Mapped[str | None] = mapped_column(String(255), nullable=True)
    verification_status: Mapped[str] = mapped_column(String(32), default="partially_verified")
    last_verified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    locality_id: Mapped[int] = mapped_column(ForeignKey("localities.id"), nullable=False)
    committee_id: Mapped[int] = mapped_column(ForeignKey("committees.id"), nullable=False)
    coordinate_id: Mapped[int] = mapped_column(ForeignKey("geographical_coordinates.id"), nullable=False)
    source_id: Mapped[str | None] = mapped_column(ForeignKey("source_references.id"), nullable=True)

    locality: Mapped["Locality"] = relationship()
    committee: Mapped["Committee"] = relationship()
    coordinate: Mapped["GeographicalCoordinate"] = relationship()
    source: Mapped["SourceReference | None"] = relationship()
    themes: Mapped[list["PandalTheme"]] = relationship(back_populates="pandal", cascade="all, delete-orphan")
    images: Mapped[list["PandalImage"]] = relationship(back_populates="pandal", cascade="all, delete-orphan")


# 6. pandal_themes
class PandalTheme(Base, TimestampMixin):
    __tablename__ = "pandal_themes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    pandal_id: Mapped[int] = mapped_column(ForeignKey("pandals.id", ondelete="CASCADE"), nullable=False)
    year: Mapped[int] = mapped_column(Integer, default=2026)
    theme_bn: Mapped[str | None] = mapped_column(Text, nullable=True)
    theme_en: Mapped[str | None] = mapped_column(Text, nullable=True)
    verification_status: Mapped[str] = mapped_column(String(32), default="unverified")
    source_id: Mapped[str | None] = mapped_column(ForeignKey("source_references.id"), nullable=True)

    pandal: Mapped["Pandal"] = relationship(back_populates="themes")


# 7. pandal_images
class PandalImage(Base, TimestampMixin):
    __tablename__ = "pandal_images"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    pandal_id: Mapped[int] = mapped_column(ForeignKey("pandals.id", ondelete="CASCADE"), nullable=False)
    image_url: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    source_url: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    photographer: Mapped[str | None] = mapped_column(String(255), nullable=True)
    year: Mapped[int] = mapped_column(Integer, default=2026)
    license: Mapped[str | None] = mapped_column(String(128), nullable=True)
    attribution_required: Mapped[bool] = mapped_column(Boolean, default=True)
    verified: Mapped[bool] = mapped_column(Boolean, default=False)
    is_primary: Mapped[bool] = mapped_column(Boolean, default=True)

    pandal: Mapped["Pandal"] = relationship(back_populates="images")


# 8. routes
class Route(Base, TimestampMixin):
    __tablename__ = "routes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    slug: Mapped[str] = mapped_column(String(128), unique=True, nullable=False, index=True)
    name_bn: Mapped[str] = mapped_column(String(255), nullable=False)
    name_en: Mapped[str] = mapped_column(String(255), nullable=False)
    subtitle_bn: Mapped[str | None] = mapped_column(Text, nullable=True)
    subtitle_en: Mapped[str | None] = mapped_column(Text, nullable=True)
    description_bn: Mapped[str] = mapped_column(Text, nullable=False)
    description_en: Mapped[str] = mapped_column(Text, nullable=False)
    recommended_mode: Mapped[str] = mapped_column(String(32), default="walking")
    total_distance_km: Mapped[float | None] = mapped_column(Float, nullable=True)
    estimated_duration_min: Mapped[int | None] = mapped_column(Integer, nullable=True)
    polyline_json: Mapped[list | None] = mapped_column(JSON, nullable=True)
    routing_provider: Mapped[str | None] = mapped_column(String(64), nullable=True)
    verification_status: Mapped[str] = mapped_column(String(32), default="verified")
    source_id: Mapped[str | None] = mapped_column(ForeignKey("source_references.id"), nullable=True)

    stops: Mapped[list["RouteStop"]] = relationship(
        back_populates="route", cascade="all, delete-orphan", order_by="RouteStop.stop_order"
    )


# 9. route_stops
class RouteStop(Base, TimestampMixin):
    __tablename__ = "route_stops"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    route_id: Mapped[int] = mapped_column(ForeignKey("routes.id", ondelete="CASCADE"), nullable=False)
    pandal_id: Mapped[int] = mapped_column(ForeignKey("pandals.id", ondelete="CASCADE"), nullable=False)
    stop_order: Mapped[int] = mapped_column(Integer, nullable=False)
    leg_distance_km: Mapped[float | None] = mapped_column(Float, nullable=True)
    leg_duration_min: Mapped[int | None] = mapped_column(Integer, nullable=True)

    route: Mapped["Route"] = relationship(back_populates="stops")
    pandal: Mapped["Pandal"] = relationship()


# 10. food_categories
class FoodCategory(Base, TimestampMixin):
    __tablename__ = "food_categories"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    slug: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    name_bn: Mapped[str] = mapped_column(String(128), nullable=False)
    name_en: Mapped[str] = mapped_column(String(128), nullable=False)


# 11. restaurants
class Restaurant(Base, TimestampMixin):
    __tablename__ = "restaurants"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    slug: Mapped[str] = mapped_column(String(128), unique=True, nullable=False, index=True)
    name_bn: Mapped[str] = mapped_column(String(255), nullable=False)
    name_en: Mapped[str] = mapped_column(String(255), nullable=False)
    kind: Mapped[str] = mapped_column(String(32), default="restaurant")  # restaurant | cafe | street_food | sweet_shop
    address_bn: Mapped[str] = mapped_column(Text, nullable=False)
    address_en: Mapped[str] = mapped_column(Text, nullable=False)
    cuisine_bn: Mapped[str] = mapped_column(String(255), nullable=False)
    cuisine_en: Mapped[str] = mapped_column(String(255), nullable=False)
    price_range: Mapped[str | None] = mapped_column(String(64), nullable=True)
    price_note_bn: Mapped[str | None] = mapped_column(String(255), nullable=True)
    price_note_en: Mapped[str | None] = mapped_column(String(255), nullable=True)
    opening_hours_bn: Mapped[str | None] = mapped_column(String(255), nullable=True)
    opening_hours_en: Mapped[str | None] = mapped_column(String(255), nullable=True)
    contact_number: Mapped[str | None] = mapped_column(String(64), nullable=True)
    website_url: Mapped[str | None] = mapped_column(String(512), nullable=True)
    description_bn: Mapped[str | None] = mapped_column(Text, nullable=True)
    description_en: Mapped[str | None] = mapped_column(Text, nullable=True)
    station_distance_km: Mapped[float | None] = mapped_column(Float, nullable=True)
    verification_status: Mapped[str] = mapped_column(String(32), default="partially_verified")

    category_id: Mapped[int] = mapped_column(ForeignKey("food_categories.id"), nullable=False)
    locality_id: Mapped[int] = mapped_column(ForeignKey("localities.id"), nullable=False)
    coordinate_id: Mapped[int] = mapped_column(ForeignKey("geographical_coordinates.id"), nullable=False)
    source_id: Mapped[str | None] = mapped_column(ForeignKey("source_references.id"), nullable=True)

    category: Mapped["FoodCategory"] = relationship()
    locality: Mapped["Locality"] = relationship()
    coordinate: Mapped["GeographicalCoordinate"] = relationship()
    images: Mapped[list["RestaurantImage"]] = relationship(back_populates="restaurant", cascade="all, delete-orphan")


# 12. cafes
class Cafe(Base, TimestampMixin):
    __tablename__ = "cafes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    restaurant_id: Mapped[int] = mapped_column(ForeignKey("restaurants.id", ondelete="CASCADE"), unique=True)
    specialty_bn: Mapped[str | None] = mapped_column(String(255), nullable=True)
    specialty_en: Mapped[str | None] = mapped_column(String(255), nullable=True)
    wifi_available: Mapped[bool] = mapped_column(Boolean, default=False)

    restaurant: Mapped["Restaurant"] = relationship()


# 13. restaurant_images
class RestaurantImage(Base, TimestampMixin):
    __tablename__ = "restaurant_images"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    restaurant_id: Mapped[int] = mapped_column(ForeignKey("restaurants.id", ondelete="CASCADE"), nullable=False)
    image_url: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    attribution: Mapped[str | None] = mapped_column(String(255), nullable=True)
    verified: Mapped[bool] = mapped_column(Boolean, default=False)

    restaurant: Mapped["Restaurant"] = relationship(back_populates="images")


# 14. puja_schedule
class PujaSchedule(Base, TimestampMixin):
    __tablename__ = "puja_schedule"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    day_key: Mapped[str] = mapped_column(String(32), unique=True, nullable=False)
    year: Mapped[int] = mapped_column(Integer, default=2026)
    name_bn: Mapped[str] = mapped_column(String(128), nullable=False)
    name_en: Mapped[str] = mapped_column(String(128), nullable=False)
    date_iso: Mapped[str] = mapped_column(String(32), nullable=False)
    date_bn: Mapped[str] = mapped_column(String(128), nullable=False)
    date_en: Mapped[str] = mapped_column(String(128), nullable=False)
    bengali_tithi_bn: Mapped[str] = mapped_column(String(255), nullable=False)
    bengali_tithi_en: Mapped[str] = mapped_column(String(255), nullable=False)
    pushpanjali_bn: Mapped[str] = mapped_column(Text, nullable=False)
    pushpanjali_en: Mapped[str] = mapped_column(Text, nullable=False)
    sandhi_puja_bn: Mapped[str] = mapped_column(Text, nullable=False)
    sandhi_puja_en: Mapped[str] = mapped_column(Text, nullable=False)
    evening_aarti_bn: Mapped[str] = mapped_column(Text, nullable=False)
    evening_aarti_en: Mapped[str] = mapped_column(Text, nullable=False)
    verification_status: Mapped[str] = mapped_column(String(32), default="verified")
    source_id: Mapped[str | None] = mapped_column(ForeignKey("source_references.id"), nullable=True)

    events: Mapped[list["PujaEvent"]] = relationship(back_populates="schedule", cascade="all, delete-orphan")


# 15. puja_events
class PujaEvent(Base, TimestampMixin):
    __tablename__ = "puja_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    schedule_id: Mapped[int] = mapped_column(ForeignKey("puja_schedule.id", ondelete="CASCADE"), nullable=False)
    time_bn: Mapped[str] = mapped_column(String(128), nullable=False)
    time_en: Mapped[str] = mapped_column(String(128), nullable=False)
    title_bn: Mapped[str] = mapped_column(String(255), nullable=False)
    title_en: Mapped[str] = mapped_column(String(255), nullable=False)
    description_bn: Mapped[str] = mapped_column(Text, nullable=False)
    description_en: Mapped[str] = mapped_column(Text, nullable=False)

    schedule: Mapped["PujaSchedule"] = relationship(back_populates="events")


# 16. gallery_images
class GalleryImage(Base, TimestampMixin):
    __tablename__ = "gallery_images"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    title_bn: Mapped[str] = mapped_column(String(255), nullable=False)
    title_en: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[str] = mapped_column(String(64), nullable=False)
    category_en: Mapped[str] = mapped_column(String(64), nullable=False)
    image_url: Mapped[str] = mapped_column(String(1024), nullable=False)
    source_url: Mapped[str] = mapped_column(String(1024), nullable=False)
    photographer: Mapped[str] = mapped_column(String(255), nullable=False)
    license: Mapped[str] = mapped_column(String(128), nullable=False)
    attribution_required: Mapped[bool] = mapped_column(Boolean, default=True)
    download_allowed: Mapped[bool] = mapped_column(Boolean, default=False)
    year: Mapped[int] = mapped_column(Integer, default=2026)
    pandal_id: Mapped[int | None] = mapped_column(ForeignKey("pandals.id", ondelete="SET NULL"), nullable=True)


# 17. quotes
class Quote(Base, TimestampMixin):
    __tablename__ = "quotes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    text_bn: Mapped[str] = mapped_column(Text, nullable=False)
    text_en: Mapped[str] = mapped_column(Text, nullable=False)
    attribution_bn: Mapped[str] = mapped_column(String(128), default="শারদ পঙক্তি")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)


# 18. users
class User(Base, TimestampMixin):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    session_token: Mapped[str] = mapped_column(String(128), unique=True, nullable=False, index=True)
    display_name: Mapped[str | None] = mapped_column(String(128), nullable=True)


# 19. favourites
class Favourite(Base, TimestampMixin):
    __tablename__ = "favourites"
    __table_args__ = (UniqueConstraint("user_id", "item_type", "item_id", name="uq_user_fav"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    item_type: Mapped[str] = mapped_column(String(32), nullable=False)  # pandal | restaurant | route
    item_id: Mapped[int] = mapped_column(Integer, nullable=False)


# 20. saved_itineraries
class SavedItinerary(Base, TimestampMixin):
    __tablename__ = "saved_itineraries"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    travel_mode: Mapped[str] = mapped_column(String(32), default="walking")
    stops_json: Mapped[list] = mapped_column(JSON, nullable=False)
    total_distance_km: Mapped[float | None] = mapped_column(Float, nullable=True)
    estimated_duration_min: Mapped[int | None] = mapped_column(Integer, nullable=True)


# 21. verification_records
class VerificationRecord(Base, TimestampMixin):
    __tablename__ = "verification_records"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    entity_type: Mapped[str] = mapped_column(String(64), nullable=False)
    entity_id: Mapped[int] = mapped_column(Integer, nullable=False)
    status: Mapped[str] = mapped_column(String(32), nullable=False)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    source_id: Mapped[str | None] = mapped_column(ForeignKey("source_references.id"), nullable=True)
    verified_by: Mapped[str | None] = mapped_column(String(128), nullable=True)


# 22. audio_assets
class AudioAsset(Base, TimestampMixin):
    __tablename__ = "audio_assets"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    slug: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    title_bn: Mapped[str] = mapped_column(String(255), nullable=False)
    title_en: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[str] = mapped_column(String(64), nullable=False)
    audio_url: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    fallback_synth: Mapped[str | None] = mapped_column(String(64), nullable=True)
    source_url: Mapped[str] = mapped_column(String(1024), nullable=False)
    attribution: Mapped[str] = mapped_column(String(255), nullable=False)
    license: Mapped[str] = mapped_column(String(128), nullable=False)
    duration_seconds: Mapped[int] = mapped_column(Integer, default=20)


# 23. admin_users
class AdminUser(Base, TimestampMixin):
    __tablename__ = "admin_users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    username: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(32), default="superadmin")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
