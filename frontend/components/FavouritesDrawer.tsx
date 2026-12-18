"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { X, Heart, Trash2, Route } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import type { PandalSummary, Restaurant } from "@/types";

export function FavouritesDrawer() {
  const {
    isFavDrawerOpen,
    setFavDrawerOpen,
    favouritePandalIds,
    favouriteRestaurantIds,
    toggleFavourite,
    t,
  } = useAppState();
  const [pandals, setPandals] = useState<PandalSummary[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);

  useEffect(() => {
    if (!isFavDrawerOpen) return;
    apiFetch<PandalSummary[]>("/api/v1/pandals").then(setPandals).catch(() => {});
    apiFetch<Restaurant[]>("/api/v1/restaurants").then(setRestaurants).catch(() => {});
  }, [isFavDrawerOpen]);

  if (!isFavDrawerOpen) return null;

  const favPandals = pandals.filter((p) => favouritePandalIds.includes(p.id));
  const favRestaurants = restaurants.filter((r) => favouriteRestaurantIds.includes(r.id));

  return (
    <div className="fixed inset-0 z-50 bg-[#30201C]/60 backdrop-blur-sm flex justify-end">
      <div className="w-full max-w-md bg-[#FFF7E8] h-full border-l-2 border-[#D7A441] shadow-2xl flex flex-col">
        <div className="p-5 bg-[#420A15] text-[#FFF7E8] flex items-center justify-between border-b border-[#D7A441]/50">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-[#C8102E] fill-[#C8102E]" />
            <h3 className="font-editorial text-lg font-bold text-[#E9C878]">
              {t("আমার পছন্দের তালিকা", "My Saved Favourites")}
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

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#781525] mb-3">
              {t(`নির্বাচিত প্যান্ডেল (${favPandals.length})`, `Saved Pandals (${favPandals.length})`)}
            </h4>
            {favPandals.length === 0 ? (
              <p className="text-sm text-[#30201C]/65 bg-[#FFF1D9]/60 p-4 rounded-xl">
                {t(
                  "এখনও কোনো প্যান্ডেল পছন্দ করা হয়নি। প্যান্ডেল কার্ডে হার্ট আইকনে ক্লিক করে সংরক্ষণ করুন।",
                  "No pandals saved yet. Tap the heart icon on any pandal card to save it."
                )}
              </p>
            ) : (
              <div className="space-y-2">
                {favPandals.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#D7A441]/40"
                  >
                    <Link
                      href={`/pandals/${p.slug}`}
                      onClick={() => setFavDrawerOpen(false)}
                      className="flex-1 min-w-0 pr-2"
                    >
                      <p className="font-semibold text-sm text-[#781525] truncate">{t(p.name_bn, p.name_en)}</p>
                      <p className="text-xs text-[#30201C]/70 truncate">{t(p.locality_bn, p.locality_en)}</p>
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleFavourite("pandal", p.id)}
                      className="p-1.5 text-[#C8102E] hover:bg-[#FFF1D9] rounded-lg"
                      title={t("সরান", "Remove")}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#781525] mb-3">
              {t(`পছন্দের খাবার ও মিষ্টি (${favRestaurants.length})`, `Saved Food Spots (${favRestaurants.length})`)}
            </h4>
            {favRestaurants.length === 0 ? (
              <p className="text-sm text-[#30201C]/65 bg-[#FFF1D9]/60 p-4 rounded-xl">
                {t("কোনো রেস্তোরাঁ বা মিষ্টির দোকান সংরক্ষিত নেই।", "No restaurants or sweet shops saved yet.")}
              </p>
            ) : (
              <div className="space-y-2">
                {favRestaurants.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#D7A441]/40"
                  >
                    <div className="flex-1 min-w-0 pr-2">
                      <p className="font-semibold text-sm text-[#781525] truncate">{t(r.name_bn, r.name_en)}</p>
                      <p className="text-xs text-[#30201C]/70 truncate">{t(r.locality_bn, r.locality_en)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFavourite("restaurant", r.id)}
                      className="p-1.5 text-[#C8102E] hover:bg-[#FFF1D9] rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-[#D7A441]/40 bg-[#FFF1D9]">
          <Link
            href="/routes?preset=favourites"
            onClick={() => setFavDrawerOpen(false)}
            className="w-full py-3 rounded-xl bg-[#C8102E] hover:bg-[#781525] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <Route className="w-4 h-4" />
            <span>{t("পছন্দের প্যান্ডেল দিয়ে রুট তৈরি করুন", "Build Route from Favourites")}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
