"use client";

import React from "react";
import Link from "next/link";
import { X, Route, Clock, MapPin, ArrowRight, Navigation, ExternalLink } from "lucide-react";
import { MaaDurgaEmblem, AlpanaDivider, AlponaMandalaWatermark } from "@/components/Motifs";
import { useAppState } from "@/lib/i18n";
import type { CuratedRoute } from "@/types";

export function RouteDetailModal({
  route,
  onClose,
}: {
  route: CuratedRoute | null;
  onClose: () => void;
}) {
  const { t } = useAppState();
  if (!route) return null;

  const lastStop = route.stops[route.stops.length - 1]?.pandal;
  const waypointsParam = route.stops
    .slice(0, -1)
    .slice(0, 9)
    .map((s) => `${s.pandal.latitude},${s.pandal.longitude}`)
    .join("|");
  const googleDirUrl = lastStop
    ? `https://www.google.com/maps/dir/?api=1&origin=23.2499126,87.8698352&destination=${lastStop.latitude},${lastStop.longitude}${
        waypointsParam ? `&waypoints=${encodeURIComponent(waypointsParam)}` : ""
      }`
    : "https://maps.google.com/?q=Bardhaman";

  return (
    <div className="fixed inset-0 z-50 bg-[#24040B]/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-2xl burgundy-modal-surface rounded-[30px] shadow-[0_32px_80px_rgba(0,0,0,0.75)] text-[#FFF7E8] overflow-hidden relative max-h-[90vh] flex flex-col">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close route modal"
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/35 hover:bg-black/60 text-[#E9C878] border border-[#D7A441]/55 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Illustrated Bengali Poster Header */}
        <div className="shrink-0 p-6 sm:p-8 pb-5 border-b border-[#D7A441]/30 relative overflow-hidden">
          <AlponaMandalaWatermark className="w-52 h-52 absolute -top-12 -right-10 pointer-events-none opacity-80" />
          <div className="relative flex items-center gap-3.5 mb-3">
            <MaaDurgaEmblem className="w-12 h-12 shrink-0" />
            <div>
              <span className="text-[11px] uppercase tracking-widest text-[#E9C878] font-bold">
                {t("নির্বাচিত শারদ পরিক্রমা ২০২৬", "Curated Sharadiya Circuit 2026")}
              </span>
              <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-[#FFF7E8] leading-snug">
                {t(route.name_bn, route.name_en)}
              </h3>
            </div>
          </div>

          <p className="text-sm text-[#FFF1D9]/90 leading-relaxed">
            {t(route.description_bn, route.description_en)}
          </p>

          <div className="mt-5 grid grid-cols-3 gap-3">
            <div className="bg-black/25 border border-[#D7A441]/40 rounded-2xl p-3 text-center">
              <MapPin className="w-4 h-4 text-[#E9C878] mx-auto mb-1" />
              <p className="text-lg font-bold text-[#FFF7E8]">{route.stops_count}</p>
              <p className="text-[11px] text-[#E9C878]">{t("মণ্ডপ সংখ্যা", "Pandals")}</p>
            </div>
            <div className="bg-black/25 border border-[#D7A441]/40 rounded-2xl p-3 text-center">
              <Route className="w-4 h-4 text-[#E9C878] mx-auto mb-1" />
              <p className="text-lg font-bold text-[#FFF7E8]">
                {route.total_distance_km !== null ? `${route.total_distance_km} km` : "—"}
              </p>
              <p className="text-[11px] text-[#E9C878]">{t("সড়ক দূরত্ব", "Road Distance")}</p>
            </div>
            <div className="bg-black/25 border border-[#D7A441]/40 rounded-2xl p-3 text-center">
              <Clock className="w-4 h-4 text-[#E9C878] mx-auto mb-1" />
              <p className="text-lg font-bold text-[#FFF7E8]">
                {route.estimated_duration_min !== null ? `~${route.estimated_duration_min}m` : "—"}
              </p>
              <p className="text-[11px] text-[#E9C878]">{t("যাত্রা সময়", "Travel Time")}</p>
            </div>
          </div>
        </div>

        {/* Stop Sequence */}
        <div className="p-6 overflow-y-auto space-y-2.5 flex-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#E9C878] mb-2">
            <span>{t("শুরু: বর্ধমান রেলওয়ে স্টেশন (BWN)", "Start: Burdwan Railway Station (BWN)")}</span>
          </div>
          {route.stops.map((st) => (
            <div
              key={st.stop_order}
              className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-white/8 border border-[#D7A441]/25"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-6 h-6 rounded-full bg-[#D7A441] text-[#420A15] text-xs font-bold flex items-center justify-center shrink-0">
                  {st.stop_order}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#FFF7E8] truncate">
                    {t(st.pandal.name_bn, st.pandal.name_en)}
                  </p>
                  <p className="text-[11px] text-[#FFF1D9]/70 truncate">
                    {t(st.pandal.locality_bn, st.pandal.locality_en)}
                  </p>
                </div>
              </div>
              {st.leg_distance_km !== null && (
                <span className="text-[11px] text-[#E9C878] shrink-0">+{st.leg_distance_km} km</span>
              )}
            </div>
          ))}
          <div className="pt-2 opacity-70">
            <AlpanaDivider className="w-48 mx-auto h-5" />
          </div>
        </div>

        {/* CTA Footer */}
        <div className="shrink-0 p-5 bg-black/30 border-t border-[#D7A441]/30 flex flex-col sm:flex-row gap-3">
          <Link
            href={`/map?circuit=${route.slug}`}
            onClick={onClose}
            className="flex-1 py-3 px-5 rounded-2xl bg-[#C8102E] hover:bg-[#e01334] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-colors"
          >
            <span>{t("রুট দেখুন", "Open Route Map")}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href={`/routes?circuit=${route.slug}`}
            onClick={onClose}
            className="py-3 px-5 rounded-2xl border border-[#D7A441] text-[#E9C878] hover:bg-[#D7A441]/15 font-semibold text-sm text-center transition-colors"
          >
            {t("কাস্টম প্ল্যানারে খুলুন", "Open in Planner")}
          </Link>
          <a
            href={googleDirUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="py-3 px-4 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-[#FFF7E8] font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <Navigation className="w-3.5 h-3.5 text-[#E9C878]" />
            <span>Google Maps</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
