"use client";

import React, { useState } from "react";
import { Crosshair, MapPin, MousePointerClick } from "lucide-react";
import { useAppState } from "@/lib/i18n";
import { ORIGIN_PRESETS, type OriginLocation } from "@/lib/geo";

export function OriginPickerBar({
  origin,
  onChangeOrigin,
  pickOriginMode,
  onTogglePickOrigin,
}: {
  origin: OriginLocation;
  onChangeOrigin: (next: OriginLocation) => void;
  pickOriginMode: boolean;
  onTogglePickOrigin: () => void;
}) {
  const { t } = useAppState();
  const [gpsNotice, setGpsNotice] = useState("");
  const [locating, setLocating] = useState(false);

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setGpsNotice(t("আপনার ব্রাউজারে GPS সমর্থিত নয়।", "GPS is not supported in your browser."));
      return;
    }
    setLocating(true);
    setGpsNotice(t("আপনার বর্তমান GPS অবস্থান নেওয়া হচ্ছে...", "Detecting your current GPS location..."));
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const lat = Math.round(pos.coords.latitude * 100000) / 100000;
        const lng = Math.round(pos.coords.longitude * 100000) / 100000;
        onChangeOrigin({
          lat,
          lng,
          name_bn: `আপনার GPS অবস্থান (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
          name_en: `Your GPS Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
          source: "gps",
        });
        setGpsNotice(t("GPS লোকেশন অনুযায়ী কাছের প্যান্ডেল ও ভ্রমণ স্থান আপডেট হয়েছে।", "Updated nearby Pandals & Tour Places from GPS."));
      },
      () => {
        setLocating(false);
        setGpsNotice(
          t(
            "GPS অনুমতি পাওয়া যায়নি। ম্যাপে ক্লিক করে অথবা তালিকা থেকে শুরুর জায়গা বেছে নিন।",
            "GPS permission denied. Click on the map or choose a landmark preset."
          )
        );
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div className="rounded-[28px] burgundy-modal-surface text-[#FFF7E8] p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="relative w-10 h-10 rounded-2xl bg-gradient-to-br from-[#F3D786] to-[#D7A441] text-[#3A0711] flex items-center justify-center shrink-0 shadow-md">
            <MapPin className="w-5 h-5" />
            {origin.source === "gps" && (
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-green-400 border-2 border-[#420A15]" />
            )}
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#E9C878]">
              {t("যাত্রা শুরুর স্থান (GPS / ম্যাপ পিন)", "Starting Point (GPS / Map Pin)")}
            </p>
            <p className="text-sm sm:text-base font-bold truncate">{t(origin.name_bn, origin.name_en)}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleUseGps}
            disabled={locating}
            className="px-3.5 py-2 rounded-xl bg-[#C8102E] hover:bg-[#e11435] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-60"
          >
            <Crosshair className={`w-3.5 h-3.5 ${locating ? "animate-spin" : ""}`} />
            <span>{t("GPS দিয়ে শুরু", "Use My GPS")}</span>
          </button>

          <button
            type="button"
            onClick={onTogglePickOrigin}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-colors ${
              pickOriginMode
                ? "bg-[#1D4ED8] text-white border-white ring-2 ring-white/40"
                : "bg-[#FFF7E8]/10 text-[#E9C878] border-[#D7A441]/60 hover:bg-[#FFF7E8]/20"
            }`}
          >
            <MousePointerClick className="w-3.5 h-3.5" />
            <span>
              {pickOriginMode
                ? t("ম্যাপে ক্লিক করুন...", "Click Anywhere on Map...")
                : t("ম্যাপে ক্লিক করে বাছুন", "Pick on Map")}
            </span>
          </button>

          <select
            aria-label={t("শুরুর জায়গা বেছে নিন", "Choose starting landmark")}
            value={origin.source === "station" || origin.source === "preset" ? `${origin.lat},${origin.lng}` : "custom"}
            onChange={(e) => {
              const found = ORIGIN_PRESETS.find((p) => `${p.lat},${p.lng}` === e.target.value);
              if (found) onChangeOrigin(found);
            }}
            className="px-3 py-2 rounded-xl bg-[#FFF7E8] text-[#781525] text-xs font-bold border border-[#D7A441] focus:outline-none"
          >
            {origin.source !== "station" && origin.source !== "preset" && (
              <option value="custom">{t("কাস্টম ম্যাপ / GPS পিন", "Custom Map / GPS Pin")}</option>
            )}
            {ORIGIN_PRESETS.map((p) => (
              <option key={p.name_en} value={`${p.lat},${p.lng}`}>
                {t(p.name_bn, p.name_en)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {pickOriginMode && (
        <p className="text-xs text-[#E9C878] bg-black/25 px-3 py-1.5 rounded-xl">
          {t(
            "এখন নিচের মানচিত্রের যেকোনো জায়গায় ক্লিক করুন — সাথে সাথে ওই স্থানের কাছাকাছি পুজো প্যান্ডেল ও ঘোরার জায়গা আলাদাভাবে দেখাবে।",
            "Click anywhere on the map below — nearest Pujo Pandals and Tour Places from that exact point will be listed separately."
          )}
        </p>
      )}
      {gpsNotice && <p className="text-xs text-[#FFF1D9]">{gpsNotice}</p>}
    </div>
  );
}
