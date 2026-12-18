from datetime import datetime
from pydantic import BaseModel, Field


class PandalImageOut(BaseModel):
    id: int
    image_url: str | None = None
    source_url: str | None = None
    photographer: str | None = None
    year: int = 2026
    license: str | None = None
    attribution_required: bool = True
    verified: bool = False
    is_primary: bool = True


class PandalSummaryOut(BaseModel):
    id: int
    slug: str
    name_bn: str
    name_en: str
    committee_name_bn: str
    committee_name_en: str
    locality_bn: str
    locality_en: str
    address_bn: str
    address_en: str
    latitude: float
    longitude: float
    puja_style: str
    theme_2026_bn: str | None = None
    theme_2026_en: str | None = None
    description_bn: str
    description_en: str
    special_attraction_bn: str | None = None
    special_attraction_en: str | None = None
    walking_available: bool
    toto_available: bool
    estimated_distance_km: float | None = None
    estimated_travel_min: int | None = None
    distance_source_note: str | None = None
    verification_status: str
    primary_image: PandalImageOut | None = None


class PandalDetailOut(PandalSummaryOut):
    historical_info_bn: str | None = None
    historical_info_en: str | None = None
    route_from_station_bn: str | None = None
    route_from_station_en: str | None = None
    visiting_hours_bn: str | None = None
    visiting_hours_en: str | None = None
    last_verified_at: datetime | None = None
    source_title: str | None = None
    source_url: str | None = None
    images: list[PandalImageOut] = []
    nearby_pandals: list[PandalSummaryOut] = []
    nearby_restaurants: list["RestaurantOut"] = []


class PandalCreateIn(BaseModel):
    slug: str = Field(..., min_length=2, max_length=120)
    name_bn: str
    name_en: str
    committee_name_bn: str
    committee_name_en: str
    locality_bn: str
    locality_en: str
    address_bn: str
    address_en: str
    latitude: float
    longitude: float
    puja_style: str = "theme"
    theme_2026_bn: str | None = None
    theme_2026_en: str | None = None
    description_bn: str
    description_en: str
    special_attraction_bn: str | None = None
    special_attraction_en: str | None = None
    historical_info_bn: str | None = None
    historical_info_en: str | None = None
    route_from_station_bn: str | None = None
    route_from_station_en: str | None = None
    walking_available: bool = False
    toto_available: bool = True
    visiting_hours_bn: str | None = None
    visiting_hours_en: str | None = None
    verification_status: str = "unverified"
    image_url: str | None = None
    image_source_url: str | None = None
    image_photographer: str | None = None
    image_license: str | None = None
    image_verified: bool = False


class PandalUpdateIn(BaseModel):
    name_bn: str | None = None
    name_en: str | None = None
    address_bn: str | None = None
    address_en: str | None = None
    latitude: float | None = None
    longitude: float | None = None
    puja_style: str | None = None
    theme_2026_bn: str | None = None
    theme_2026_en: str | None = None
    description_bn: str | None = None
    description_en: str | None = None
    visiting_hours_bn: str | None = None
    visiting_hours_en: str | None = None
    verification_status: str | None = None
    verification_notes: str | None = None
    image_url: str | None = None
    image_source_url: str | None = None
    image_photographer: str | None = None
    image_license: str | None = None
    image_verified: bool | None = None


class RestaurantOut(BaseModel):
    id: int
    slug: str
    name_bn: str
    name_en: str
    kind: str
    category_slug: str
    category_bn: str
    category_en: str
    locality_bn: str
    locality_en: str
    address_bn: str
    address_en: str
    latitude: float
    longitude: float
    cuisine_bn: str
    cuisine_en: str
    price_range: str | None = None
    price_note_bn: str | None = None
    price_note_en: str | None = None
    opening_hours_bn: str | None = None
    opening_hours_en: str | None = None
    contact_number: str | None = None
    website_url: str | None = None
    description_bn: str | None = None
    description_en: str | None = None
    station_distance_km: float | None = None
    image_url: str | None = None
    image_attribution: str | None = None
    verification_status: str


class RestaurantCreateIn(BaseModel):
    slug: str
    name_bn: str
    name_en: str
    kind: str = "restaurant"
    category_slug: str = "bengali"
    locality_bn: str
    locality_en: str
    address_bn: str
    address_en: str
    latitude: float
    longitude: float
    cuisine_bn: str
    cuisine_en: str
    price_range: str | None = None
    opening_hours_bn: str | None = None
    opening_hours_en: str | None = None
    contact_number: str | None = None
    website_url: str | None = None
    description_bn: str | None = None
    description_en: str | None = None
    verification_status: str = "partially_verified"


class RouteOptimizeIn(BaseModel):
    pandal_slugs: list[str] = []
    place_slugs: list[str] = []
    food_slugs: list[str] = []
    travel_mode: str = "walking"  # walking | driving | two_wheeler | toto | public_transport
    optimize_order: bool = True
    round_trip: bool = False
    origin_lat: float | None = None
    origin_lon: float | None = None
    origin_name_bn: str | None = None
    origin_name_en: str | None = None


class ItineraryBuildIn(RouteOptimizeIn):
    title: str = "আমার বর্ধমান পুজো পরিক্রমা"
    save: bool = False
    session_token: str | None = None


class FavouriteIn(BaseModel):
    session_token: str
    item_type: str  # pandal | restaurant | route
    item_id: int


class AdminLoginIn(BaseModel):
    username: str
    password: str


class AdminChangeCredentialsIn(BaseModel):
    current_password: str
    new_username: str
    new_password: str


class RestaurantUpdateIn(BaseModel):
    name_bn: str | None = None
    name_en: str | None = None
    address_bn: str | None = None
    address_en: str | None = None
    cuisine_bn: str | None = None
    cuisine_en: str | None = None
    price_range: str | None = None
    opening_hours_bn: str | None = None
    opening_hours_en: str | None = None
    description_bn: str | None = None
    description_en: str | None = None
    verification_status: str | None = None
    image_url: str | None = None


class TouristPlaceCreateIn(BaseModel):
    slug: str
    place_group: str = "travel_place"  # temple_thakurbari | travel_place
    name_bn: str
    name_en: str
    category_bn: str
    category_en: str
    established_bn: str = "ঐতিহাসিক স্থান"
    established_en: str = "Historic Site"
    locality_bn: str
    locality_en: str
    latitude: float
    longitude: float
    description_bn: str
    description_en: str
    image_url: str | None = None
    image_attribution: str | None = None


class TouristPlaceUpdateIn(BaseModel):
    place_group: str | None = None
    name_bn: str | None = None
    name_en: str | None = None
    category_bn: str | None = None
    category_en: str | None = None
    established_bn: str | None = None
    established_en: str | None = None
    locality_bn: str | None = None
    locality_en: str | None = None
    latitude: float | None = None
    longitude: float | None = None
    description_bn: str | None = None
    description_en: str | None = None
    image_url: str | None = None
    image_attribution: str | None = None


class QuoteCreateIn(BaseModel):
    text_bn: str
    text_en: str
    attribution_bn: str = "শারদ পঙক্তি"
