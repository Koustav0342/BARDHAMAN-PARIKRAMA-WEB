"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Navigation, Landmark, ExternalLink, Clock } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import { MaaDurgaEmblem } from "@/components/Motifs";
import type { TouristPlace } from "@/types";

export default function TouristPlacesPage() {
  const { t } = useAppState();
  const [places, setPlaces] = useState<TouristPlace[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<TouristPlace[]>("/api/v1/tourist-places")
      .then(setPlaces)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-[#C8102E]">
            {t("পুজোর পাশাপাশি শহর ভ্রমণ", "Heritage & Sightseeing Beyond Pandals")}
          </span>
          <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[#781525]">
            {t("বর্ধমানের দর্শনীয় স্থান", "Famous Tourist Places in Bardhaman")}
          </h1>
          <p className="text-base text-[#30201C]/85 max-w-2xl">
            {t(
              "কার্জন গেট ও ১০৮ শিব মন্দির থেকে কৃষ্ণসায়র, রমনা বাগান ও সায়েন্স সেন্টার—পুজো পরিক্রমার ফাঁকে ঘুরে দেখুন শহরের ঐতিহাসিক ও মনোরম জায়গাগুলি।",
              "From Curzon Gate and the 1788 108 Shiva Temples to Krishnasayar Lake, Ramnabagan Deer Sanctuary, and Bardhaman Science Centre."
            )}
          </p>
        </div>
        <Link
          href="/map?showPlaces=1"
          className="px-5 py-3 rounded-2xl bg-[#C8102E] hover:bg-[#781525] text-white text-xs sm:text-sm font-bold shrink-0 transition-colors"
        >
          {t("ম্যাপে সব দর্শনীয় স্থান দেখুন →", "View All on Full Map →")}
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-80 rounded-3xl bg-[#F6E4C1] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {places.map((pl) => (
            <article key={pl.slug} className="alpana-card rounded-3xl overflow-hidden flex flex-col justify-between">
              <div>
                <div className="relative h-52 bg-[#420A15] flex items-center justify-center overflow-hidden">
                  {pl.image_url ? (
                    <img
                      src={pl.image_url}
                      alt={t(pl.name_bn, pl.name_en)}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-5 text-[#E9C878]">
                      <MaaDurgaEmblem className="w-12 h-12 mx-auto mb-2 opacity-85" />
                      <Landmark className="w-5 h-5 mx-auto mb-1 opacity-75" />
                      <span className="text-xs">{t("ছবি এখনও যাচাই করা হয়নি।", "Photo not yet verified.")}</span>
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

                  <h2 className="font-editorial text-xl font-bold text-[#781525]">{t(pl.name_bn, pl.name_en)}</h2>

                  <p className="text-xs text-[#30201C]/75 flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#781525] shrink-0 mt-0.5" />
                    <span>{t(pl.locality_bn, pl.locality_en)}</span>
                  </p>

                  <p className="text-sm text-[#30201C]/88 leading-relaxed">{t(pl.description_bn, pl.description_en)}</p>

                  {pl.image_attribution && (
                    <p className="text-[11px] text-[#30201C]/60">{pl.image_attribution}</p>
                  )}
                </div>
              </div>

              <div className="p-4 pt-0 flex gap-2">
                <a
                  href={`https://www.google.com/maps/dir/?api=1&origin=23.2499126,87.8698352&destination=${pl.latitude},${pl.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 px-3 rounded-xl bg-[#781525] hover:bg-[#420A15] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>{t("Google Maps দিকনির্দেশ", "Google Maps Directions")}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
