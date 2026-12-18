"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  List,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Navigation,
  Search,
  X,
  Utensils,
  Landmark,
  Zap,
  Compass,
  Route as RouteIcon,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import { InteractiveMap } from "@/components/InteractiveMap";
import { OriginPickerBar } from "@/components/OriginPickerBar";
import { ORIGIN_PRESETS, buildGoogleMapsRouteUrl, haversineKm, type OriginLocation } from "@/lib/geo";
import type { CuratedRoute, OptimizedRouteResult, PandalSummary, Restaurant, TouristPlace } from "@/types";

function MapPageContent() {
  const searchParams = useSearchParams();
  const { t, favouritePandalIds } = useAppState();

  const [pandals, setPandals] = useState<PandalSummary[]>([]);
  const [circuits, setCircuits] = useState<CuratedRoute[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [touristPlaces, setTouristPlaces] = useState<TouristPlace[]>([]);

  const [origin, setOrigin] = useState<OriginLocation>(ORIGIN_PRESETS[0]);
  const [pickOriginMode, setPickOriginMode] = useState(false);

  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [activeCircuitSlug, setActiveCircuitSlug] = useState<string>("complete-bardhaman-parikrama");
  const [showFoodLayer, setShowFoodLayer] = useState<boolean>(true);
  const [showPlacesLayer, setShowPlacesLayer] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPandal, setSelectedPandal] = useState<PandalSummary | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<TouristPlace | null>(null);
  const [mobileView, setMobileView] = useState<"map" | "list">("map");
  const [fullScreen, setFullScreen] = useState(false);

  // Separate selections for Pujo Pandals vs Tour Places / Temples
  const [sideTab, setSideTab] = useState<"pandals" | "places">("pandals");
  const [pickedPandalSlugs, setPickedPandalSlugs] = useState<string[]>([]);
  const [pickedPlaceSlugs, setPickedPlaceSlugs] = useState<string[]>([]);
  const [travelMode, setTravelMode] = useState<"walking" | "toto" | "driving">("toto");
  const [shortRoute, setShortRoute] = useState<OptimizedRouteResult | null>(null);
  const [routingBusy, setRoutingBusy] = useState(false);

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

  // Nearby Pandals sorted strictly from chosen Origin
  const nearbyPandals = useMemo(() => {
    return pandals
      .map((p) => ({
        ...p,
        approxKm: haversineKm(origin.lat, origin.lng, p.latitude, p.longitude),
      }))
      .sort((a, b) => a.approxKm - b.approxKm);
  }, [pandals, origin]);

  // Nearby Tour Places & Temples sorted strictly from chosen Origin
  const nearbyPlaces = useMemo(() => {
    return touristPlaces
      .map((tp) => ({
        ...tp,
        approxKm: haversineKm(origin.lat, origin.lng, tp.latitude, tp.longitude),
      }))
      .sort((a, b) => a.approxKm - b.approxKm);
  }, [touristPlaces, origin]);

  const filteredPandals = useMemo(() => {
    const base = shortRoute
      ? nearbyPandals
      : activeCircuit && activeFilter === "all" && origin.source === "station" && !searchTerm.trim()
      ? activeCircuit.stops.map((s) => ({
          ...s.pandal,
          approxKm: haversineKm(origin.lat, origin.lng, s.pandal.latitude, s.pandal.longitude),
        }))
      : nearbyPandals;

    return base.filter((p) => {
      if (activeFilter === "heritage" && p.puja_style !== "heritage" && p.puja_style !== "traditional") return false;
      if (activeFilter === "theme" && p.puja_style !== "theme") return false;
      if (activeFilter === "near_station" && p.approxKm > 2.5) return false;
      if (activeFilter === "favourites" && !favouritePandalIds.includes(p.id)) return false;
      if (searchTerm.trim()) {
        const ql = searchTerm.toLowerCase();
        if (!`${p.name_bn} ${p.name_en} ${p.locality_bn} ${p.locality_en}`.toLowerCase().includes(ql)) return false;
      }
      return true;
    });
  }, [nearbyPandals, activeCircuit, activeFilter, favouritePandalIds, searchTerm, origin, shortRoute]);

  const filteredPlaces = useMemo(() => {
    if (!searchTerm.trim()) return nearbyPlaces;
    const ql = searchTerm.toLowerCase();
    return nearbyPlaces.filter((tp) =>
      `${tp.name_bn} ${tp.name_en} ${tp.locality_bn} ${tp.locality_en} ${tp.category_bn}`.toLowerCase().includes(ql)
    );
  }, [nearbyPlaces, searchTerm]);

  const computeShortestRoute = useCallback(
    async (pSlugs: string[], tpSlugs: string[], originPt: OriginLocation = origin, mode = travelMode) => {
      if (pSlugs.length === 0 && tpSlugs.length === 0) {
        setShortRoute(null);
        return;
      }
      setRoutingBusy(true);
      try {
        const res = await apiFetch<OptimizedRouteResult>("/api/v1/routes/optimize", {
          method: "POST",
          body: JSON.stringify({
            pandal_slugs: pSlugs,
            place_slugs: tpSlugs,
            food_slugs: [],
            travel_mode: mode,
            optimize_order: true,
            round_trip: false,
            origin_lat: originPt.lat,
            origin_lon: originPt.lng,
            origin_name_bn: originPt.name_bn,
            origin_name_en: originPt.name_en,
          }),
        });
        setShortRoute(res);
        setActiveCircuitSlug("");
      } catch {
        // ignore transient error
      } finally {
        setRoutingBusy(false);
      }
    },
    [origin, travelMode]
  );

  const handleOriginChange = (nextOrigin: OriginLocation) => {
    setOrigin(nextOrigin);
    setPickOriginMode(false);
    setActiveCircuitSlug("");
    // Auto-select nearest 3 pandals + 2 tour places or preserve current selection and re-optimize
    const nextPandals = pandals
      .slice()
      .sort(
        (a, b) =>
          haversineKm(nextOrigin.lat, nextOrigin.lng, a.latitude, a.longitude) -
          haversineKm(nextOrigin.lat, nextOrigin.lng, b.latitude, b.longitude)
      )
      .slice(0, 4)
      .map((p) => p.slug);
    const nextPlaces = touristPlaces
      .slice()
      .sort(
        (a, b) =>
          haversineKm(nextOrigin.lat, nextOrigin.lng, a.latitude, a.longitude) -
          haversineKm(nextOrigin.lat, nextOrigin.lng, b.latitude, b.longitude)
      )
      .slice(0, 2)
      .map((tp) => tp.slug);

    if (pickedPandalSlugs.length === 0 && pickedPlaceSlugs.length === 0) {
      setPickedPandalSlugs(nextPandals);
      setPickedPlaceSlugs(nextPlaces);
      computeShortestRoute(nextPandals, nextPlaces, nextOrigin, travelMode);
    } else {
      computeShortestRoute(pickedPandalSlugs, pickedPlaceSlugs, nextOrigin, travelMode);
    }
  };

  const handleMapClickOrigin = useCallback(
    (lat: number, lng: number) => {
      const rLat = Math.round(lat * 100000) / 100000;
      const rLng = Math.round(lng * 100000) / 100000;
      handleOriginChange({
        lat: rLat,
        lng: rLng,
        name_bn: `ম্যাপে নির্বাচিত স্থান (${rLat.toFixed(4)}, ${rLng.toFixed(4)})`,
        name_en: `Map Selected Start (${rLat.toFixed(4)}, ${rLng.toFixed(4)})`,
        source: "map",
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pandals, touristPlaces, pickedPandalSlugs, pickedPlaceSlugs, travelMode]
  );

  const togglePandalPick = (slug: string) => {
    setPickedPandalSlugs((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));
  };

  const togglePlacePick = (slug: string) => {
    setPickedPlaceSlugs((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));
  };

  const runQuickPreset = (kind: "nearest-pandals" | "nearest-places" | "combo-short") => {
    const topP = nearbyPandals.slice(0, 5).map((p) => p.slug);
    const topTP = nearbyPlaces.slice(0, 4).map((tp) => tp.slug);
    if (kind === "nearest-pandals") {
      setPickedPandalSlugs(topP);
      setPickedPlaceSlugs([]);
      setSideTab("pandals");
      computeShortestRoute(topP, [], origin, travelMode);
    } else if (kind === "nearest-places") {
      setPickedPandalSlugs([]);
      setPickedPlaceSlugs(topTP);
      setSideTab("places");
      setShowPlacesLayer(true);
      computeShortestRoute([], topTP, origin, travelMode);
    } else {
      const p3 = nearbyPandals.slice(0, 3).map((p) => p.slug);
      const tp2 = nearbyPlaces.slice(0, 2).map((tp) => tp.slug);
      setPickedPandalSlugs(p3);
      setPickedPlaceSlugs(tp2);
      setShowPlacesLayer(true);
      computeShortestRoute(p3, tp2, origin, travelMode);
    }
  };

  const displayedPolyline = shortRoute?.polyline?.length
    ? shortRoute.polyline
    : activeCircuit?.polyline || [];

  return (
    <div className={fullScreen ? "fixed inset-0 z-50 bg-[#FAF0DA] p-4 overflow-y-auto space-y-4" : "max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6"}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#C8102E]">
            {t("GPS শর্ট রুট ও লাইভ জি.আই.এস. মানচিত্র", "GPS Shortest Route & Live GIS Map")}
          </span>
          <h1 className="font-editorial text-2xl sm:text-4xl font-bold text-[#781525]">
            {t("বর্ধমান পুজো ও ভ্রমণ পরিক্রমা মানচিত্র", "Bardhaman Puja & Sightseeing Route Map")}
          </h1>
          <p className="text-xs sm:text-sm text-[#30201C]/75">
            {t(
              "আপনার GPS বা ম্যাপের যেকোনো স্থান থেকে কাছের পুজো প্যান্ডেল এবং ঘোরার জায়গা আলাদা দেখে সবচেয়ে কম সময়ের শর্ট রুট বানান।",
              "Pick your GPS or map start point to see nearby Pujo Pandals & Tour Places separately and build the shortest-time road route."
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
            <span>{mobileView === "map" ? t("আলাদা তালিকা", "Lists") : t("মানচিত্র", "Map")}</span>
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

      {/* GPS / Map-Click Origin Selector */}
      <OriginPickerBar
        origin={origin}
        onChangeOrigin={handleOriginChange}
        pickOriginMode={pickOriginMode}
        onTogglePickOrigin={() => {
          setPickOriginMode((v) => !v);
          setMobileView("map");
        }}
      />

      {/* Quick Shortest-Route Presets + Travel Mode + Layer Toggles */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => runQuickPreset("nearest-pandals")}
          className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#781525] text-[#FFF7E8] hover:bg-[#420A15] inline-flex items-center gap-1.5 transition-colors"
        >
          <Zap className="w-3.5 h-3.5 text-[#E9C878]" />
          <span>{t("কাছের ৫টি প্যান্ডেল (শর্ট রুট)", "Nearest 5 Pandals (Short)")}</span>
        </button>

        <button
          type="button"
          onClick={() => runQuickPreset("nearest-places")}
          className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#0F766E] text-white hover:bg-[#0b5b55] inline-flex items-center gap-1.5 transition-colors"
        >
          <Compass className="w-3.5 h-3.5" />
          <span>{t("কাছের ৪টি ভ্রমণ ও মন্দির (ট্যুর রুট)", "Nearest 4 Tour Places (Short)")}</span>
        </button>

        <button
          type="button"
          onClick={() => runQuickPreset("combo-short")}
          className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#C8102E] text-white hover:bg-[#9b0b22] inline-flex items-center gap-1.5 transition-colors"
        >
          <RouteIcon className="w-3.5 h-3.5" />
          <span>{t("কাছের পুজো + ভ্রমণ কম্বো", "Nearest Pandals + Tour Combo")}</span>
        </button>

        <div className="flex items-center gap-1 bg-white rounded-full border border-[#D7A441]/60 p-0.5 text-[11px] font-bold">
          {(
            [
              { id: "walking", bn: "হাঁটা", en: "Walk" },
              { id: "toto", bn: "টোটো", en: "Toto" },
              { id: "driving", bn: "গাড়ি", en: "Car" },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setTravelMode(m.id);
                if (pickedPandalSlugs.length > 0 || pickedPlaceSlugs.length > 0) {
                  computeShortestRoute(pickedPandalSlugs, pickedPlaceSlugs, origin, m.id);
                }
              }}
              className={`px-2.5 py-1 rounded-full transition-colors ${
                travelMode === m.id ? "bg-[#781525] text-white" : "text-[#781525]"
              }`}
            >
              {t(m.bn, m.en)}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowFoodLayer((v) => !v)}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors ${
            showFoodLayer
              ? "bg-[#D7A441] text-[#420A15] border-[#420A15]/40"
              : "bg-white text-[#30201C]/70 border-[#D7A441]/40"
          }`}
        >
          <Utensils className="w-3.5 h-3.5" />
          <span>{t(`ক্যাফে ও মিষ্টি (${restaurants.length})`, `Food (${restaurants.length})`)}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowPlacesLayer((v) => !v)}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors ${
            showPlacesLayer
              ? "bg-[#0F766E] text-white border-[#0F766E]"
              : "bg-white text-[#30201C]/70 border-[#D7A441]/40"
          }`}
        >
          <Landmark className="w-3.5 h-3.5" />
          <span>{t(`মন্দির ও ভ্রমণ (${touristPlaces.length})`, `Tour Places (${touristPlaces.length})`)}</span>
        </button>

        <select
          value={activeCircuitSlug}
          onChange={(e) => {
            setActiveCircuitSlug(e.target.value);
            setShortRoute(null);
          }}
          aria-label="Circuit overlay"
          className="ml-auto px-3 py-1.5 rounded-full text-xs font-semibold bg-white border border-[#D7A441] text-[#781525]"
        >
          <option value="">{t("প্রস্তুত সার্কিট নির্বাচন", "Select Preset Circuit")}</option>
          {circuits.map((c) => (
            <option key={c.slug} value={c.slug}>
              {t(c.name_bn, c.name_en)}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Side Panel — STRICTLY SEPARATED Pujo Pandals vs Tour Places */}
        <div className={`lg:col-span-4 space-y-4 ${mobileView === "map" ? "hidden lg:block" : "block"}`}>
          <div className="alpana-card rounded-3xl p-4 space-y-3">
            {/* Separated Tab Switcher */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#FFF1D9] border border-[#D7A441]/40">
              <button
                type="button"
                onClick={() => setSideTab("pandals")}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-colors ${
                  sideTab === "pandals" ? "bg-[#781525] text-[#FFF7E8]" : "text-[#781525] hover:bg-white/60"
                }`}
              >
                {t(`পুজো প্যান্ডেল (${filteredPandals.length})`, `Pujo Pandals (${filteredPandals.length})`)}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSideTab("places");
                  setShowPlacesLayer(true);
                }}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-colors ${
                  sideTab === "places" ? "bg-[#0F766E] text-white" : "text-[#0F766E] hover:bg-white/60"
                }`}
              >
                {t(`ভ্রমণ ও মন্দির (${filteredPlaces.length})`, `Tour Places (${filteredPlaces.length})`)}
              </button>
            </div>

            {/* Pandal style pills when on Pandals tab */}
            {sideTab === "pandals" && (
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "all", bn: "সব", en: "All" },
                  { id: "heritage", bn: "সাবেকি", en: "Heritage" },
                  { id: "theme", bn: "থিম", en: "Theme" },
                  { id: "near_station", bn: "<২.৫ কিমি", en: "<2.5km" },
                  { id: "favourites", bn: "পছন্দের", en: "Favs" },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setActiveFilter(f.id)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                      activeFilter === f.id
                        ? "bg-[#C8102E] text-white"
                        : "bg-white text-[#781525] border border-[#D7A441]/50"
                    }`}
                  >
                    {t(f.bn, f.en)}
                  </button>
                ))}
              </div>
            )}

            <div className="relative">
              <Search className="w-4 h-4 text-[#781525] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={
                  sideTab === "pandals"
                    ? t("কাছের পুজো প্যান্ডেল খুঁজুন...", "Search nearby pandals...")
                    : t("কাছের মন্দির বা ভ্রমণ স্থান খুঁজুন...", "Search nearby temples or tour places...")
                }
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#D7A441]/50 text-xs focus:outline-none"
              />
            </div>

            <div className="max-h-[340px] overflow-y-auto space-y-1.5 pr-1">
              {sideTab === "pandals"
                ? filteredPandals.map((p, idx) => {
                    const checked = pickedPandalSlugs.includes(p.slug);
                    return (
                      <div
                        key={p.slug}
                        className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs transition-colors ${
                          selectedPandal?.slug === p.slug
                            ? "bg-[#781525] text-[#FFF7E8] border-[#781525]"
                            : checked
                            ? "bg-[#FFF1D9] text-[#30201C] border-[#C8102E]/60"
                            : "bg-white/85 text-[#30201C] border-[#D7A441]/35 hover:bg-[#FFF1D9]"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePandalPick(p.slug)}
                          aria-label={`Include ${p.name_en} in shortest route`}
                          className="accent-[#C8102E] shrink-0"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPandal(p);
                            setSelectedPlace(null);
                            setMobileView("map");
                          }}
                          className="flex-1 text-left min-w-0"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold truncate">
                              {idx + 1}. {t(p.name_bn, p.name_en)}
                            </span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/10 shrink-0">
                              ~{p.approxKm} km
                            </span>
                          </div>
                          <div className="opacity-75 text-[11px] truncate">{t(p.locality_bn, p.locality_en)}</div>
                        </button>
                      </div>
                    );
                  })
                : filteredPlaces.map((tp, idx) => {
                    const checked = pickedPlaceSlugs.includes(tp.slug);
                    return (
                      <div
                        key={tp.slug}
                        className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs transition-colors ${
                          selectedPlace?.slug === tp.slug
                            ? "bg-[#0F766E] text-white border-[#0F766E]"
                            : checked
                            ? "bg-[#CCFBF1] text-[#115E59] border-[#0F766E]/60"
                            : "bg-white/85 text-[#30201C] border-[#D7A441]/35 hover:bg-[#FFF1D9]"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePlacePick(tp.slug)}
                          aria-label={`Include ${tp.name_en} in shortest route`}
                          className="accent-[#0F766E] shrink-0"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPlace(tp);
                            setSelectedPandal(null);
                            setShowPlacesLayer(true);
                            setMobileView("map");
                          }}
                          className="flex-1 text-left min-w-0"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold truncate">
                              {idx + 1}. {t(tp.name_bn, tp.name_en)}
                            </span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/10 shrink-0">
                              ~{tp.approxKm} km
                            </span>
                          </div>
                          <div className="opacity-80 text-[11px] truncate">
                            {tp.place_group === "temple_thakurbari"
                              ? t("মন্দির ও ঠাকুরবাড়ি", "Temple / Thakur Bari")
                              : t("ভ্রমণ স্থান", "Travel Place")}{" "}
                            • {t(tp.locality_bn, tp.locality_en)}
                          </div>
                        </button>
                      </div>
                    );
                  })}
            </div>

            {/* Action bar for building shortest route from separated picks */}
            <div className="pt-2 border-t border-[#D7A441]/40 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold text-[#781525]">
                <span>{t(`নির্বাচিত প্যান্ডেল: ${pickedPandalSlugs.length}`, `Pandals: ${pickedPandalSlugs.length}`)}</span>
                <span className="text-[#0F766E]">
                  {t(`নির্বাচিত ভ্রমণ স্থান: ${pickedPlaceSlugs.length}`, `Tour Places: ${pickedPlaceSlugs.length}`)}
                </span>
              </div>
              <button
                type="button"
                disabled={routingBusy || (pickedPandalSlugs.length === 0 && pickedPlaceSlugs.length === 0)}
                onClick={() => computeShortestRoute(pickedPandalSlugs, pickedPlaceSlugs, origin, travelMode)}
                className="w-full py-2.5 px-4 rounded-xl bg-[#C8102E] hover:bg-[#781525] text-white text-xs font-bold inline-flex items-center justify-center gap-2 disabled:opacity-50 transition-colors"
              >
                <Zap className={`w-4 h-4 ${routingBusy ? "animate-spin" : ""}`} />
                <span>
                  {routingBusy
                    ? t("শর্ট রুট হিসাব হচ্ছে...", "Optimizing Short Route...")
                    : t("বাছাইকৃত স্থান নিয়ে শর্ট রুট দেখান", "Build Shortest Route for Selected")}
                </span>
              </button>
            </div>
          </div>

          {/* Calculated Shortest Route Summary Card */}
          {shortRoute && (
            <div className="rounded-3xl burgundy-modal-surface text-[#FFF7E8] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#E9C878]">{t("সবচেয়ে সংক্ষিপ্ত পথের ক্রম", "Shortest Optimized Sequence")}</p>
                <span className="text-xs font-bold">
                  {shortRoute.total_distance_km ?? "—"} km • ~{shortRoute.total_travel_min ?? "—"} min
                </span>
              </div>
              <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
                {shortRoute.stops.map((st, idx) => (
                  <div key={`${st.slug}-${idx}`} className="flex items-center justify-between gap-2 text-xs bg-white/10 rounded-xl px-2.5 py-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                          st.item_type === "origin"
                            ? "bg-[#1D4ED8] text-white"
                            : st.item_type === "place"
                            ? "bg-[#0F766E] text-white"
                            : "bg-[#C8102E] text-white"
                        }`}
                      >
                        {st.item_type === "origin"
                          ? t("শুরু", "START")
                          : st.item_type === "place"
                          ? t("ভ্রমণ/মন্দির", "TOUR")
                          : t(`প্যান্ডেল ${idx}`, `P${idx}`)}
                      </span>
                      <span className="truncate font-semibold">{t(st.name_bn, st.name_en)}</span>
                    </div>
                    {idx > 0 && st.leg_distance_km > 0 && (
                      <span className="text-[10px] text-[#E9C878] shrink-0">+{st.leg_distance_km} km</span>
                    )}
                  </div>
                ))}
              </div>
              <a
                href={buildGoogleMapsRouteUrl(shortRoute.stops, travelMode)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2 px-3 rounded-xl bg-[#C8102E] hover:bg-[#e11435] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>{t("Google Maps-এ শর্ট রুট খুলুন", "Open Full Route in Google Maps")}</span>
              </a>
            </div>
          )}
        </div>

        {/* Map Canvas + Selected Info Panel */}
        <div className={`lg:col-span-8 space-y-4 ${mobileView === "list" ? "hidden lg:block" : "block"}`}>
          <InteractiveMap
            pandals={filteredPandals}
            restaurants={showFoodLayer ? restaurants : []}
            touristPlaces={showPlacesLayer ? touristPlaces : []}
            polyline={displayedPolyline}
            selectedSlug={selectedPandal?.slug || selectedPlace?.slug}
            onSelectPandal={(p) => {
              setSelectedPandal(p);
              setSelectedPlace(null);
            }}
            onSelectPlace={(tp) => {
              setSelectedPlace(tp);
              setSelectedPandal(null);
            }}
            originPoint={{
              lat: origin.lat,
              lng: origin.lng,
              name_bn: origin.name_bn,
              name_en: origin.name_en,
            }}
            pickOriginMode={pickOriginMode}
            onPickOrigin={handleMapClickOrigin}
            heightClass={fullScreen ? "h-[72vh]" : "h-[560px]"}
          />

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#30201C]/80 px-2">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#1D4ED8] inline-block" /> {t("শুরুর স্থান (GPS/ম্যাপ)", "Start Point")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#781525] inline-block" /> {t("দুর্গাপুজো মণ্ডপ", "Puja Pandal")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#0F766E] inline-block" /> {t("মন্দির ও ভ্রমণ স্থান", "Tour Place / Temple")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#D7A441] inline-block" /> {t("ক্যাফে ও মিষ্টি", "Cafes & Food")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-1 bg-[#C8102E] inline-block" /> {t("শর্ট সড়ক রুট", "Shortest Road Route")}
            </span>
          </div>

          {selectedPandal && (
            <div className="alpana-card rounded-3xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-2 border-[#C8102E]/60">
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-[#C8102E]">
                  {t("পুজো প্যান্ডেল • ", "Pujo Pandal • ")}
                  {t(selectedPandal.locality_bn, selectedPandal.locality_en)}
                </span>
                <h3 className="font-editorial text-xl font-bold text-[#781525]">
                  {t(selectedPandal.name_bn, selectedPandal.name_en)}
                </h3>
                <p className="text-xs text-[#30201C]/80">
                  {selectedPandal.theme_2026_bn
                    ? t(selectedPandal.theme_2026_bn, selectedPandal.theme_2026_en || "")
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
                  href={`https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lng}&destination=${selectedPandal.latitude},${selectedPandal.longitude}`}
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

          {selectedPlace && (
            <div className="alpana-card rounded-3xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-2 border-[#0F766E]/60">
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-[#0F766E]">
                  {selectedPlace.place_group === "temple_thakurbari"
                    ? t("মন্দির ও ঠাকুরবাড়ি", "Temple & Thakur Bari")
                    : t("ভ্রমণ ও দর্শনীয় স্থান", "Tour Place")}{" "}
                  • {t(selectedPlace.locality_bn, selectedPlace.locality_en)}
                </span>
                <h3 className="font-editorial text-xl font-bold text-[#0F766E]">
                  {t(selectedPlace.name_bn, selectedPlace.name_en)}
                </h3>
                <p className="text-xs text-[#30201C]/80 line-clamp-2">
                  {t(selectedPlace.description_bn, selectedPlace.description_en)}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href="/tourist-places"
                  className="px-4 py-2 rounded-xl bg-[#0F766E] text-white text-xs font-semibold"
                >
                  {t("সব ভ্রমণ স্থান", "All Places")}
                </Link>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lng}&destination=${selectedPlace.latitude},${selectedPlace.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-[#781525] text-white text-xs font-semibold inline-flex items-center gap-1"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>{t("দিকনির্দেশ", "Directions")}</span>
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedPlace(null)}
                  className="p-2 rounded-xl border border-[#0F766E]/40 text-[#0F766E]"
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
