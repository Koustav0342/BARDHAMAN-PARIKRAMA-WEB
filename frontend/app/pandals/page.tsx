"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search, Info, Filter, Sparkles, CheckCircle2, Map, List } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import { PandalCard } from "@/components/PandalCard";
import { InteractiveMap } from "@/components/InteractiveMap";
import { AlponaMandalaWatermark } from "@/components/Motifs";
import type { PandalSummary } from "@/types";

export default function PandalsPage() {
  const { t, lang, favouritePandalIds, visitedPandalIds } = useAppState();
  const [pandals, setPandals] = useState<PandalSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [styleFilter, setStyleFilter] = useState<string>("all");
  const [onlyNearStation, setOnlyNearStation] = useState(false);
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [onlyUnvisited, setOnlyUnvisited] = useState(false);
  const [sortBy, setSortBy] = useState<"default" | "distance" | "name">("default");
  const [viewMode, setViewMode] = useState<"list" | "map">("list");

  useEffect(() => {
    apiFetch<PandalSummary[]>("/api/v1/pandals")
      .then(setPandals)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const res = pandals.filter((p) => {
      if (styleFilter !== "all" && p.puja_style !== styleFilter) return false;
      if (onlyNearStation) {
        if (p.estimated_distance_km !== null && p.estimated_distance_km > 2.5) return false;
        if (p.estimated_distance_km === null && !p.walking_available) return false;
      }
      if (onlyFavs && !favouritePandalIds.includes(p.id)) return false;
      if (onlyUnvisited && visitedPandalIds.includes(p.id)) return false;
      if (query.trim()) {
        const ql = query.toLowerCase();
        const hay = [
          p.name_bn,
          p.name_en,
          p.committee_name_bn,
          p.committee_name_en,
          p.locality_bn,
          p.locality_en,
          p.theme_2026_bn || "",
          p.theme_2026_en || "",
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(ql)) return false;
      }
      return true;
    });

    if (sortBy === "distance") {
      return [...res].sort((a, b) => (a.estimated_distance_km ?? 99) - (b.estimated_distance_km ?? 99));
    }
    if (sortBy === "name") {
      return [...res].sort((a, b) =>
        (lang === "en" ? a.name_en : a.name_bn).localeCompare(lang === "en" ? b.name_en : b.name_bn)
      );
    }
    return res;
  }, [pandals, styleFilter, onlyNearStation, onlyFavs, onlyUnvisited, favouritePandalIds, visitedPandalIds, query, sortBy, lang]);

  const visitedCount = visitedPandalIds.length;
  const totalCount = pandals.length || 30;
  const pct = Math.min(100, Math.round((visitedCount / totalCount) * 100));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="hero-velvet rounded-[30px] p-6 sm:p-10 text-[#FFF7E8] border border-[#D7A441]/60 shadow-2xl relative overflow-hidden">
        <AlponaMandalaWatermark className="w-64 h-64 absolute -top-12 -right-10 pointer-events-none opacity-75 animate-mandala-slow" />
        <div className="relative space-y-3 max-w-3xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-[#D7A441]/55 text-[11px] font-bold uppercase tracking-widest text-[#E9C878]">
            <Sparkles className="w-3.5 h-3.5" />
            {t("শারদীয়া ২০২৬ • ৩০টি ঠিকানা", "Sharadiya 2026 • 30 Curated Pandals")}
          </span>
          <h1 className="font-editorial text-3xl sm:text-5xl font-bold leading-tight">
            {t("বর্ধমানের সেরা ৩০ দুর্গাপুজো", "Top 30 Durga Pujas of Bardhaman")}
          </h1>
          <p className="text-base text-[#FFF1D9]/88">
            {t("এক শহরের ত্রিশটি ঠিকানা, ত্রিশ রকমের আনন্দ।", "Thirty addresses in one town, thirty unique celebrations.")}
          </p>
        </div>
      </div>

      {/* Methodology Transparency Note */}
      <div className="rounded-2xl bg-[#FFF1D9] border border-[#D7A441]/60 p-4 flex items-start gap-3 text-xs sm:text-sm text-[#30201C]/85">
        <Info className="w-5 h-5 text-[#781525] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          {t(
            "নির্বাচন পদ্ধতি ও স্বচ্ছতা: এই তালিকা কোনো সরকারি র‍্যাঙ্কিং নয়। স্থানীয় পরিচিতি, ২০২৬ সালের পুজো পরিক্রমা রুট-কভারেজ, ঐতিহাসিক গুরুত্ব এবং যাচাইযোগ্য অবস্থানের ভিত্তিতে বর্ধমান শহরের ৩০টি পুজো সংকলিত হয়েছে। যে মণ্ডপগুলির ২০২৬ থিম বা ছবি এখনো যাচাইকৃত নয়, সেগুলি স্পষ্টভাবে চিহ্নিত করা আছে।",
            "Selection Methodology: This is not an official ranking. These 30 Bardhaman-town pujas are curated based on local cultural significance, 2026 route coverage, heritage value, and verified locality coordinates. Unverified 2026 themes or photographs are explicitly labelled."
          )}
        </p>
      </div>

      {/* Filter Bar */}
      <div className="alpana-card rounded-2xl p-4 space-y-4">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#781525] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("প্যান্ডেল, এলাকা বা ২০২৬ থিম দিয়ে খুঁজুন...", "Filter by pandal, locality, or 2026 theme...")}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#D7A441]/50 text-sm focus:outline-none focus:border-[#781525]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Filter className="w-4 h-4 text-[#781525] mr-1 hidden sm:block" />
            {[
              { id: "all", bn: "সব প্যান্ডেল", en: "All" },
              { id: "theme", bn: "থিম পুজো", en: "Theme" },
              { id: "heritage", bn: "ঐতিহ্যবাহী", en: "Heritage" },
              { id: "traditional", bn: "সাবেকি", en: "Traditional" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStyleFilter(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  styleFilter === tab.id
                    ? "bg-[#781525] text-[#FFF7E8]"
                    : "bg-white border border-[#D7A441]/50 text-[#30201C] hover:bg-[#FFF1D9]"
                }`}
              >
                {t(tab.bn, tab.en)}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setOnlyNearStation((v) => !v)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                onlyNearStation
                  ? "bg-[#C8102E] text-white border-[#C8102E]"
                  : "bg-white border-[#D7A441]/50 text-[#30201C]"
              }`}
            >
              {t("স্টেশনের কাছাকাছি", "Near Station")}
            </button>

            <button
              type="button"
              onClick={() => setOnlyFavs((v) => !v)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                onlyFavs
                  ? "bg-[#C8102E] text-white border-[#C8102E]"
                  : "bg-white border-[#D7A441]/50 text-[#30201C]"
              }`}
            >
              {t("পছন্দের প্যান্ডেল", "Favourites")} ({favouritePandalIds.length})
            </button>

            <button
              type="button"
              onClick={() => setOnlyUnvisited((v) => !v)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                onlyUnvisited
                  ? "bg-[#0F766E] text-white border-[#0F766E]"
                  : "bg-white border-[#D7A441]/50 text-[#30201C]"
              }`}
            >
              {t("এখনো দেখা হয়নি", "Not Visited Yet")}
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "default" | "distance" | "name")}
              aria-label={t("ক্রম সাজান", "Sort pandals")}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-white border border-[#D7A441]/50 text-[#781525]"
            >
              <option value="default">{t("ডিফল্ট ক্রম", "Default Order")}</option>
              <option value="distance">{t("স্টেশন থেকে দূরত্ব", "Distance from Station")}</option>
              <option value="name">{t("নাম অনুযায়ী", "Name (A–Z)")}</option>
            </select>

            <div className="inline-flex rounded-xl overflow-hidden border border-[#D7A441]/50 bg-white">
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`px-3 py-2 text-xs font-semibold inline-flex items-center gap-1 ${
                  viewMode === "list" ? "bg-[#781525] text-[#FFF7E8]" : "text-[#781525]"
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>{t("তালিকা", "List")}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("map")}
                className={`px-3 py-2 text-xs font-semibold inline-flex items-center gap-1 ${
                  viewMode === "map" ? "bg-[#781525] text-[#FFF7E8]" : "text-[#781525]"
                }`}
              >
                <Map className="w-3.5 h-3.5" />
                <span>{t("মানচিত্র", "Map")}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Live Parikrama Progress Tracker */}
        <div className="pt-2 border-t border-[#D7A441]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#781525]">
            <CheckCircle2 className="w-4 h-4 text-[#0F766E]" />
            <span>
              {t(
                `আপনার পরিক্রমা অগ্রগতি: ${visitedCount} / ${totalCount} প্যান্ডেল দেখা হয়েছে (${pct}%)`,
                `Parikrama Progress: ${visitedCount} / ${totalCount} Pandals Visited (${pct}%)`
              )}
            </span>
          </div>
          <div className="flex-1 max-w-sm h-2.5 rounded-full bg-[#F6E4C1] overflow-hidden border border-[#D7A441]/45">
            <div
              className="h-full bg-gradient-to-r from-[#0F766E] to-[#C8102E] transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-96 rounded-3xl bg-[#FFF1D9] animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 alpana-card rounded-3xl">
          <p className="text-base font-semibold text-[#781525]">
            {t("কোনো প্যান্ডেল পাওয়া যায়নি।", "No pandals match your filters.")}
          </p>
        </div>
      ) : viewMode === "map" ? (
        <div className="alpana-card rounded-3xl p-4 sm:p-6 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-[#781525]">
              {t(`${filtered.length}টি নির্বাচিত প্যান্ডেলের অবস্থান`, `Showing ${filtered.length} filtered pandals on map`)}
            </p>
            <Link href="/map" className="text-xs font-bold text-[#C8102E] hover:underline">
              {t("পূর্ণ-স্ক্রিন রুট ও GPS ম্যাপ খুলুন →", "Open Full GPS Map →")}
            </Link>
          </div>
          <InteractiveMap pandals={filtered} heightClass="h-[520px]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((p, idx) => (
            <PandalCard key={p.slug} pandal={p} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}
