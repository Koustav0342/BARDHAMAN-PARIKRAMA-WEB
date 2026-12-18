export type Lang = "bn" | "en";

export interface PandalImage {
  id: number;
  image_url: string | null;
  source_url: string | null;
  photographer: string | null;
  year: number;
  license: string | null;
  attribution_required: boolean;
  verified: boolean;
  is_primary: boolean;
}

export interface PandalSummary {
  id: number;
  slug: string;
  name_bn: string;
  name_en: string;
  committee_name_bn: string;
  committee_name_en: string;
  locality_bn: string;
  locality_en: string;
  address_bn: string;
  address_en: string;
  latitude: number;
  longitude: number;
  puja_style: "theme" | "heritage" | "traditional" | string;
  theme_2026_bn: string | null;
  theme_2026_en: string | null;
  description_bn: string;
  description_en: string;
  special_attraction_bn: string | null;
  special_attraction_en: string | null;
  walking_available: boolean;
  toto_available: boolean;
  estimated_distance_km: number | null;
  estimated_travel_min: number | null;
  distance_source_note: string | null;
  verification_status: "verified" | "partially_verified" | "unverified" | "archived" | string;
  primary_image: PandalImage | null;
}

export interface Restaurant {
  id: number;
  slug: string;
  name_bn: string;
  name_en: string;
  kind: string;
  category_slug: string;
  category_bn: string;
  category_en: string;
  locality_bn: string;
  locality_en: string;
  address_bn: string;
  address_en: string;
  latitude: number;
  longitude: number;
  cuisine_bn: string;
  cuisine_en: string;
  price_range: string | null;
  price_note_bn: string | null;
  price_note_en: string | null;
  opening_hours_bn: string | null;
  opening_hours_en: string | null;
  contact_number: string | null;
  website_url: string | null;
  description_bn: string | null;
  description_en: string | null;
  station_distance_km: number | null;
  image_url: string | null;
  image_attribution: string | null;
  verification_status: string;
}

export interface PandalDetail extends PandalSummary {
  historical_info_bn: string | null;
  historical_info_en: string | null;
  route_from_station_bn: string | null;
  route_from_station_en: string | null;
  visiting_hours_bn: string | null;
  visiting_hours_en: string | null;
  last_verified_at: string | null;
  source_title: string | null;
  source_url: string | null;
  images: PandalImage[];
  nearby_pandals: PandalSummary[];
  nearby_restaurants: Restaurant[];
}

export interface RouteStopItem {
  stop_order: number;
  leg_distance_km: number | null;
  leg_duration_min: number | null;
  pandal: PandalSummary;
}

export interface CuratedRoute {
  id: number;
  slug: string;
  name_bn: string;
  name_en: string;
  subtitle_bn: string | null;
  subtitle_en: string | null;
  description_bn: string;
  description_en: string;
  recommended_mode: string;
  total_distance_km: number | null;
  estimated_duration_min: number | null;
  polyline: [number, number][];
  routing_provider: string | null;
  verification_status: string;
  stops_count: number;
  stops: RouteStopItem[];
}

export interface OptimizedStop {
  order: number;
  id: string;
  item_type: "origin" | "pandal" | "food" | "place";
  slug: string;
  name_bn: string;
  name_en: string;
  locality_bn: string;
  locality_en: string;
  latitude: number;
  longitude: number;
  visit_minutes: number;
  leg_distance_km: number;
  leg_duration_min: number;
}

export interface OptimizedRouteResult {
  stops: OptimizedStop[];
  legs: { from_slug: string; to_slug: string; distance_km: number; duration_min: number }[];
  polyline: [number, number][];
  total_distance_km: number | null;
  total_travel_min: number | null;
  total_visit_min: number;
  total_duration_min: number | null;
  routing_provider: string;
  is_road_distance: boolean;
  notice_bn: string;
  notice_en: string;
  title?: string;
  saved_itinerary_id?: number | null;
}

export interface PujaDay {
  id: number;
  day_key: string;
  name_bn: string;
  name_en: string;
  date_iso: string;
  date_bn: string;
  date_en: string;
  bengali_tithi_bn: string;
  bengali_tithi_en: string;
  pushpanjali_bn: string;
  pushpanjali_en: string;
  sandhi_puja_bn: string;
  sandhi_puja_en: string;
  evening_aarti_bn: string;
  evening_aarti_en: string;
  verification_status: string;
  rituals: {
    id: number;
    time_bn: string;
    time_en: string;
    title_bn: string;
    title_en: string;
    description_bn: string;
    description_en: string;
  }[];
}

export interface GalleryItem {
  id: number;
  title_bn: string;
  title_en: string;
  category: string;
  category_en: string;
  image_url: string;
  source_url: string;
  photographer: string;
  license: string;
  attribution_required: boolean;
  download_allowed: boolean;
  year: number;
  pandal_id: number | null;
}

export interface QuoteItem {
  id: number;
  text_bn: string;
  text_en: string;
  attribution_bn: string;
}

export interface AudioItem {
  id: number;
  slug: string;
  title_bn: string;
  title_en: string;
  category: string;
  audio_url: string | null;
  fallback_synth: string | null;
  source_url: string;
  attribution: string;
  license: string;
  duration_seconds: number;
}

export interface StoryItem {
  slug: string;
  category_bn: string;
  category_en: string;
  title_bn: string;
  title_en: string;
  subtitle_bn: string;
  subtitle_en: string;
  read_time_bn: string;
  read_time_en: string;
  image_url: string;
  image_attribution: string;
  body_bn: string[];
  body_en: string[];
  source_id: string;
  source_title?: string | null;
  source_url?: string | null;
}

export interface TouristPlace {
  slug: string;
  place_group: "temple_thakurbari" | "travel_place" | string;
  name_bn: string;
  name_en: string;
  category_bn: string;
  category_en: string;
  established_bn: string;
  established_en: string;
  locality_bn: string;
  locality_en: string;
  latitude: number;
  longitude: number;
  description_bn: string;
  description_en: string;
  image_url: string | null;
  image_attribution: string | null;
  source_title?: string | null;
  source_url?: string | null;
  road_distance_km?: number | null;
  approx_distance_km?: number | null;
}

export interface NearbyPandal extends PandalSummary {
  approx_distance_km: number;
}

export interface NearbyDiscoveryResponse {
  origin: { latitude: number; longitude: number };
  distance_basis_note_bn: string;
  distance_basis_note_en: string;
  nearby_pandals: NearbyPandal[];
  nearby_places: TouristPlace[];
  nearby_foods: (Restaurant & { approx_distance_km: number })[];
}
