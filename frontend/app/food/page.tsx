"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Heart, MapPin, Navigation, Plus, Check, ExternalLink, Clock, Utensils } from "lucide-react";
import { apiFetch, resolveMediaUrl } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import type { Restaurant } from "@/types";

interface FoodCat {
  id: number;
  slug: string;
  name_bn: string;
  name_en: string;
}

export default function FoodPage() {
  const {
    t,
    favouriteRestaurantIds,
    toggleFavourite,
    routeFoodSlugs,
    addFoodToRoute,
    removeFoodFromRoute,
  } = useAppState();

  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [categories, setCategories] = useState<FoodCat[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchFood, setSearchFood] = useState<string>("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    if (q) setSearchFood(q);
    apiFetch<Restaurant[]>("/api/v1/restaurants").then(setRestaurants).catch(() => {});
    apiFetch<FoodCat[]>("/api/v1/food-categories").then(setCategories).catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    return restaurants.filter((r) => {
      if (activeCategory !== "all" && r.category_slug !== activeCategory) return false;
      if (searchFood.trim()) {
        const ql = searchFood.trim().toLowerCase();
        const hay = `${r.slug} ${r.name_bn} ${r.name_en} ${r.cuisine_bn} ${r.cuisine_en} ${r.locality_bn} ${r.locality_en}`.toLowerCase();
        if (!hay.includes(ql)) return false;
      }
      return true;
    });
  }, [restaurants, activeCategory, searchFood]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-[#C8102E]">
            {t("এক কামড়ে বর্ধমান • ভোজন ও মিষ্টি ঐতিহ্য", "One Bite of Bardhaman • Culinary Guide")}
          </span>
          <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[#781525]">
            {t("পুজোর পথে, বর্ধমানের স্বাদ!", "Eat & Refresh Along the Parikrama!")}
          </h1>
          <p className="text-base text-[#30201C]/85">
            {t("ঠাকুর দেখা হবে, সঙ্গে সীতাভোগ-মিহিদানা, বিরিয়ানি ও ক্যাফেও।", "Pandal hopping paired with Bardhaman's best sweets, biryani, and cafes.")}
          </p>
        </div>

        {routeFoodSlugs.length > 0 && (
          <Link
            href="/routes"
            className="px-4 py-2.5 rounded-xl bg-[#C8102E] text-white text-xs font-bold shrink-0"
          >
            {t(`রুটে ${routeFoodSlugs.length}টি খাবার যুক্ত আছে →`, `${routeFoodSlugs.length} Food Stops in Route →`)}
          </Link>
        )}
      </div>

      {/* বর্ধমানের স্বাদ Featured Section */}
      <section className="rounded-3xl burgundy-modal-surface text-[#FFF7E8] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-[#E9C878]">
            {t("বর্ধমানের স্বাদ • ১৯০৪ খ্রিষ্টাব্দের ঐতিহ্য", "Taste of Bardhaman • GI Heritage")}
          </span>
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold">
            {t("বর্ধমানের সীতাভোগ ও মিহিদানা", "Bardhaman's GI-Tagged Sitabhog & Mihidana")}
          </h2>
          <p className="text-sm text-[#FFF1D9]/90 leading-relaxed">
            {t(
              "১৯০৪ সালে বড়লাট লর্ড কার্জনের বর্ধমান সফরের সময় মহারাজা বিজয়চাঁদ মহতাবের অনুরোধে মিষ্টান্নশিল্পী ভৈরবচন্দ্র নাগ সৃষ্টি করেন দুধসাদা সীতাভোগ ও সোনালি মিহিদানা। ২০১৭ সালে এই দুই মিষ্টি ভারতের জি.আই. (GI) স্বীকৃতি লাভ করে।",
              "Created in 1904 by master confectioner Bhairab Chandra Nag on Maharaja Bijay Chand Mahtab's request to honour Lord Curzon's visit, snow-white Sitabhog and fine golden Mihidana earned Geographical Indication (GI) status in 2017."
            )}
          </p>
        </div>
        <div className="lg:col-span-5 grid grid-cols-2 gap-3">
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/5/50/Sitabhog%2C_a_popular_Bengali_sweet.jpg"
            alt={t("বর্ধমানের সীতাভোগ", "Sitabhog")}
            className="w-full h-40 object-cover rounded-2xl border border-[#D7A441]"
          />
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/0/0f/Mihidana_-_Saktigarh_2014-06-29_5578.JPG"
            alt={t("বর্ধমানের মিহিদানা", "Mihidana")}
            className="w-full h-40 object-cover rounded-2xl border border-[#D7A441]"
          />
        </div>
      </section>

      {/* Search + Category Filter */}
      <div className="space-y-4">
        <div className="relative max-w-md">
          <input
            type="text"
            value={searchFood}
            onChange={(e) => setSearchFood(e.target.value)}
            placeholder={t("মিষ্টি, বিরিয়ানি, ক্যাফে বা এলাকা দিয়ে খুঁজুন...", "Search sweets, biryani, cafe or locality...")}
            className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm focus:outline-none focus:border-[#781525]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveCategory("all")}
          className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
            activeCategory === "all"
              ? "bg-[#781525] text-[#FFF7E8]"
              : "bg-[#FFF1D9] text-[#781525] border border-[#D7A441]/50"
          }`}
        >
          {t("সব খাবার", "All Categories")}
        </button>
        {categories.map((cat) => (
          <button
            key={cat.slug}
            type="button"
            onClick={() => setActiveCategory(cat.slug)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
              activeCategory === cat.slug
                ? "bg-[#781525] text-[#FFF7E8]"
                : "bg-[#FFF1D9] text-[#781525] border border-[#D7A441]/50"
            }`}
          >
            {t(cat.name_bn, cat.name_en)}
          </button>
        ))}
        </div>
      </div>

      {/* Restaurant Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((r) => {
          const isFav = favouriteRestaurantIds.includes(r.id);
          const inRoute = routeFoodSlugs.includes(r.slug);
          return (
            <article key={r.slug} className="alpana-card rounded-3xl overflow-hidden flex flex-col justify-between">
              <div>
                <div className="relative h-44 bg-[#420A15] flex items-center justify-center overflow-hidden">
                  {r.image_url ? (
                    <img src={resolveMediaUrl(r.image_url) || ""} alt={t(r.name_bn, r.name_en)} className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center px-4">
                      <Utensils className="w-10 h-10 text-[#E9C878] mx-auto mb-2" />
                      <span className="text-xs text-[#E9C878]/85">{t("ছবি এখনও যাচাই করা হয়নি।", "Photo not yet verified.")}</span>
                    </div>
                  )}
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-bold bg-[#FFF7E8]/92 text-[#781525]">
                    {t(r.category_bn, r.category_en)}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleFavourite("restaurant", r.id)}
                    aria-label="Favourite restaurant"
                    className={`absolute top-3 right-3 p-2 rounded-full border ${
                      isFav ? "bg-[#C8102E] text-white border-white" : "bg-[#420A15]/60 text-white border-[#D7A441]/60"
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFav ? "fill-white" : ""}`} />
                  </button>
                </div>

                <div className="p-5 space-y-2.5">
                  <h3 className="font-editorial text-xl font-bold text-[#781525]">{t(r.name_bn, r.name_en)}</h3>
                  <p className="text-xs font-semibold text-[#C8102E]">{t(r.cuisine_bn, r.cuisine_en)}</p>
                  {r.description_bn && (
                    <p className="text-sm text-[#30201C]/85 leading-relaxed">{t(r.description_bn, r.description_en)}</p>
                  )}
                  <p className="text-xs text-[#30201C]/75 flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#781525] shrink-0 mt-0.5" />
                    <span>{t(r.address_bn, r.address_en)}</span>
                  </p>
                  <div className="text-[11px] text-[#30201C]/70 space-y-1 pt-1">
                    {r.opening_hours_bn && (
                      <p className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#D7A441]" />
                        <span>{t(r.opening_hours_bn, r.opening_hours_en)}</span>
                      </p>
                    )}
                    <p>
                      {r.price_range
                        ? r.price_range
                        : t(r.price_note_bn || "মূল্য যাচাইকৃত নয়", r.price_note_en || "Price not verified online")}
                      {r.station_distance_km !== null &&
                        ` • ${t(`স্টেশন থেকে ${r.station_distance_km} কিমি`, `${r.station_distance_km} km from Station`)}`}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 pt-0 flex gap-2">
                <button
                  type="button"
                  onClick={() => (inRoute ? removeFoodFromRoute(r.slug) : addFoodToRoute(r.slug))}
                  className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
                    inRoute
                      ? "bg-[#420A15] text-[#E9C878]"
                      : "bg-[#C8102E] hover:bg-[#781525] text-white"
                  }`}
                >
                  {inRoute ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  <span>{inRoute ? t("রুটে যুক্ত আছে", "Added to Route") : t("রুটে যোগ করুন", "Add Food Stop")}</span>
                </button>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${r.latitude},${r.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2.5 rounded-xl border border-[#781525]/40 text-[#781525] text-xs font-semibold inline-flex items-center gap-1 hover:bg-[#FFF1D9]"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
