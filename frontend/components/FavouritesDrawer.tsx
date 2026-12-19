"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { X, Heart, Trash2, Route, CheckCircle2, Printer, Utensils } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import type { PandalSummary, Restaurant } from "@/types";

export function FavouritesDrawer() {
  const {
    isFavDrawerOpen,
    setFavDrawerOpen,
    favouritePandalIds,
    favouriteRestaurantIds,
    visitedPandalIds,
    toggleFavourite,
    toggleVisitedPandal,
    t,
  } = useAppState();
  const [pandals, setPandals] = useState<PandalSummary[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [tab, setTab] = useState<"favs" | "visited" | "food">("favs");

  useEffect(() => {
    if (!isFavDrawerOpen) return;
    apiFetch<PandalSummary[]>("/api/v1/pandals").then(setPandals).catch(() => {});
    apiFetch<Restaurant[]>("/api/v1/restaurants").then(setRestaurants).catch(() => {});
  }, [isFavDrawerOpen]);

  if (!isFavDrawerOpen) return null;

  const favPandals = pandals.filter((p) => favouritePandalIds.includes(p.id));
  const visitedPandals = pandals.filter((p) => visitedPandalIds.includes(p.id));
  const favRestaurants = restaurants.filter((r) => favouriteRestaurantIds.includes(r.id));
  const totalPandals = pandals.length || 30;
  const pct = Math.min(100, Math.round((visitedPandalIds.length / totalPandals) * 100));

  return (
    <div className="fixed inset-0 z-50 bg-[#220309]/65 backdrop-blur-sm flex justify-end no-print">
      <div className="w-full max-w-md bg-[#FFF7E8] h-full border-l-2 border-[#C9983A] shadow-2xl flex flex-col">
        <div className="p-5 bg-[#220309] text-[#FFF7E8] space-y-4 border-b border-[#C9983A]/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-[#B81D24] fill-[#B81D24]" />
              <h3 className="font-editorial text-lg font-bold text-[#E9C878]">
                {t("তোমার বর্ধমান পরিক্রমা", "My Bardhaman Parikrama")}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setFavDrawerOpen(false)}
              className="p-1.5 rounded-full hover:bg-white/10 text-[#E9C878]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Progress Visualization */}
          <div className="rounded-2xl bg-black/30 border border-[#C9983A]/40 p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#E9C878]">
                {t(
                  `তোমার পরিক্রমা: ${visitedPandalIds.length} / ${totalPandals} সম্পূর্ণ`,
                  `Parikrama Progress: ${visitedPandalIds.length} / ${totalPandals} Discovered`
                )}
              </span>
              <span className="text-[#FFF1D9]/80 font-semibold">{pct}%</span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#C9983A] to-[#B81D24] transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          {/* Dashboard Tabs */}
          <div className="grid grid-cols-3 gap-1.5 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setTab("favs")}
              className={`py-1.5 rounded-xl transition-colors ${
                tab === "favs" ? "bg-[#C9983A] text-[#220309]" : "bg-white/10 text-[#FFF7E8]"
              }`}
            >
              {t(`পছন্দ (${favPandals.length})`, `Saved (${favPandals.length})`)}
            </button>
            <button
              type="button"
              onClick={() => setTab("visited")}
              className={`py-1.5 rounded-xl transition-colors ${
                tab === "visited" ? "bg-[#C9983A] text-[#220309]" : "bg-white/10 text-[#FFF7E8]"
              }`}
            >
              {t(`দেখা হয়েছে (${visitedPandalIds.length})`, `Visited (${visitedPandalIds.length})`)}
            </button>
            <button
              type="button"
              onClick={() => setTab("food")}
              className={`py-1.5 rounded-xl transition-colors ${
                tab === "food" ? "bg-[#C9983A] text-[#220309]" : "bg-white/10 text-[#FFF7E8]"
              }`}
            >
              {t(`খাবার (${favRestaurants.length})`, `Food (${favRestaurants.length})`)}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {tab === "favs" &&
            (favPandals.length === 0 ? (
              <p className="text-sm text-[#2B1B17]/70 bg-[#FFF1D9]/65 p-4 rounded-xl">
                {t(
                  "এখনও কোনো প্যান্ডেল পছন্দ করা হয়নি। প্যান্ডেল কার্ডে হার্ট আইকনে ক্লিক করে সংরক্ষণ করুন।",
                  "No pandals saved yet. Tap the heart icon on any pandal card to save it."
                )}
              </p>
            ) : (
              favPandals.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#C9983A]/40"
                >
                  <Link
                    href={`/pandals/${p.slug}`}
                    onClick={() => setFavDrawerOpen(false)}
                    className="flex-1 min-w-0 pr-2"
                  >
                    <p className="font-semibold text-sm text-[#781525] truncate">{t(p.name_bn, p.name_en)}</p>
                    <p className="text-xs text-[#2B1B17]/70 truncate">{t(p.locality_bn, p.locality_en)}</p>
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleFavourite("pandal", p.id)}
                    className="p-1.5 text-[#B81D24] hover:bg-[#FFF1D9] rounded-lg"
                    title={t("সরান", "Remove")}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            ))}

          {tab === "visited" &&
            (visitedPandals.length === 0 ? (
              <p className="text-sm text-[#2B1B17]/70 bg-[#FFF1D9]/65 p-4 rounded-xl">
                {t(
                  "এখনও কোনো প্যান্ডেল দেখা হিসেবে চিহ্নিত হয়নি। প্যান্ডেল কার্ড বা বিস্তারিত পেজ থেকে চিহ্ন দিন।",
                  "No pandals marked visited yet. Toggle the Visited badge on any pandal."
                )}
              </p>
            ) : (
              visitedPandals.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#0F766E]/35"
                >
                  <Link
                    href={`/pandals/${p.slug}`}
                    onClick={() => setFavDrawerOpen(false)}
                    className="flex-1 min-w-0 pr-2"
                  >
                    <p className="font-semibold text-sm text-[#0F766E] truncate flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span className="truncate">{t(p.name_bn, p.name_en)}</span>
                    </p>
                    <p className="text-xs text-[#2B1B17]/70 truncate">{t(p.locality_bn, p.locality_en)}</p>
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleVisitedPandal(p.id)}
                    className="p-1.5 text-[#B81D24] hover:bg-[#FFF1D9] rounded-lg"
                    title={t("সরান", "Unmark")}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            ))}

          {tab === "food" &&
            (favRestaurants.length === 0 ? (
              <p className="text-sm text-[#2B1B17]/70 bg-[#FFF1D9]/65 p-4 rounded-xl">
                {t("কোনো রেস্তোরাঁ বা মিষ্টির দোকান সংরক্ষিত নেই।", "No restaurants or sweet shops saved yet.")}
              </p>
            ) : (
              favRestaurants.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#C9983A]/40"
                >
                  <Link
                    href={`/food?q=${r.slug}`}
                    onClick={() => setFavDrawerOpen(false)}
                    className="flex-1 min-w-0 pr-2"
                  >
                    <p className="font-semibold text-sm text-[#781525] truncate flex items-center gap-1.5">
                      <Utensils className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{t(r.name_bn, r.name_en)}</span>
                    </p>
                    <p className="text-xs text-[#2B1B17]/70 truncate">{t(r.locality_bn, r.locality_en)}</p>
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleFavourite("restaurant", r.id)}
                    className="p-1.5 text-[#B81D24] hover:bg-[#FFF1D9] rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            ))}
        </div>

        <div className="p-4 border-t border-[#C9983A]/40 bg-[#FFF1D9] space-y-2">
          <Link
            href="/routes?preset=favourites"
            onClick={() => setFavDrawerOpen(false)}
            className="w-full py-3 rounded-xl bg-[#B81D24] hover:bg-[#781525] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <Route className="w-4 h-4" />
            <span>{t("পছন্দের প্যান্ডেল দিয়ে রুট তৈরি করুন", "Build Route from Favourites")}</span>
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="w-full py-2 rounded-xl border border-[#781525]/35 text-[#781525] font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-white/60 transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{t("পরিক্রমা তালিকা প্রিন্ট / সেভ করুন", "Print / Save Itinerary")}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
