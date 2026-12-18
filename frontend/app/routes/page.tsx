"use client";

import React, { Suspense, useEffect, useState } from "react";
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
  Train,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import { InteractiveMap } from "@/components/InteractiveMap";
import { RouteDetailModal } from "@/components/RouteModal";
import type {
  CuratedRoute,
  OptimizedRouteResult,
  PandalSummary,
  Restaurant,
} from "@/types";

function RoutesPlannerContent() {
  const searchParams = useSearchParams();
  const { t, favouritePandalIds, routeFoodSlugs, addFoodToRoute, removeFoodFromRoute, sessionToken } =
    useAppState();

  const [pandals, setPandals] = useState<PandalSummary[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [circuits, setCircuits] = useState<CuratedRoute[]>([]);

  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);
  const [travelMode, setTravelMode] = useState<"walking" | "driving" | "two_wheeler" | "toto" | "public_transport">(
    "walking"
  );
  const [optimizeOrder, setOptimizeOrder] = useState(true);
  const [roundTrip, setRoundTrip] = useState(true);
  const [itineraryTitle, setItineraryTitle] = useState("আমার বর্ধমান পুজো পরিক্রমা ২০২৬");

  const [result, setResult] = useState<OptimizedRouteResult | null>(null);
  const [calculating, setCalculating] = useState(false);
  const [modalRoute, setModalRoute] = useState<CuratedRoute | null>(null);
  const [sharedNotice, setSharedNotice] = useState("");

  useEffect(() => {
    Promise.all([
      apiFetch<PandalSummary[]>("/api/v1/pandals"),
      apiFetch<Restaurant[]>("/api/v1/restaurants"),
      apiFetch<CuratedRoute[]>("/api/v1/routes"),
    ])
      .then(([pList, rList, cList]) => {
        setPandals(pList);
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
          // Default Top 5 starter selection
          setSelectedSlugs(pList.slice(0, 5).map((p) => p.slug));
        }
      })
      .catch(() => {});
  }, [searchParams, favouritePandalIds]);

  const applyPreset = (kind: "top5" | "top10" | "top15" | "all30" | "favs" | "clear") => {
    if (kind === "top5") setSelectedSlugs(pandals.slice(0, 5).map((p) => p.slug));
    else if (kind === "top10") setSelectedSlugs(pandals.slice(0, 10).map((p) => p.slug));
    else if (kind === "top15") setSelectedSlugs(pandals.slice(0, 15).map((p) => p.slug));
    else if (kind === "all30") setSelectedSlugs(pandals.map((p) => p.slug));
    else if (kind === "favs") setSelectedSlugs(pandals.filter((p) => favouritePandalIds.includes(p.id)).map((p) => p.slug));
    else setSelectedSlugs([]);
  };

  const togglePandal = (slug: string) => {
    setSelectedSlugs((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));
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

  const calculateRoute = async (save = false) => {
    if (selectedSlugs.length === 0) return;
    setCalculating(true);
    try {
      const res = await apiFetch<OptimizedRouteResult>("/api/v1/itineraries/build", {
        method: "POST",
        body: JSON.stringify({
          title: itineraryTitle,
          pandal_slugs: selectedSlugs,
          food_slugs: routeFoodSlugs,
          travel_mode: travelMode,
          optimize_order: optimizeOrder,
          round_trip: roundTrip,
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
  };

  useEffect(() => {
    if (selectedSlugs.length > 0 && pandals.length > 0) {
      calculateRoute(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSlugs.length, routeFoodSlugs.length, travelMode, optimizeOrder, roundTrip]);

  const mapPandals = pandals.filter((p) => selectedSlugs.includes(p.slug));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-widest text-[#C8102E]">
          {t("স্মার্ট রুট প্ল্যানার ও ভ্রমণসূচি নির্মাতা", "Smart Route Planner & Itinerary Builder")}
        </span>
        <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[#781525]">
          {t("চলো, পুজো দেখতে বেরিয়ে পড়ি!", "Let’s Head Out for Pandal Hopping!")}
        </h1>
        <p className="text-base text-[#30201C]/85">
          {t(
            "শুরু হোক বর্ধমান স্টেশন থেকে, পৌঁছে যাই মায়ের প্রতিটি মণ্ডপে।",
            "Starting from Burdwan Railway Station to every chosen pandal across Bardhaman."
          )}
        </p>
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
                <p className="text-xs font-bold text-[#E9C878]">{c.stops_count} {t("মণ্ডপ", "Stops")}</p>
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
          {/* Origin + Presets */}
          <div className="alpana-card rounded-3xl p-5 space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#420A15] text-[#FFF7E8]">
              <Train className="w-5 h-5 text-[#E9C878] shrink-0" />
              <div>
                <p className="text-[11px] text-[#E9C878] font-semibold uppercase">{t("প্রারম্ভিক স্থান", "Origin")}</p>
                <p className="text-sm font-bold">{t("বর্ধমান রেলওয়ে স্টেশন (BWN)", "Burdwan Railway Station (BWN)")}</p>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold text-[#781525] mb-2">{t("দ্রুত নির্বাচন", "Quick Presets")}</p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "top5" as const, bn: "শীর্ষ ৫", en: "Top 5" },
                  { id: "top10" as const, bn: "শীর্ষ ১০", en: "Top 10" },
                  { id: "top15" as const, bn: "শীর্ষ ১৫", en: "Top 15" },
                  { id: "all30" as const, bn: "সব ৩০টি", en: "All 30" },
                  { id: "favs" as const, bn: `পছন্দের (${favouritePandalIds.length})`, en: `Favs (${favouritePandalIds.length})` },
                  { id: "clear" as const, bn: "সব মুছুন", en: "Clear" },
                ].map((pr) => (
                  <button
                    key={pr.id}
                    type="button"
                    onClick={() => applyPreset(pr.id)}
                    className="px-3 py-1.5 rounded-full text-xs font-semibold bg-white border border-[#D7A441]/60 text-[#781525] hover:bg-[#781525] hover:text-[#FFF7E8] transition-colors"
                  >
                    {t(pr.bn, pr.en)}
                  </button>
                ))}
              </div>
            </div>

            {/* Travel Mode */}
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
                <span>{t("স্বয়ংক্রিয় রুট অপ্টিমাইজেশন", "Auto-optimize stop order")}</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-[#781525]">
                <input
                  type="checkbox"
                  checked={roundTrip}
                  onChange={(e) => setRoundTrip(e.target.checked)}
                  className="accent-[#C8102E]"
                />
                <span>{t("স্টেশনে ফেরা যুক্ত করুন", "Include return to Station")}</span>
              </label>
            </div>
          </div>

          {/* Pandal Multi-select + Manual Reorder */}
          <div className="alpana-card rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial font-bold text-base text-[#781525]">
                {t(`প্যান্ডেল বাছুন (${selectedSlugs.length}/30)`, `Select Pandals (${selectedSlugs.length}/30)`)}
              </h3>
            </div>
            <div className="max-h-72 overflow-y-auto space-y-1.5 pr-1">
              {pandals.map((p) => {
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
                      <div className="min-w-0">
                        <p className="font-semibold text-[#30201C] truncate">{t(p.name_bn, p.name_en)}</p>
                        <p className="text-[11px] text-[#30201C]/65 truncate">{t(p.locality_bn, p.locality_en)}</p>
                      </div>
                    </label>
                    {checked && (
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

          {/* Food Stop Adder */}
          <div className="alpana-card rounded-3xl p-5 space-y-3">
            <h3 className="font-editorial font-bold text-base text-[#781525] flex items-center gap-2">
              <Utensils className="w-4 h-4 text-[#C8102E]" />
              <span>{t("পথে খাওয়ার বিরতি যোগ করুন", "Insert Food / Sweet Break")}</span>
            </h3>
            <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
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
                  disabled={calculating || selectedSlugs.length === 0}
                  className="px-4 py-2 rounded-xl bg-[#781525] text-[#FFF7E8] text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  <RotateCcw className={`w-3.5 h-3.5 ${calculating ? "animate-spin" : ""}`} />
                  <span>{t("রুট হিসাব করুন", "Recalculate")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => calculateRoute(true)}
                  disabled={calculating || selectedSlugs.length === 0}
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
                <div className="p-3 rounded-2xl bg-white border border-[#D7A441]/50">
                  <p className="text-[11px] text-[#30201C]/70">{t("মোট বিরতি", "Total Stops")}</p>
                  <p className="font-editorial text-xl font-bold text-[#781525]">{result.stops.length}</p>
                </div>
                <div className="p-3 rounded-2xl bg-white border border-[#D7A441]/50">
                  <p className="text-[11px] text-[#30201C]/70">{t("বাস্তব সড়ক দূরত্ব", "Road Distance")}</p>
                  <p className="font-editorial text-xl font-bold text-[#781525]">
                    {result.total_distance_km !== null ? `${result.total_distance_km} km` : "—"}
                  </p>
                </div>
                <div className="p-3 rounded-2xl bg-white border border-[#D7A441]/50">
                  <p className="text-[11px] text-[#30201C]/70">{t("যাত্রা সময়", "Travel Time")}</p>
                  <p className="font-editorial text-xl font-bold text-[#781525]">
                    {result.total_travel_min !== null ? `~${result.total_travel_min} min` : "—"}
                  </p>
                </div>
                <div className="p-3 rounded-2xl bg-white border border-[#D7A441]/50">
                  <p className="text-[11px] text-[#30201C]/70">{t("মোট সময় (দর্শনসহ)", "Total w/ Visits")}</p>
                  <p className="font-editorial text-xl font-bold text-[#C8102E]">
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
                polyline={result?.polyline || []}
                heightClass="h-[340px]"
              />
            </div>

            {/* Ordered Itinerary Steps */}
            {result && result.stops.length > 0 && (
              <div className="space-y-2.5 pt-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-editorial font-bold text-lg text-[#781525] flex items-center gap-2">
                    <RouteIcon className="w-4 h-4 text-[#C8102E]" />
                    <span>{t("ধাপে ধাপে ভ্রমণসূচি", "Step-by-Step Parikrama Sequence")}</span>
                  </h3>
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard?.writeText(window.location.href);
                      setSharedNotice(t("রুট লিঙ্ক কপি হয়েছে!", "Link copied!"));
                      setTimeout(() => setSharedNotice(""), 2000);
                    }}
                    className="no-print text-xs font-semibold text-[#781525] inline-flex items-center gap-1 hover:underline"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>{t("শেয়ার", "Share")}</span>
                  </button>
                </div>

                {result.stops.map((st, idx) => (
                  <div
                    key={`${st.slug}-${idx}`}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white border border-[#D7A441]/45"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                          st.item_type === "origin"
                            ? "bg-[#420A15] text-[#E9C878]"
                            : st.item_type === "food"
                            ? "bg-[#D7A441] text-[#420A15]"
                            : "bg-[#781525] text-[#FFF7E8]"
                        }`}
                      >
                        {idx === 0 ? "BWN" : st.item_type === "food" ? "🍽" : idx}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#30201C] truncate">{t(st.name_bn, st.name_en)}</p>
                        <p className="text-xs text-[#30201C]/65 truncate">
                          {st.item_type === "origin"
                            ? t("শুরু / সমাপ্তি বিন্দু", "Origin / Return Point")
                            : `${t(st.locality_bn, st.locality_en)} • ${t(
                                `দর্শনের আনুমানিক সময় ${st.visit_minutes} মি.`,
                                `~${st.visit_minutes} min stop`
                              )}`}
                        </p>
                      </div>
                    </div>

                    {idx > 0 && st.leg_distance_km > 0 && (
                      <div className="text-right shrink-0 text-xs">
                        <p className="font-bold text-[#C8102E]">+{st.leg_distance_km} km</p>
                        <p className="text-[#30201C]/65">~{st.leg_duration_min} min</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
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
