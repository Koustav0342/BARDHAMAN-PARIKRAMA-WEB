"use client";

import React from "react";
import Link from "next/link";
import { Heart, MapPin, Navigation, ArrowRight, ShieldCheck, Clock, CheckCircle2 } from "lucide-react";
import { MaaDurgaEmblem } from "@/components/Motifs";
import { resolveMediaUrl } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import type { PandalSummary } from "@/types";

export function PandalCard({ pandal, index }: { pandal: PandalSummary; index?: number }) {
  const { t, favouritePandalIds, toggleFavourite, visitedPandalIds, toggleVisitedPandal } = useAppState();
  const isFav = favouritePandalIds.includes(pandal.id);
  const isVisited = visitedPandalIds.includes(pandal.id);
  const hasVerifiedImg = Boolean(pandal.primary_image?.verified && pandal.primary_image?.image_url);

  const statusLabel =
    pandal.verification_status === "verified"
      ? t("যাচাইকৃত", "Verified")
      : pandal.verification_status === "partially_verified"
      ? t("আংশিক যাচাইকৃত", "Partially Verified")
      : t("অযাচাইকৃত", "Unverified");

  return (
    <article className="group alpana-card rounded-[26px] overflow-hidden flex flex-col hover:-translate-y-1.5">
      {/* Photo or Architectural Catalog Placeholder */}
      <div className="relative h-56 overflow-hidden bg-gradient-to-br from-[#1C0207] via-[#4C0A17] to-[#2B040C] border-b border-[#C9983A]/35">
        {hasVerifiedImg ? (
          <>
            <img
              src={resolveMediaUrl(pandal.primary_image!.image_url!) || ""}
              alt={t(pandal.name_bn, pandal.name_en)}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#160105]/85 via-[#160105]/15 to-[#160105]/30 pointer-events-none" />
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-5 text-center relative">
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(233,200,120,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(233,200,120,0.14) 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
            />
            <div className="relative z-10 flex flex-col items-center">
              <div className="w-16 h-16 rounded-full border border-[#E9C878]/45 bg-[#2A040C]/80 flex items-center justify-center mb-2.5 shadow-lg group-hover:scale-105 transition-transform duration-500">
                <MaaDurgaEmblem className="w-10 h-10 opacity-95" />
              </div>
              <span className="text-[11px] font-medium text-[#E9C878] bg-[#1A0207]/85 px-3.5 py-1 rounded-full border border-[#D7A441]/45 tracking-wide">
                {t("ছবি এখনও যাচাই করা হয়নি।", "Photograph not yet verified.")}
              </span>
            </div>
          </div>
        )}

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#FFF7E8]/92 text-[#781525] border border-[#D7A441]/50 backdrop-blur-sm">
            {index !== undefined ? `#${index + 1} • ` : ""}
            {pandal.puja_style === "heritage"
              ? t("ঐতিহ্যবাহী", "Heritage")
              : pandal.puja_style === "traditional"
              ? t("সাবেকি", "Traditional")
              : t("থিম পুজো", "Theme Puja")}
          </span>

          <button
            type="button"
            onClick={() => toggleFavourite("pandal", pandal.id)}
            aria-label={t("পছন্দের তালিকায় যোগ করুন", "Toggle favourite")}
            className={`p-2 rounded-full backdrop-blur-md border transition-colors ${
              isFav
                ? "bg-[#C8102E] border-[#E9C878] text-white"
                : "bg-[#420A15]/60 border-[#D7A441]/50 text-[#FFF7E8] hover:bg-[#C8102E]"
            }`}
          >
            <Heart className={`w-4 h-4 ${isFav ? "fill-white" : ""}`} />
          </button>
        </div>

        {/* Bottom locality strip + Visited toggle */}
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] bg-[#420A15]/85 text-[#FFF7E8] border border-[#D7A441]/40 truncate">
            <MapPin className="w-3 h-3 text-[#E9C878] shrink-0" />
            <span className="truncate">{t(pandal.locality_bn, pandal.locality_en)}</span>
          </span>

          <button
            type="button"
            onClick={() => toggleVisitedPandal(pandal.id)}
            aria-label={t("দেখা হয়েছে চিহ্নিত করুন", "Mark pandal visited")}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border backdrop-blur-sm transition-colors shrink-0 ${
              isVisited
                ? "bg-[#0F766E] border-[#E9C878] text-white"
                : "bg-black/55 border-white/35 text-[#FFF7E8] hover:bg-[#0F766E]"
            }`}
          >
            <CheckCircle2 className="w-3 h-3" />
            <span>{isVisited ? t("দেখা হয়েছে ✓", "Visited ✓") : t("দেখলাম", "Visited")}</span>
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-editorial text-xl font-bold text-[#781525] leading-snug">
              {t(pandal.name_bn, pandal.name_en)}
            </h3>
            <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#FFF1D9] text-[#781525] border border-[#D7A441]/50">
              <ShieldCheck className="w-3 h-3 text-[#D7A441]" />
              {statusLabel}
            </span>
          </div>

          {/* Theme Badge */}
          <div
            className={`text-xs px-3 py-1.5 rounded-xl border ${
              pandal.theme_2026_bn
                ? "bg-[#781525]/8 border-[#781525]/25 text-[#781525] font-semibold"
                : "bg-[#FFF1D9]/60 border-[#D7A441]/30 text-[#30201C]/75"
            }`}
          >
            <span className="font-bold">{t("২০২৬ থিম: ", "2026 Theme: ")}</span>
            {pandal.theme_2026_bn
              ? t(pandal.theme_2026_bn, pandal.theme_2026_en)
              : t("২০২৬ সালের থিমের তথ্য পাওয়া যায়নি।", "2026 theme information not yet verified.")}
          </div>

          <p className="text-sm text-[#30201C]/85 line-clamp-2 leading-relaxed">
            {t(pandal.description_bn, pandal.description_en)}
          </p>
        </div>

        <div className="space-y-3 pt-2 border-t border-[#D7A441]/25">
          <div className="flex items-center justify-between text-xs text-[#30201C]/75">
            <span className="inline-flex items-center gap-1">
              <Navigation className="w-3.5 h-3.5 text-[#C8102E]" />
              {pandal.estimated_distance_km !== null
                ? t(
                    `স্টেশন থেকে ${pandal.estimated_distance_km} কিমি`,
                    `${pandal.estimated_distance_km} km from Station`
                  )
                : t("স্টেশন সংযোগ যাচাইকৃত", "Station route available")}
            </span>
            {pandal.estimated_travel_min !== null && (
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#D7A441]" />
                {t(`~${pandal.estimated_travel_min} মি.`, `~${pandal.estimated_travel_min} min`)}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              href={`/pandals/${pandal.slug}`}
              className="py-2 px-3 rounded-xl bg-[#781525] hover:bg-[#420A15] text-[#FFF7E8] text-xs font-semibold text-center flex items-center justify-center gap-1 transition-colors"
            >
              <span>{t("বিস্তারিত দেখুন", "Details")}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href={`/routes?pandal=${pandal.slug}`}
              className="py-2 px-3 rounded-xl bg-[#FFF1D9] hover:bg-[#E9C878]/50 text-[#781525] border border-[#D7A441]/60 text-xs font-semibold text-center transition-colors"
            >
              {t("রুট দেখুন", "View Route")}
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
