export interface OriginLocation {
  lat: number;
  lng: number;
  name_bn: string;
  name_en: string;
  source: "station" | "gps" | "map" | "preset";
}

export const ORIGIN_PRESETS: OriginLocation[] = [
  {
    lat: 23.2499126,
    lng: 87.8698352,
    name_bn: "বর্ধমান রেলওয়ে স্টেশন (BWN)",
    name_en: "Burdwan Railway Station (BWN)",
    source: "station",
  },
  {
    lat: 23.2414,
    lng: 87.8655,
    name_bn: "কার্জন গেট / জি.টি. রোড",
    name_en: "Curzon Gate / G.T. Road",
    source: "preset",
  },
  {
    lat: 23.2449,
    lng: 87.8551,
    name_bn: "খোসবাগান মোড়",
    name_en: "Khosbagan Crossing",
    source: "preset",
  },
  {
    lat: 23.2379547,
    lng: 87.8571933,
    name_bn: "সর্বমঙ্গলা মাতা বাড়ি / বোরহাট",
    name_en: "Sarbamangala Temple / Borehat",
    source: "preset",
  },
  {
    lat: 23.2557,
    lng: 87.8522,
    name_bn: "গোলাপবাগ / সায়েন্স সেন্টার মোড়",
    name_en: "Golapbag / Science Centre",
    source: "preset",
  },
  {
    lat: 23.2292,
    lng: 87.8659,
    name_bn: "ইছলাবাদ (জি.টি. রোড দক্ষিণ)",
    name_en: "Ichlabad (G.T. Road South)",
    source: "preset",
  },
  {
    lat: 23.2345893,
    lng: 87.8218991,
    name_bn: "কঙ্কালেশ্বরী / কাঞ্চননগর",
    name_en: "Kankaleshwari / Kanchannagar",
    source: "preset",
  },
];

/** Proximity helper for client-side sorting before requesting real road routes from `/api/v1/routes/optimize`. */
export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const r = 6371;
  const p1 = (lat1 * Math.PI) / 180;
  const p2 = (lat2 * Math.PI) / 180;
  const dp = ((lat2 - lat1) * Math.PI) / 180;
  const dl = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return Math.round(r * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 100) / 100;
}

/** Build a multi-stop turn-by-turn Google Maps directions link from any ordered stop list. */
export function buildGoogleMapsRouteUrl(
  stops: { latitude: number; longitude: number }[],
  travelMode: string = "driving"
): string {
  if (stops.length < 2) return "https://maps.google.com/?q=Bardhaman";
  const origin = `${stops[0].latitude},${stops[0].longitude}`;
  const destination = `${stops[stops.length - 1].latitude},${stops[stops.length - 1].longitude}`;
  const mids = stops
    .slice(1, -1)
    .slice(0, 9)
    .map((s) => `${s.latitude},${s.longitude}`)
    .join("|");
  const mode = travelMode === "walking" ? "walking" : travelMode === "two_wheeler" ? "two-wheeler" : "driving";
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(
    destination
  )}&travelmode=${mode}${mids ? `&waypoints=${encodeURIComponent(mids)}` : ""}`;
}
