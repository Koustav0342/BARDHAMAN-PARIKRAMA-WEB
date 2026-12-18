"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { List, Map as MapIcon, Maximize2, Minimize2, Navigation, Search, X, Utensils, Landmark } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import { InteractiveMap } from "@/components/InteractiveMap";
import type { CuratedRoute, PandalSummary, Restaurant, TouristPlace } from "@/types";

function MapPageContent() {
  const searchParams = useSearchParams();
  const { t, favouritePandalIds } = useAppState();

  const [pandals, setPandals] = useState<PandalSummary[]>([]);
  const [circuits, setCircuits] = useState<CuratedRoute[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [touristPlaces, setTouristPlaces] = useState<TouristPlace[]>([]);

  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [activeCircuitSlug, setActiveCircuitSlug] = useState<string>("complete-bardhaman-parikrama");
  const [showFoodLayer, setShowFoodLayer] = useState<boolean>(true);
  const [showPlacesLayer, setShowPlacesLayer] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPandal, setSelectedPandal] = useState<PandalSummary | null>(null);
  const [mobileView, setMobileView] = useState<"map" | "list">("map");
  const [fullScreen, setFullScreen] = useState(false);

  useEffect(() => {
    apiFetch<PandalSummary[]>("/api/v1/pandals").then(setPandals).catch(() => {});
    apiFetch<Restaurant[]>("/api/v1/restaurants").then(setRestaurants).catch(() => {});
    apiFetch<TouristPlace[]>("/api/v1/tourist-places").then(setTouristPlaces).catch(() => {});
    apiFetch<CuratedRoute[]>("/api/v1/routes")
      .then((c) => {
        setCircuits(c);
        const paramCircuit = searchParams.get("circuit");
        if (paramCircuit) {
          setActiveCircuitSlug(paramCircuit);
        } else if (c.some((r) => r.slug === "complete-bardhaman-parikrama")) {
          setActiveCircuitSlug("complete-bardhaman-parikrama");
        }
      })
      .catch(() => {});
  }, [searchParams]);

  const activeCircuit = circuits.find((c) => c.slug === activeCircuitSlug) || null;

  const filteredPandals = useMemo(() => {
    const base = activeCircuit ? activeCircuit.stops.map((s) => s.pandal) : pandals;
    return base.filter((p) => {
      if (activeFilter === "heritage" && p.puja_style !== "heritage" && p.puja_style !== "traditional") return false;
      if (activeFilter === "theme" && p.puja_style !== "theme") return false;
      if (activeFilter === "near_station" && (p.estimated_distance_km === null || p.estimated_distance_km > 2.5)) {
        return false;
      }
      if (activeFilter === "favourites" && !favouritePandalIds.includes(p.id)) return false;
      if (searchTerm.trim()) {
        const ql = searchTerm.toLowerCase();
        if (!`${p.name_bn} ${p.name_en} ${p.locality_bn} ${p.locality_en}`.toLowerCase().includes(ql)) return false;
      }
      return true;
    });
  }, [pandals, activeCircuit, activeFilter, favouritePandalIds, searchTerm]);

  return (
    <div className={fullScreen ? "fixed inset-0 z-50 bg-[#FAF0DA] p-4 overflow-y-auto" : "max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6"}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#C8102E]">
            {t("সম্পূর্ণ বর্ধমান রুট ও জি.আই.এস. মানচিত্র", "Complete Bardhaman Route & GIS Map")}
          </span>
          <h1 className="font-editorial text-2xl sm:text-4xl font-bold text-[#781525]">
            {t("বর্ধমানের সম্পূর্ণ পুজো পরিক্রমা মানচিত্র", "Full Bardhaman Puja Parikrama Route Map")}
          </h1>
          <p className="text-xs sm:text-sm text-[#30201C]/75">
            {t(
              "বর্ধমান স্টেশন থেকে ৩০টি প্যান্ডেল, বিখ্যাত ক্যাফে-মিষ্টির দোকান ও দর্শনীয় স্থান—একই মানচিত্রে",
              "All 30 pandals, famous cafes, sweet shops, and tourist spots plotted along the full Bardhaman route from BWN Station"
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileView((v) => (v === "map" ? "list" : "map"))}
            className="lg:hidden px-3 py-2 rounded-xl bg-[#781525] text-[#FFF7E8] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            {mobileView === "map" ? <List className="w-4 h-4" /> : <MapIcon className="w-4 h-4" />}
            <span>{mobileView === "map" ? t("তালিকা", "List") : t("মানচিত্র", "Map")}</span>
          </button>

          <button
            type="button"
            onClick={() => setFullScreen((v) => !v)}
            className="px-3 py-2 rounded-xl border border-[#D7A441] bg-[#FFF1D9] text-[#781525] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            {fullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span>{fullScreen ? t("সাধারণ ভিউ", "Exit Fullscreen") : t("পূর্ণ স্ক্রিন", "Full Screen")}</span>
          </button>
        </div>
      </div>

      {/* Filter Pills + Layer Toggles */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: "all", bn: "সব প্যান্ডেল", en: "All Pandals" },
          { id: "heritage", bn: "ঐতিহ্যবাহী পুজো", en: "Heritage" },
          { id: "theme", bn: "থিম পুজো", en: "Theme Puja" },
          { id: "near_station", bn: "স্টেশনের কাছাকাছি", en: "Near Station" },
          { id: "favourites", bn: "পছন্দের প্যান্ডেল", en: "Favourites" },
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setActiveFilter(f.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              activeFilter === f.id
                ? "bg-[#C8102E] text-white"
                : "bg-[#FFF1D9] text-[#781525] border border-[#D7A441]/50"
            }`}
          >
            {t(f.bn, f.en)}
          </button>
        ))}

        <button
          type="button"
          onClick={() => setShowFoodLayer((v) => !v)}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors ${
            showFoodLayer
              ? "bg-[#D7A441] text-[#420A15] border-[#420A15]/40"
              : "bg-white text-[#30201C]/70 border-[#D7A441]/40"
          }`}
        >
          <Utensils className="w-3.5 h-3.5" />
          <span>{t(`ক্যাফে ও মিষ্টি (${restaurants.length})`, `Cafes & Sweets (${restaurants.length})`)}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowPlacesLayer((v) => !v)}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors ${
            showPlacesLayer
              ? "bg-[#0F766E] text-white border-[#0F766E]"
              : "bg-white text-[#30201C]/70 border-[#D7A441]/40"
          }`}
        >
          <Landmark className="w-3.5 h-3.5" />
          <span>{t(`দর্শনীয় স্থান (${touristPlaces.length})`, `Sightseeing (${touristPlaces.length})`)}</span>
        </button>

        <select
          value={activeCircuitSlug}
          onChange={(e) => setActiveCircuitSlug(e.target.value)}
          aria-label="Circuit overlay"
          className="ml-auto px-3 py-1.5 rounded-full text-xs font-semibold bg-white border border-[#D7A441] text-[#781525]"
        >
          <option value="">{t("রুট লাইন ছাড়া সব মণ্ডপ", "No Route Overlay")}</option>
          {circuits.map((c) => (
            <option key={c.slug} value={c.slug}>
              {t(c.name_bn, c.name_en)}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Side Panel */}
        <div className={`lg:col-span-4 space-y-4 ${mobileView === "map" ? "hidden lg:block" : "block"}`}>
          <div className="alpana-card rounded-3xl p-4 space-y-3">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2 rounded-2xl bg-white border border-[#D7A441]/40">
                <p className="font-editorial text-lg font-bold text-[#781525]">{filteredPandals.length}</p>
                <p className="text-[10px] text-[#30201C]/70">{t("মণ্ডপ", "Pandals")}</p>
              </div>
              <div className="p-2 rounded-2xl bg-white border border-[#D7A441]/40">
                <p className="font-editorial text-lg font-bold text-[#9B5B20]">{restaurants.length}</p>
                <p className="text-[10px] text-[#30201C]/70">{t("ক্যাফে ও মিষ্টি", "Food/Cafes")}</p>
              </div>
              <div className="p-2 rounded-2xl bg-white border border-[#D7A441]/40">
                <p className="font-editorial text-lg font-bold text-[#0F766E]">{touristPlaces.length}</p>
                <p className="text-[10px] text-[#30201C]/70">{t("দর্শনীয় স্থান", "Places")}</p>
              </div>
            </div>

            {activeCircuit && (
              <div className="p-3 rounded-2xl bg-[#420A15] text-[#FFF7E8] text-xs space-y-1">
                <p className="font-bold text-[#E9C878]">{t(activeCircuit.name_bn, activeCircuit.name_en)}</p>
                <p>
                  {activeCircuit.total_distance_km ?? "—"} km • ~{activeCircuit.estimated_duration_min ?? "—"} min
                </p>
              </div>
            )}

            <div className="relative">
              <Search className="w-4 h-4 text-[#781525] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t("মানচিত্রে খুঁজুন...", "Search on map...")}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#D7A441]/50 text-xs focus:outline-none"
              />
            </div>

            <div className="max-h-[380px] overflow-y-auto space-y-1.5 pr-1">
              {filteredPandals.map((p, idx) => (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => {
                    setSelectedPandal(p);
                    setMobileView("map");
                  }}
                  className={`w-full text-left p-2.5 rounded-xl border text-xs transition-colors ${
                    selectedPandal?.slug === p.slug
                      ? "bg-[#781525] text-[#FFF7E8] border-[#781525]"
                      : "bg-white/85 text-[#30201C] border-[#D7A441]/35 hover:bg-[#FFF1D9]"
                  }`}
                >
                  <div className="font-bold">
                    {idx + 1}. {t(p.name_bn, p.name_en)}
                  </div>
                  <div className="opacity-75 text-[11px]">{t(p.locality_bn, p.locality_en)}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Map Canvas + Selected Info Panel */}
        <div className={`lg:col-span-8 space-y-4 ${mobileView === "list" ? "hidden lg:block" : "block"}`}>
          <InteractiveMap
            pandals={filteredPandals}
            restaurants={showFoodLayer ? restaurants : []}
            touristPlaces={showPlacesLayer ? touristPlaces : []}
            polyline={activeCircuit?.polyline || []}
            selectedSlug={selectedPandal?.slug}
            onSelectPandal={setSelectedPandal}
            heightClass={fullScreen ? "h-[72vh]" : "h-[560px]"}
          />

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#30201C]/80 px-2">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#781525] inline-block" /> {t("দুর্গাপুজো মণ্ডপ", "Puja Pandal")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#D7A441] inline-block" /> {t("ক্যাফে, মিষ্টি ও খাবার", "Cafes & Food")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#0F766E] inline-block" /> {t("দর্শনীয় স্থান", "Tourist Place")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-1 bg-[#C8102E] inline-block" /> {t("সড়ক রুট", "Road Route")}
            </span>
          </div>

          {selectedPandal && (
            <div className="alpana-card rounded-3xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-2 border-[#C8102E]/60">
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-[#C8102E]">
                  {t(selectedPandal.locality_bn, selectedPandal.locality_en)}
                </span>
                <h3 className="font-editorial text-xl font-bold text-[#781525]">
                  {t(selectedPandal.name_bn, selectedPandal.name_en)}
                </h3>
                <p className="text-xs text-[#30201C]/80">
                  {selectedPandal.theme_2026_bn
                    ? t(selectedPandal.theme_2026_bn, selectedPandal.theme_2026_en)
                    : t("২০২৬ সালের থিমের তথ্য পাওয়া যায়নি।", "2026 theme information not yet verified.")}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href={`/pandals/${selectedPandal.slug}`}
                  className="px-4 py-2 rounded-xl bg-[#781525] text-white text-xs font-semibold"
                >
                  {t("বিস্তারিত", "Details")}
                </Link>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&origin=23.2499126,87.8698352&destination=${selectedPandal.latitude},${selectedPandal.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-[#C8102E] text-white text-xs font-semibold inline-flex items-center gap-1"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>{t("দিকনির্দেশ", "Directions")}</span>
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedPandal(null)}
                  className="p-2 rounded-xl border border-[#D7A441]/50 text-[#781525]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MapPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Loading interactive map...</div>}>
      <MapPageContent />
    </Suspense>
  );
}
