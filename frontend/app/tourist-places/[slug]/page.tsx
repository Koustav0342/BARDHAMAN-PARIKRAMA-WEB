"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Clock, ExternalLink, Landmark, MapPin, Navigation, Utensils } from "lucide-react";
import { apiFetch, resolveMediaUrl } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import placesBundled from "@/data/tourist_places/places.json";
import type { Restaurant, TouristPlace } from "@/types";

interface PlaceDetail extends TouristPlace {
  source_title?: string;
  source_url?: string;
}

export default function TouristPlaceDetailPage() {
  const params = useParams();
  const slug = String(params?.slug || "");
  const { t } = useAppState();
  const fallbackPlace = (placesBundled as PlaceDetail[]).find((x) => x.slug === slug) || null;
  const [place, setPlace] = useState<PlaceDetail | null>(fallbackPlace);
  const [nearbyPlaces, setNearbyPlaces] = useState<TouristPlace[]>([]);
  const [nearbyFoods, setNearbyFoods] = useState<Restaurant[]>([]);

  useEffect(() => {
    if (!slug) return;
    apiFetch<{ place: PlaceDetail; nearby_places: TouristPlace[]; nearby_restaurants: Restaurant[] }>(
      `/api/v1/tourist-places/${slug}`
    )
      .then((res) => {
        if (res.place) setPlace(res.place);
        if (res.nearby_places) setNearbyPlaces(res.nearby_places);
        if (res.nearby_restaurants) setNearbyFoods(res.nearby_restaurants);
      })
      .catch(() => {});
  }, [slug]);

  if (!place) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-lg font-bold text-[#781525]">{t("দর্শনীয় স্থানটি খুঁজে পাওয়া যায়নি।", "Destination not found.")}</p>
        <Link href="/tourist-places" className="text-sm font-bold text-[#B81D24] underline">
          {t("← সব দর্শনীয় স্থানে ফিরুন", "← Back to Destinations")}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <Link href="/tourist-places" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#781525] hover:text-[#B81D24]">
        <ArrowLeft className="w-4 h-4" />
        <span>{t("সব মন্দির ও দর্শনীয় স্থানে ফিরুন", "Back to Heritage & Travel Places")}</span>
      </Link>

      <article className="royal-plaque rounded-[32px] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-6 relative min-h-[300px] bg-[#220309]">
          {place.image_url ? (
            <img
              src={resolveMediaUrl(place.image_url) || ""}
              alt={t(place.name_bn, place.name_en)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-[#E9C878] p-8 text-center">
              <Landmark className="w-12 h-12 mb-2 opacity-80" />
              <p className="text-sm">{t("ছবি এখনও যাচাই করা হয়নি।", "Verified photograph pending.")}</p>
            </div>
          )}
          {place.image_attribution && (
            <span className="absolute bottom-3 left-3 right-3 text-[11px] bg-black/65 text-[#FFF7E8] px-3 py-1 rounded-lg">
              📷 {place.image_attribution}
            </span>
          )}
        </div>

        <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <span className="px-3 py-1 rounded-full bg-[#781525] text-[#E9C878] text-xs font-bold inline-block">
              {t(place.category_bn, place.category_en)}
            </span>
            <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#781525]">
              {t(place.name_bn, place.name_en)}
            </h1>
            <div className="space-y-1.5 text-sm text-[#2B1B17]/80">
              <p className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#B81D24]" />
                <span>{t(place.established_bn, place.established_en)}</span>
              </p>
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#B81D24] shrink-0 mt-0.5" />
                <span>
                  {t(place.locality_bn, place.locality_en)}
                  {place.road_distance_km !== undefined &&
                    place.road_distance_km !== null &&
                    ` • ${t(`স্টেশন থেকে ~${place.road_distance_km} কিমি`, `~${place.road_distance_km} km from BWN`)}`}
                </span>
              </p>
            </div>
            <p className="text-base text-[#2B1B17]/90 leading-relaxed pt-1">
              {t(place.description_bn, place.description_en)}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href={`https://www.google.com/maps/dir/?api=1&origin=23.2499126,87.8698352&destination=${place.latitude},${place.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl bg-[#B81D24] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 hover:bg-[#781525]"
            >
              <Navigation className="w-4 h-4" />
              <span>{t("Google Maps দিকনির্দেশ", "Directions from Burdwan Station")}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            {place.source_url && (
              <a
                href={place.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl border border-[#C9983A]/55 text-[#781525] text-xs font-semibold inline-flex items-center gap-1 hover:bg-[#FFF1D9]"
              >
                <span>{place.source_title || t("তথ্যসূত্র", "Source")}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      </article>

      {nearbyPlaces.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-editorial text-2xl font-bold text-[#781525]">
            {t("আশেপাশের ঐতিহ্য ও ভ্রমণ স্থান", "Nearby Heritage & Attractions")}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {nearbyPlaces.map((np) => (
              <Link
                key={np.slug}
                href={`/tourist-places/${np.slug}`}
                className="alpana-card rounded-2xl p-4 space-y-1 hover:-translate-y-0.5 transition-all"
              >
                <span className="text-[10px] font-bold text-[#B81D24]">{t(np.category_bn, np.category_en)}</span>
                <h3 className="font-bold text-sm text-[#781525]">{t(np.name_bn, np.name_en)}</h3>
                <p className="text-xs text-[#2B1B17]/75">{t(np.locality_bn, np.locality_en)}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {nearbyFoods.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-editorial text-2xl font-bold text-[#781525] flex items-center gap-2">
            <Utensils className="w-5 h-5 text-[#B81D24]" />
            <span>{t("নিকটবর্তী খাবার ও মিষ্টির ঠিকানা", "Nearby Food & Cafes")}</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {nearbyFoods.map((r) => (
              <Link key={r.slug} href={`/food?q=${r.slug}`} className="alpana-card rounded-2xl p-4 space-y-1">
                <span className="text-[10px] font-bold text-[#B81D24]">{t(r.category_bn, r.category_en)}</span>
                <h3 className="font-bold text-sm text-[#781525]">{t(r.name_bn, r.name_en)}</h3>
                <p className="text-xs text-[#2B1B17]/75">{t(r.locality_bn, r.locality_en)}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
