"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Navigation, Landmark, ExternalLink, Clock, Compass } from "lucide-react";
import { apiFetch, resolveMediaUrl } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import { AlponaMandalaWatermark, MaaDurgaEmblem } from "@/components/Motifs";
import type { TouristPlace } from "@/types";

type GroupFilter = "all" | "temple_thakurbari" | "travel_place";

function PlaceCard({ pl, t }: { pl: TouristPlace; t: (bn: string, en: string) => string }) {
  return (
    <article className="alpana-card rounded-3xl overflow-hidden flex flex-col justify-between">
      <div>
        <div className="relative h-52 bg-[#420A15] flex items-center justify-center overflow-hidden">
          {pl.image_url ? (
            <img
              src={resolveMediaUrl(pl.image_url) || ""}
              alt={t(pl.name_bn, pl.name_en)}
              loading="lazy"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-center p-5 text-[#E9C878]">
              <MaaDurgaEmblem className="w-12 h-12 mx-auto mb-2 opacity-85" />
              <Landmark className="w-5 h-5 mx-auto mb-1 opacity-75" />
              <span className="text-xs">{t(pl.category_bn, pl.category_en)}</span>
            </div>
          )}
          <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-bold bg-[#FFF7E8]/92 text-[#781525]">
            {t(pl.category_bn, pl.category_en)}
          </span>
        </div>

        <div className="p-5 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#C8102E]">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {t(pl.established_bn, pl.established_en)}
            </span>
            {pl.road_distance_km !== null && pl.road_distance_km !== undefined && (
              <span>{t(`স্টেশন থেকে ${pl.road_distance_km} কিমি`, `${pl.road_distance_km} km from BWN`)}</span>
            )}
          </div>

          <h3 className="font-editorial text-xl font-bold text-[#781525]">{t(pl.name_bn, pl.name_en)}</h3>

          <p className="text-xs text-[#30201C]/75 flex items-start gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#781525] shrink-0 mt-0.5" />
            <span>{t(pl.locality_bn, pl.locality_en)}</span>
          </p>

          <p className="text-sm text-[#30201C]/88 leading-relaxed">{t(pl.description_bn, pl.description_en)}</p>

          {pl.image_attribution && <p className="text-[11px] text-[#30201C]/60">{pl.image_attribution}</p>}
        </div>
      </div>

      <div className="p-4 pt-0 flex flex-wrap gap-2">
        <Link
          href={`/tourist-places/${pl.slug}`}
          className="flex-1 py-2.5 px-3 rounded-xl bg-[#C8102E] hover:bg-[#781525] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          <span>{t("বিস্তারিত দেখুন →", "Explore Heritage →")}</span>
        </Link>
        <a
          href={`https://www.google.com/maps/dir/?api=1&origin=23.2499126,87.8698352&destination=${pl.latitude},${pl.longitude}`}
          target="_blank"
          rel="noopener noreferrer"
          className="py-2.5 px-3 rounded-xl bg-[#781525] hover:bg-[#420A15] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>{t("দিকনির্দেশ", "Directions")}</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </article>
  );
}

export default function TouristPlacesPage() {
  const { t } = useAppState();
  const [places, setPlaces] = useState<TouristPlace[]>([]);
  const [loading, setLoading] = useState(true);
  const [group, setGroup] = useState<GroupFilter>("all");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const g = params.get("group");
    if (g === "temple_thakurbari" || g === "travel_place") {
      setGroup(g);
    }
    apiFetch<TouristPlace[]>("/api/v1/tourist-places")
      .then(setPlaces)
      .finally(() => setLoading(false));
  }, []);

  const temples = places.filter((p) => p.place_group === "temple_thakurbari");
  const travelPlaces = places.filter((p) => p.place_group !== "temple_thakurbari");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div className="hero-velvet rounded-[30px] p-6 sm:p-10 text-[#FFF7E8] border border-[#D7A441]/60 shadow-2xl relative overflow-hidden">
        <AlponaMandalaWatermark className="w-64 h-64 absolute -top-12 -right-10 pointer-events-none opacity-75 animate-mandala-slow" />
        <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-[#D7A441]/55 text-[11px] font-bold uppercase tracking-widest text-[#E9C878]">
              {t("পবিত্র দেবালয় ও ঐতিহ্য ভ্রমণ", "Sacred Temples, Thakur Baris & Travel Places")}
            </span>
            <h1 className="font-editorial text-3xl sm:text-5xl font-bold leading-tight">
              {t("বর্ধমানের মন্দির, ঠাকুরবাড়ি ও ভ্রমণের স্থান", "Temples, Thakur Baris & Sightseeing in Bardhaman")}
            </h1>
            <p className="text-sm sm:text-base text-[#FFF1D9]/88 max-w-3xl">
              {t(
                "সর্বমঙ্গলা মাতা বাড়ি, ১০৮ শিব মন্দির, রাজবাড়ি লক্ষ্মীনারায়ণ জিউ, কঙ্কালেশ্বরী ও কমলাকান্ত কালীবাড়ি—এবং কার্জন গেট, কৃষ্ণসায়র ও রমনা বাগানের পূর্ণাঙ্গ নির্দেশিকা।",
                "All verified Bardhaman sacred temples & Thakur Baris alongside historical landmarks and family travel spots in one curated guide."
              )}
            </p>
          </div>
          <Link
            href="/map?showPlaces=1"
            className="px-5 py-3 rounded-2xl bg-[#C8102E] hover:bg-[#e11435] text-white text-xs sm:text-sm font-bold shrink-0 shadow-lg transition-colors"
          >
            {t("ম্যাপে সব মন্দির ও ভ্রমণ স্থান দেখুন →", "View All on Full Map →")}
          </Link>
        </div>
      </div>

      {/* Group Tabs */}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => setGroup("all")}
          className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold border transition-colors ${
            group === "all"
              ? "bg-[#781525] text-[#FFF7E8] border-[#781525]"
              : "bg-[#FFF7E8] text-[#781525] border-[#D7A441]/55 hover:bg-[#FFF1D9]"
          }`}
        >
          {t(`সব স্থান (${places.length})`, `All Places (${places.length})`)}
        </button>
        <button
          type="button"
          onClick={() => setGroup("temple_thakurbari")}
          className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold border inline-flex items-center gap-1.5 transition-colors ${
            group === "temple_thakurbari"
              ? "bg-[#781525] text-[#FFF7E8] border-[#781525]"
              : "bg-[#FFF7E8] text-[#781525] border-[#D7A441]/55 hover:bg-[#FFF1D9]"
          }`}
        >
          <Landmark className="w-4 h-4" />
          <span>{t(`মন্দির ও ঠাকুরবাড়ি (${temples.length})`, `Temples & Thakur Baris (${temples.length})`)}</span>
        </button>
        <button
          type="button"
          onClick={() => setGroup("travel_place")}
          className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold border inline-flex items-center gap-1.5 transition-colors ${
            group === "travel_place"
              ? "bg-[#781525] text-[#FFF7E8] border-[#781525]"
              : "bg-[#FFF7E8] text-[#781525] border-[#D7A441]/55 hover:bg-[#FFF1D9]"
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>{t(`ভ্রমণ ও দর্শনীয় স্থান (${travelPlaces.length})`, `Travel & Sightseeing (${travelPlaces.length})`)}</span>
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-80 rounded-3xl bg-[#F6E4C1] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-12">
          {(group === "all" || group === "temple_thakurbari") && (
            <section className="space-y-5">
              <div className="flex items-center gap-2.5 border-b border-[#D7A441]/40 pb-3">
                <Landmark className="w-6 h-6 text-[#C8102E]" />
                <div>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#781525]">
                    {t("ঐতিহাসিক মন্দির ও ঠাকুরবাড়ি", "Historic Temples & Thakur Baris")}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#30201C]/75">
                    {t(
                      "বর্ধমান শহরের প্রাচীন দেবীমন্দির, রাজবাড়ি ঠাকুরবাড়ি ও শৈব-শাক্ত পীঠস্থান",
                      "Ancient Devi temples, Rajbari Thakur Baris, and Shaiva-Shakta shrines across Bardhaman"
                    )}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {temples.map((pl) => (
                  <PlaceCard key={pl.slug} pl={pl} t={t} />
                ))}
              </div>
            </section>
          )}

          {(group === "all" || group === "travel_place") && (
            <section className="space-y-5">
              <div className="flex items-center gap-2.5 border-b border-[#D7A441]/40 pb-3">
                <Compass className="w-6 h-6 text-[#C8102E]" />
                <div>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#781525]">
                    {t("ভ্রমণ ও দর্শনীয় স্থান", "Heritage Landmarks & Travel Places")}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#30201C]/75">
                    {t(
                      "পরিবার ও বন্ধুদের নিয়ে বেড়ানোর ঐতিহাসিক তোরণ, সরোবর, উদ্যান ও বিজ্ঞান কেন্দ্র",
                      "Historic gateways, lakes, botanical gardens, sanctuaries, and museums for family outings"
                    )}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {travelPlaces.map((pl) => (
                  <PlaceCard key={pl.slug} pl={pl} t={t} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
