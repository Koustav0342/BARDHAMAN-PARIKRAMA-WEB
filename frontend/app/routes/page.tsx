"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowUp,
  ArrowDown,
  Utensils,
  Route as RouteIcon,
  Printer,
  Share2,
  RotateCcw,
  Check,
  Sparkles,
  Landmark,
  Zap,
  Compass,
  Navigation,
  ExternalLink,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import { InteractiveMap } from "@/components/InteractiveMap";
import { OriginPickerBar } from "@/components/OriginPickerBar";
import { RouteDetailModal } from "@/components/RouteModal";
import { QuoteCarousel } from "@/components/QuoteCarousel";
import { AlponaMandalaWatermark } from "@/components/Motifs";
import { ORIGIN_PRESETS, buildGoogleMapsRouteUrl, haversineKm, type OriginLocation } from "@/lib/geo";
import type {
  CuratedRoute,
  OptimizedRouteResult,
  PandalSummary,
  Restaurant,
  TouristPlace,
} from "@/types";

function RoutesPlannerContent() {
  const searchParams = useSearchParams();
  const { t, favouritePandalIds, routeFoodSlugs, addFoodToRoute, removeFoodFromRoute, sessionToken } =
    useAppState();

  const [pandals, setPandals] = useState<PandalSummary[]>([]);
  const [touristPlaces, setTouristPlaces] = useState<TouristPlace[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [circuits, setCircuits] = useState<CuratedRoute[]>([]);

  const [origin, setOrigin] = useState<OriginLocation>(ORIGIN_PRESETS[0]);
  const [pickOriginMode, setPickOriginMode] = useState(false);

  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);
  const [selectedPlaceSlugs, setSelectedPlaceSlugs] = useState<string[]>([]);
  const [selectorTab, setSelectorTab] = useState<"pandals" | "places">("pandals");

  const [travelMode, setTravelMode] = useState<"walking" | "driving" | "two_wheeler" | "toto" | "public_transport">(
    "toto"
  );
  const [optimizeOrder, setOptimizeOrder] = useState(true);
  const [roundTrip, setRoundTrip] = useState(false);
  const [itineraryTitle, setItineraryTitle] = useState("আমার বর্ধমান পুজো ও ভ্রমণ শর্ট রুট ২০২৬");

  const [result, setResult] = useState<OptimizedRouteResult | null>(null);
  const [calculating, setCalculating] = useState(false);
  const [modalRoute, setModalRoute] = useState<CuratedRoute | null>(null);
  const [sharedNotice, setSharedNotice] = useState("");

  useEffect(() => {
    Promise.all([
      apiFetch<PandalSummary[]>("/api/v1/pandals"),
      apiFetch<TouristPlace[]>("/api/v1/tourist-places"),
      apiFetch<Restaurant[]>("/api/v1/restaurants"),
      apiFetch<CuratedRoute[]>("/api/v1/routes"),
    ])
      .then(([pList, tpList, rList, cList]) => {
        setPandals(pList);
        setTouristPlaces(tpList);
        setRestaurants(rList);
        setCircuits(cList);

        const paramPandal = searchParams.get("pandal");
        const paramCircuit = searchParams.get("circuit");
        const paramPreset = searchParams.get("preset");

        if (paramPandal && pList.some((p) => p.slug === paramPandal)) {
          setSelectedSlugs([paramPandal]);
        } else if (paramCircuit) {
          const found = cList.find((c) => c.slug === paramCircuit);
          if (found) {
            setSelectedSlugs(found.stops.map((s) => s.pandal.slug));
          }
        } else if (paramPreset === "favourites" && favouritePandalIds.length > 0) {
          setSelectedSlugs(pList.filter((p) => favouritePandalIds.includes(p.id)).map((p) => p.slug));
        } else {
          // Default nearest 4 pandals from initial origin
          const nearest = pList
            .slice()
            .sort(
              (a, b) =>
                haversineKm(ORIGIN_PRESETS[0].lat, ORIGIN_PRESETS[0].lng, a.latitude, a.longitude) -
                haversineKm(ORIGIN_PRESETS[0].lat, ORIGIN_PRESETS[0].lng, b.latitude, b.longitude)
            )
            .slice(0, 4)
            .map((p) => p.slug);
          setSelectedSlugs(nearest);
        }
      })
      .catch(() => {});
  }, [searchParams, favouritePandalIds]);

  const sortedPandals = useMemo(
    () =>
      pandals
        .map((p) => ({
          ...p,
          approxKm: haversineKm(origin.lat, origin.lng, p.latitude, p.longitude),
        }))
        .sort((a, b) => a.approxKm - b.approxKm),
    [pandals, origin]
  );

  const sortedPlaces = useMemo(
    () =>
      touristPlaces
        .map((tp) => ({
          ...tp,
          approxKm: haversineKm(origin.lat, origin.lng, tp.latitude, tp.longitude),
        }))
        .sort((a, b) => a.approxKm - b.approxKm),
    [touristPlaces, origin]
  );

  const applyPandalPreset = (kind: "nearest5" | "nearest10" | "all30" | "favs" | "clear") => {
    if (kind === "nearest5") setSelectedSlugs(sortedPandals.slice(0, 5).map((p) => p.slug));
    else if (kind === "nearest10") setSelectedSlugs(sortedPandals.slice(0, 10).map((p) => p.slug));
    else if (kind === "all30") setSelectedSlugs(sortedPandals.map((p) => p.slug));
    else if (kind === "favs") setSelectedSlugs(sortedPandals.filter((p) => favouritePandalIds.includes(p.id)).map((p) => p.slug));
    else setSelectedSlugs([]);
  };

  const applyPlacePreset = (kind: "nearest3" | "temples" | "travels" | "clear") => {
    if (kind === "nearest3") setSelectedPlaceSlugs(sortedPlaces.slice(0, 3).map((tp) => tp.slug));
    else if (kind === "temples")
      setSelectedPlaceSlugs(sortedPlaces.filter((tp) => tp.place_group === "temple_thakurbari").map((tp) => tp.slug));
    else if (kind === "travels")
      setSelectedPlaceSlugs(sortedPlaces.filter((tp) => tp.place_group !== "temple_thakurbari").map((tp) => tp.slug));
    else setSelectedPlaceSlugs([]);
  };

  const applyNearbyShortCombo = () => {
    setOptimizeOrder(true);
    setSelectedSlugs(sortedPandals.slice(0, 4).map((p) => p.slug));
    setSelectedPlaceSlugs(sortedPlaces.slice(0, 2).map((tp) => tp.slug));
  };

  const togglePandal = (slug: string) => {
    setSelectedSlugs((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));
  };

  const togglePlace = (slug: string) => {
    setSelectedPlaceSlugs((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));
  };

  const moveStop = (idx: number, dir: -1 | 1) => {
    setOptimizeOrder(false);
    setSelectedSlugs((prev) => {
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const calculateRoute = useCallback(
    async (save = false) => {
      if (selectedSlugs.length === 0 && selectedPlaceSlugs.length === 0 && routeFoodSlugs.length === 0) {
        setResult(null);
        return;
      }
      setCalculating(true);
      try {
        const res = await apiFetch<OptimizedRouteResult>("/api/v1/itineraries/build", {
          method: "POST",
          body: JSON.stringify({
            title: itineraryTitle,
            pandal_slugs: selectedSlugs,
            place_slugs: selectedPlaceSlugs,
            food_slugs: routeFoodSlugs,
            travel_mode: travelMode,
            optimize_order: optimizeOrder,
            round_trip: roundTrip,
            origin_lat: origin.lat,
            origin_lon: origin.lng,
            origin_name_bn: origin.name_bn,
            origin_name_en: origin.name_en,
            save,
            session_token: sessionToken,
          }),
        });
        setResult(res);
        if (save) {
          setSharedNotice(t("ভ্রমণসূচি সংরক্ষিত হয়েছে!", "Itinerary saved to backend!"));
          setTimeout(() => setSharedNotice(""), 3000);
        }
      } catch {
        // handled in UI
      } finally {
        setCalculating(false);
      }
    },
    [
      selectedSlugs,
      selectedPlaceSlugs,
      routeFoodSlugs,
      travelMode,
      optimizeOrder,
      roundTrip,
      origin,
      itineraryTitle,
      sessionToken,
      t,
    ]
  );

  useEffect(() => {
    if (
      (selectedSlugs.length > 0 || selectedPlaceSlugs.length > 0 || routeFoodSlugs.length > 0) &&
      (pandals.length > 0 || touristPlaces.length > 0)
    ) {
      calculateRoute(false);
    } else {
      setResult(null);
    }
  }, [
    selectedSlugs.length,
    selectedPlaceSlugs.length,
    routeFoodSlugs.length,
    travelMode,
    optimizeOrder,
    roundTrip,
    origin.lat,
    origin.lng,
    pandals.length,
    touristPlaces.length,
    calculateRoute,
  ]);

  const handleOriginChange = (next: OriginLocation) => {
    setOrigin(next);
    setPickOriginMode(false);
    setOptimizeOrder(true);
    // Re-pick nearest 4 pandals if user hasn't explicitly chosen many stops
    if (pandals.length > 0 && selectedSlugs.length <= 4 && selectedPlaceSlugs.length === 0) {
      const nearest4 = pandals
        .slice()
        .sort(
          (a, b) =>
            haversineKm(next.lat, next.lng, a.latitude, a.longitude) -
            haversineKm(next.lat, next.lng, b.latitude, b.longitude)
        )
        .slice(0, 4)
        .map((p) => p.slug);
      setSelectedSlugs(nearest4);
    }
  };

  const handleMapPickOrigin = useCallback(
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
    [pandals, selectedSlugs.length, selectedPlaceSlugs.length]
  );

  const mapPandals = pandals.filter((p) => selectedSlugs.includes(p.slug));
  const mapPlaces = touristPlaces.filter((tp) => selectedPlaceSlugs.includes(tp.slug));
  const totalSelectedStops = selectedSlugs.length + selectedPlaceSlugs.length + routeFoodSlugs.length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Regal Editorial Masthead */}
      <section className="hero-velvet rounded-[32px] p-6 sm:p-10 text-[#FFF7E8] border border-[#D7A441]/60 shadow-2xl relative overflow-hidden">
        <AlponaMandalaWatermark className="w-72 h-72 absolute -top-14 -right-12 pointer-events-none opacity-75 animate-mandala-slow" />
        <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-[#D7A441]/55 text-[11px] font-bold uppercase tracking-widest text-[#E9C878]">
              <Sparkles className="w-3.5 h-3.5" />
              {t("স্মার্ট GPS ও ম্যাপ শর্ট-রুট স্টুডিও", "Smart GPS & Map Short-Route Studio")}
            </span>
            <h1 className="font-editorial text-3xl sm:text-5xl font-bold leading-tight">
              {t("চলো, পুজো ও ভ্রমণে বেরিয়ে পড়ি!", "Shortest Route from Wherever You Start")}
            </h1>
            <p className="text-sm sm:text-base text-[#FFF1D9]/88 leading-relaxed">
              {t(
                "GPS বা ম্যাপে যেকোনো শুরুর জায়গা বেছে নিন—কাছের পুজো প্যান্ডেল ও ভ্রমণ স্থান/মন্দির আলাদা তালিকায় দেখে সবচেয়ে কম সময়ের রুট তৈরি করুন।",
                "Start from GPS or click anywhere on the map—browse nearby Pujo Pandals and Tour Places separately sorted by distance and build your shortest-time route."
              )}
            </p>
          </div>

          {result && (
            <div className="shrink-0 bg-black/30 backdrop-blur-md border border-[#D7A441]/55 rounded-2xl px-5 py-4 flex items-center gap-5">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#E9C878]">{t("বিরতি", "Stops")}</p>
                <p className="font-editorial text-2xl font-bold">{result.stops.length}</p>
              </div>
              <div className="h-8 w-px bg-[#D7A441]/40" />
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#E9C878]">{t("সড়ক পথ", "Road")}</p>
                <p className="font-editorial text-2xl font-bold">
                  {result.total_distance_km !== null ? `${result.total_distance_km} km` : "—"}
                </p>
              </div>
              <div className="h-8 w-px bg-[#D7A441]/40" />
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#E9C878]">{t("যাত্রা", "Travel")}</p>
                <p className="font-editorial text-2xl font-bold text-[#E9C878]">
                  {result.total_travel_min !== null ? `~${result.total_travel_min}m` : "—"}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* GPS / Map Origin Selector Bar */}
      <div className="no-print">
        <OriginPickerBar
          origin={origin}
          onChangeOrigin={handleOriginChange}
          pickOriginMode={pickOriginMode}
          onTogglePickOrigin={() => setPickOriginMode((v) => !v)}
        />
      </div>

      {/* Curated Circuits Quick Cards */}
      <div className="space-y-3 no-print">
        <h2 className="font-editorial text-xl font-bold text-[#781525]">
          {t("প্রস্তুত সার্কিট বেছে নিন", "Quick Curated Circuits")}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {circuits.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => setModalRoute(c)}
              className="text-left p-4 rounded-2xl burgundy-modal-surface text-[#FFF7E8] hover:scale-[1.01] transition-transform flex flex-col justify-between gap-2"
            >
              <div>
                <p className="text-xs font-bold text-[#E9C878]">
                  {c.stops_count} {t("মণ্ডপ", "Stops")}
                </p>
                <p className="font-editorial font-bold text-sm mt-0.5 line-clamp-2">{t(c.name_bn, c.name_en)}</p>
              </div>
              <span className="text-[11px] text-[#E9C878] underline">{t("বিস্তারিত / রুট →", "Details →")}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Configuration Column */}
        <div className="lg:col-span-5 space-y-5 no-print">
          {/* Travel Mode & Quick Combo */}
          <div className="alpana-card rounded-3xl p-5 space-y-4">
            <button
              type="button"
              onClick={applyNearbyShortCombo}
              className="w-full py-2.5 px-4 rounded-2xl bg-[#C8102E] hover:bg-[#781525] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <Zap className="w-4 h-4 text-[#E9C878]" />
              <span>{t("কাছের ৪টি পুজো + ২টি ভ্রমণ স্থান (শর্ট রুট কম্বো)", "Nearest 4 Pandals + 2 Tour Places Combo")}</span>
            </button>

            <div>
              <p className="text-xs font-bold text-[#781525] mb-2">{t("যাতায়াতের মাধ্যম", "Travel Mode")}</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { id: "walking" as const, bn: "হাঁটাপথ", en: "Walking" },
                  { id: "toto" as const, bn: "টোটো / ই-রিকশা", en: "Toto / E-rickshaw" },
                  { id: "two_wheeler" as const, bn: "বাইক / স্কুটার", en: "Two-Wheeler" },
                  { id: "driving" as const, bn: "গাড়ি", en: "Car" },
                  { id: "public_transport" as const, bn: "পাবলিক ট্রান্সপোর্ট", en: "Public Transit" },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setTravelMode(m.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      travelMode === m.id
                        ? "bg-[#C8102E] text-white border-[#C8102E]"
                        : "bg-white border-[#D7A441]/50 text-[#30201C]"
                    }`}
                  >
                    {t(m.bn, m.en)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-[#781525]">
                <input
                  type="checkbox"
                  checked={optimizeOrder}
                  onChange={(e) => setOptimizeOrder(e.target.checked)}
                  className="accent-[#C8102E]"
                />
                <span>{t("কম সময়ে শর্ট রুট সাজান", "Auto-optimize shortest route")}</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-[#781525]">
                <input
                  type="checkbox"
                  checked={roundTrip}
                  onChange={(e) => setRoundTrip(e.target.checked)}
                  className="accent-[#C8102E]"
                />
                <span>{t("শুরুর স্থানে ফিরে আসুন", "Round trip to start")}</span>
              </label>
            </div>
          </div>

          {/* STRICTLY SEPARATED Tabs: Pujo Pandals vs Tour Places & Temples */}
          <div className="alpana-card rounded-3xl p-5 space-y-4">
            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#FFF1D9] border border-[#D7A441]/45">
              <button
                type="button"
                onClick={() => setSelectorTab("pandals")}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-colors ${
                  selectorTab === "pandals" ? "bg-[#781525] text-[#FFF7E8]" : "text-[#781525]"
                }`}
              >
                {t(`পুজো প্যান্ডেল (${selectedSlugs.length}/30)`, `Pujo Pandals (${selectedSlugs.length}/30)`)}
              </button>
              <button
                type="button"
                onClick={() => setSelectorTab("places")}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 ${
                  selectorTab === "places" ? "bg-[#0F766E] text-white" : "text-[#0F766E]"
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>{t(`ভ্রমণ ও মন্দির (${selectedPlaceSlugs.length}/13)`, `Tour Places (${selectedPlaceSlugs.length}/13)`)}</span>
              </button>
            </div>

            {selectorTab === "pandals" ? (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: "nearest5" as const, bn: "কাছের ৫টি", en: "Nearest 5" },
                    { id: "nearest10" as const, bn: "কাছের ১০টি", en: "Nearest 10" },
                    { id: "all30" as const, bn: "সব ৩০টি", en: "All 30" },
                    { id: "favs" as const, bn: `পছন্দের (${favouritePandalIds.length})`, en: `Favs (${favouritePandalIds.length})` },
                    { id: "clear" as const, bn: "মুছুন", en: "Clear" },
                  ].map((pr) => (
                    <button
                      key={pr.id}
                      type="button"
                      onClick={() => applyPandalPreset(pr.id)}
                      className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white border border-[#D7A441]/60 text-[#781525] hover:bg-[#781525] hover:text-[#FFF7E8] transition-colors"
                    >
                      {t(pr.bn, pr.en)}
                    </button>
                  ))}
                </div>

                <div className="max-h-72 overflow-y-auto space-y-1.5 pr-1">
                  {sortedPandals.map((p) => {
                    const checked = selectedSlugs.includes(p.slug);
                    const orderIdx = selectedSlugs.indexOf(p.slug);
                    return (
                      <div
                        key={p.slug}
                        className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border text-xs ${
                          checked ? "bg-[#781525]/8 border-[#781525]/40" : "bg-white/75 border-[#D7A441]/30"
                        }`}
                      >
                        <label className="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => togglePandal(p.slug)}
                            className="accent-[#C8102E]"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-semibold text-[#30201C] truncate">{t(p.name_bn, p.name_en)}</p>
                              <span className="text-[10px] font-bold text-[#C8102E] shrink-0">~{p.approxKm} km</span>
                            </div>
                            <p className="text-[11px] text-[#30201C]/65 truncate">{t(p.locality_bn, p.locality_en)}</p>
                          </div>
                        </label>
                        {checked && !optimizeOrder && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => moveStop(orderIdx, -1)}
                              aria-label="Move up"
                              className="p-1 rounded bg-white border border-[#D7A441]/40 text-[#781525]"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveStop(orderIdx, 1)}
                              aria-label="Move down"
                              className="p-1 rounded bg-white border border-[#D7A441]/40 text-[#781525]"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: "nearest3" as const, bn: "কাছের ৩টি", en: "Nearest 3" },
                    { id: "temples" as const, bn: "সব মন্দির ও ঠাকুরবাড়ি", en: "All Temples (7)" },
                    { id: "travels" as const, bn: "সব ভ্রমণ স্থান", en: "All Travel Places (6)" },
                    { id: "clear" as const, bn: "মুছুন", en: "Clear" },
                  ].map((pr) => (
                    <button
                      key={pr.id}
                      type="button"
                      onClick={() => applyPlacePreset(pr.id)}
                      className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white border border-[#0F766E]/45 text-[#0F766E] hover:bg-[#0F766E] hover:text-white transition-colors"
                    >
                      {t(pr.bn, pr.en)}
                    </button>
                  ))}
                </div>

                <div className="max-h-72 overflow-y-auto space-y-1.5 pr-1">
                  {sortedPlaces.map((tp) => {
                    const checked = selectedPlaceSlugs.includes(tp.slug);
                    return (
                      <div
                        key={tp.slug}
                        className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border text-xs ${
                          checked ? "bg-[#CCFBF1]/60 border-[#0F766E]/60" : "bg-white/75 border-[#D7A441]/30"
                        }`}
                      >
                        <label className="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => togglePlace(tp.slug)}
                            className="accent-[#0F766E]"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-semibold text-[#30201C] truncate">{t(tp.name_bn, tp.name_en)}</p>
                              <span className="text-[10px] font-bold text-[#0F766E] shrink-0">~{tp.approxKm} km</span>
                            </div>
                            <p className="text-[11px] text-[#30201C]/70 truncate">
                              {tp.place_group === "temple_thakurbari"
                                ? t("মন্দির ও ঠাকুরবাড়ি", "Temple & Thakur Bari")
                                : t("ভ্রমণ ও দর্শনীয় স্থান", "Travel Place")}{" "}
                              • {t(tp.locality_bn, tp.locality_en)}
                            </p>
                          </div>
                        </label>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Food Stop Adder */}
          <div className="alpana-card rounded-3xl p-5 space-y-3">
            <h3 className="font-editorial font-bold text-base text-[#781525] flex items-center gap-2">
              <Utensils className="w-4 h-4 text-[#C8102E]" />
              <span>{t("পথে খাওয়ার বিরতি যোগ করুন", "Insert Food / Sweet Break")}</span>
            </h3>
            <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
              {restaurants.map((r) => {
                const added = routeFoodSlugs.includes(r.slug);
                return (
                  <button
                    key={r.slug}
                    type="button"
                    onClick={() => (added ? removeFoodFromRoute(r.slug) : addFoodToRoute(r.slug))}
                    className={`w-full text-left px-3 py-2 rounded-xl border text-xs flex items-center justify-between ${
                      added
                        ? "bg-[#C8102E] text-white border-[#C8102E]"
                        : "bg-white/80 text-[#30201C] border-[#D7A441]/40 hover:bg-[#FFF1D9]"
                    }`}
                  >
                    <span className="font-semibold truncate">
                      {t(r.name_bn, r.name_en)} ({t(r.category_bn, r.category_en)})
                    </span>
                    <span className="shrink-0 ml-2">{added ? "✓" : "+"}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Result Column: Map + Step-by-Step Itinerary */}
        <div className="lg:col-span-7 space-y-6">
          <div className="alpana-card rounded-3xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 no-print">
              <input
                type="text"
                value={itineraryTitle}
                onChange={(e) => setItineraryTitle(e.target.value)}
                aria-label="Itinerary title"
                className="font-editorial font-bold text-lg text-[#781525] bg-transparent border-b border-[#D7A441]/60 focus:outline-none flex-1 min-w-[200px]"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => calculateRoute(false)}
                  disabled={calculating || totalSelectedStops === 0}
                  className="px-4 py-2 rounded-xl bg-[#781525] text-[#FFF7E8] text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  <RotateCcw className={`w-3.5 h-3.5 ${calculating ? "animate-spin" : ""}`} />
                  <span>{t("রুট হিসাব করুন", "Recalculate")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => calculateRoute(true)}
                  disabled={calculating || totalSelectedStops === 0}
                  className="px-4 py-2 rounded-xl bg-[#C8102E] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t("সংরক্ষণ করুন", "Save Plan")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-2 rounded-xl border border-[#781525]/40 text-[#781525] text-xs font-semibold inline-flex items-center gap-1"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{t("প্রিন্ট", "Print")}</span>
                </button>
              </div>
            </div>

            {sharedNotice && (
              <div className="px-3 py-2 rounded-xl bg-green-50 border border-green-300 text-green-900 text-xs flex items-center gap-1.5">
                <Check className="w-4 h-4" />
                <span>{sharedNotice}</span>
              </div>
            )}

            {/* Route Summary KPIs */}
            {result && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl kpi-tile">
                  <p className="text-[11px] font-semibold text-[#30201C]/70">{t("মোট বিরতি", "Total Stops")}</p>
                  <p className="font-editorial text-2xl font-bold text-[#781525]">{result.stops.length}</p>
                </div>
                <div className="p-3.5 rounded-2xl kpi-tile">
                  <p className="text-[11px] font-semibold text-[#30201C]/70">{t("বাস্তব সড়ক দূরত্ব", "Road Distance")}</p>
                  <p className="font-editorial text-2xl font-bold text-[#781525]">
                    {result.total_distance_km !== null ? `${result.total_distance_km} km` : "—"}
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl kpi-tile">
                  <p className="text-[11px] font-semibold text-[#30201C]/70">{t("যাত্রা সময়", "Travel Time")}</p>
                  <p className="font-editorial text-2xl font-bold text-[#781525]">
                    {result.total_travel_min !== null ? `~${result.total_travel_min} min` : "—"}
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl kpi-tile">
                  <p className="text-[11px] font-semibold text-[#30201C]/70">{t("মোট সময় (দর্শনসহ)", "Total w/ Visits")}</p>
                  <p className="font-editorial text-2xl font-bold text-[#C8102E]">
                    {result.total_duration_min !== null
                      ? `${Math.floor(result.total_duration_min / 60)}h ${result.total_duration_min % 60}m`
                      : "—"}
                  </p>
                </div>
              </div>
            )}

            {result && (
              <p className="text-xs text-[#30201C]/75 bg-[#FFF1D9] px-3 py-2 rounded-xl border border-[#D7A441]/40">
                {t(result.notice_bn, result.notice_en)}
              </p>
            )}

            <div className="no-print">
              <InteractiveMap
                pandals={mapPandals}
                touristPlaces={mapPlaces}
                polyline={result?.polyline || []}
                originPoint={{
                  lat: origin.lat,
                  lng: origin.lng,
                  name_bn: origin.name_bn,
                  name_en: origin.name_en,
                }}
                pickOriginMode={pickOriginMode}
                onPickOrigin={handleMapPickOrigin}
                heightClass="h-[360px]"
              />
            </div>

            {/* Ordered Itinerary Steps — Connected Vertical Timeline */}
            {result && result.stops.length > 0 && (
              <div className="space-y-4 pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-editorial font-bold text-lg text-[#781525] flex items-center gap-2">
                    <RouteIcon className="w-4 h-4 text-[#C8102E]" />
                    <span>{t("ধাপে ধাপে শর্ট রুট টাইমলাইন", "Step-by-Step Shortest Timeline")}</span>
                  </h3>
                  <div className="flex items-center gap-2 no-print">
                    <a
                      href={buildGoogleMapsRouteUrl(result.stops, travelMode)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-1.5 rounded-xl bg-[#C8102E] hover:bg-[#781525] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition-colors"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>{t("Google Maps-এ খুলুন", "Launch Google Maps")}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard?.writeText(window.location.href);
                        setSharedNotice(t("রুট লিঙ্ক কপি হয়েছে!", "Link copied!"));
                        setTimeout(() => setSharedNotice(""), 2000);
                      }}
                      className="px-3 py-1.5 rounded-xl border border-[#D7A441]/60 text-xs font-semibold text-[#781525] inline-flex items-center gap-1 hover:bg-[#FFF1D9]"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>{t("শেয়ার", "Share")}</span>
                    </button>
                  </div>
                </div>

                <div className="relative pl-6 ml-3 border-l-2 border-dashed border-[#D7A441] space-y-3">
                  {result.stops.map((st, idx) => (
                    <div
                      key={`${st.slug}-${idx}`}
                      className="relative flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white border border-[#D7A441]/55 shadow-sm hover:border-[#C8102E]/60 transition-colors"
                    >
                      <span
                        className={`-left-[37px] absolute w-6 h-6 rounded-full text-[10px] font-bold flex items-center justify-center ring-4 ring-[#FFFDF8] ${
                          st.item_type === "origin"
                            ? "bg-[#1D4ED8] text-white"
                            : st.item_type === "place"
                            ? "bg-[#0F766E] text-white"
                            : st.item_type === "food"
                            ? "bg-[#D7A441] text-[#420A15]"
                            : "bg-[#781525] text-[#FFF7E8]"
                        }`}
                      >
                        {idx === 0 ? "★" : idx}
                      </span>

                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                            st.item_type === "origin"
                              ? "bg-[#1D4ED8] text-white"
                              : st.item_type === "place"
                              ? "bg-[#0F766E] text-white"
                              : st.item_type === "food"
                              ? "bg-[#D7A441] text-[#420A15]"
                              : "bg-[#781525] text-[#FFF7E8]"
                          }`}
                        >
                          {idx === 0 ? "📍" : st.item_type === "food" ? "🍽" : st.item_type === "place" ? <Landmark className="w-4 h-4" /> : idx}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                st.item_type === "origin"
                                  ? "bg-[#DBEAFE] text-[#1E40AF]"
                                  : st.item_type === "place"
                                  ? "bg-[#CCFBF1] text-[#0F766E]"
                                  : st.item_type === "food"
                                  ? "bg-[#FEF3C7] text-[#92400E]"
                                  : "bg-[#FEE2E2] text-[#781525]"
                              }`}
                            >
                              {st.item_type === "origin"
                                ? t("শুরু", "START")
                                : st.item_type === "place"
                                ? t("ভ্রমণ / মন্দির", "TOUR / TEMPLE")
                                : st.item_type === "food"
                                ? t("ভোজন", "FOOD")
                                : t("পুজো প্যান্ডেল", "PUJO PANDAL")}
                            </span>
                            <p className="text-sm font-bold text-[#30201C] truncate">{t(st.name_bn, st.name_en)}</p>
                          </div>
                          <p className="text-xs text-[#30201C]/65 truncate mt-0.5">
                            {st.item_type === "origin"
                              ? t("GPS / ম্যাপ প্রারম্ভিক স্থান", "Selected GPS / Map Start")
                              : `${t(st.locality_bn, st.locality_en)} • ${t(
                                  `দর্শনের আনুমানিক সময় ${st.visit_minutes} মি.`,
                                  `~${st.visit_minutes} min stop`
                                )}`}
                          </p>
                        </div>
                      </div>

                      {idx > 0 && st.leg_distance_km > 0 && (
                        <div className="text-right shrink-0 text-xs bg-[#FFF7E8] px-2.5 py-1 rounded-xl border border-[#D7A441]/40">
                          <p className="font-bold text-[#C8102E]">+{st.leg_distance_km} km</p>
                          <p className="text-[#30201C]/65 text-[11px]">~{st.leg_duration_min} min</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="pt-4 no-print">
        <QuoteCarousel />
      </div>

      <RouteDetailModal route={modalRoute} onClose={() => setModalRoute(null)} />
    </div>
  );
}

export default function RoutesPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Loading route planner...</div>}>
      <RoutesPlannerContent />
    </Suspense>
  );
}
