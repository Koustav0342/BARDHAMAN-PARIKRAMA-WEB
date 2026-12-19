"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  MapPin,
  Route,
  Train,
  Utensils,
  Camera,
  ArrowRight,
  Calendar,
  Compass,
  Sparkles,
  Landmark,
  Volume2,
  Search,
  ShieldAlert,
  Building2,
  Megaphone,
  GraduationCap,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import { AlpanaDivider, AlponaMandalaWatermark, CornerAlpona, KashphoolAccent, MaaDurgaEmblem, SectionOrnament } from "@/components/Motifs";
import { PandalCard } from "@/components/PandalCard";
import { RouteDetailModal } from "@/components/RouteModal";
import { QuoteCarousel } from "@/components/QuoteCarousel";
import { InteractiveMap } from "@/components/InteractiveMap";
import { BengaliCalendar } from "@/components/BengaliCalendar";
import { FestivalCountdown } from "@/components/FestivalCountdown";
import type { CuratedRoute, PandalSummary, PujaDay, TouristPlace } from "@/types";

interface StatsResponse {
  pandals_count: number;
  routes_count: number;
  restaurants_count: number;
  gallery_count: number;
  schedule_days_count: number;
  tourist_places_count?: number;
}

export default function HomePage() {
  const { t, visitedPandalIds, favouritePandalIds, setFavDrawerOpen, setCompanionOpen, setSearchOpen } = useAppState();
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [pandals, setPandals] = useState<PandalSummary[]>([]);
  const [circuits, setCircuits] = useState<CuratedRoute[]>([]);
  const [scheduleDays, setScheduleDays] = useState<PujaDay[]>([]);
  const [touristPlaces, setTouristPlaces] = useState<TouristPlace[]>([]);
  const [selectedModalRoute, setSelectedModalRoute] = useState<CuratedRoute | null>(null);

  useEffect(() => {
    apiFetch<StatsResponse>("/api/v1/stats").then(setStats).catch(() => {});
    apiFetch<PandalSummary[]>("/api/v1/pandals").then(setPandals).catch(() => {});
    apiFetch<CuratedRoute[]>("/api/v1/routes").then(setCircuits).catch(() => {});
    apiFetch<TouristPlace[]>("/api/v1/tourist-places").then(setTouristPlaces).catch(() => {});
    apiFetch<{ days: PujaDay[] }>("/api/v1/schedule")
      .then((res) => setScheduleDays(res.days || []))
      .catch(() => {});
  }, []);

  const featuredPandals = pandals.slice(0, 6);
  const fullCircuit = circuits.find((c) => c.slug === "complete-bardhaman-parikrama");

  return (
    <div className="space-y-20 pb-14">
      {/* C. CINEMATIC HERO SECTION */}
      <section className="relative min-h-[82vh] flex items-center overflow-hidden hero-velvet text-[#FFF7E8] border-b border-[#C9983A]/60">
        {/* Authentic Curzon Gate / Bardhaman festival backdrop */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35 scale-[1.03]"
          style={{
            backgroundImage: "url('/images/places/curzon-gate-bijoy-toran.jpg')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#140105]/96 via-[#2E040D]/84 to-[#140105]/86" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#140105] via-transparent to-black/30" />

        {/* Subtle Kashphool accents */}
        <KashphoolAccent className="hidden md:block absolute bottom-0 left-4 w-24 h-28 opacity-35 pointer-events-none" />
        <KashphoolAccent className="hidden md:block absolute bottom-0 right-4 w-24 h-28 opacity-35 scale-x-[-1] pointer-events-none" />

        <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-20 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-[#EED492]/45 text-xs font-semibold text-[#EED492] shadow-lg tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-[#D9B05B]" />
              <span>
                {t(
                  "বর্ধমান ওয়ান • শহরের অলিগলি, আলোর মেলা, ঢাকের তালে মায়ের আগমনী",
                  "BARDHAMAN ONE • Luxury Cultural & Festival Atlas • 2026"
                )}
              </span>
            </div>

            <h1 className="font-editorial text-4xl sm:text-6xl lg:text-[4.15rem] font-bold leading-[1.15] text-[#FFF7E8] tracking-tight">
              {t("এই শরতে, আবিষ্কার করুন", "The Soul of Bengal,")}
              <span className="block gold-shimmer-text mt-1.5 pb-1">
                {t("বর্ধমানের উৎসব ও ঐতিহ্য।", "Bardhaman Discovered.")}
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#FFF1D9]/90 leading-relaxed max-w-2xl">
              {t(
                "৩০টি নির্বাচিত দুর্গাপুজো, ঐতিহাসিক কার্জন গেট ও রাজবাড়ি, স্মার্ট রুট, সীতাভোগ-মিহিদানা, সারা বছরের মেলা এবং নাগরিক সহায়তা — সবকিছু এক প্ল্যাটফর্মে।",
                "From 30 curated Durga Pujas and timeless Curzon Gate heritage to smart road routes, Sitabhog culinary hubs, year-round melas, business directory, and citizen safety."
              )}
            </p>

            {/* Unified Signature Search Bar */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="w-full max-w-xl flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#FFF7E8]/95 hover:bg-white text-[#2B1B17] border-2 border-[#C9983A] shadow-xl text-left transition-all"
            >
              <span className="flex items-center gap-2.5 text-xs sm:text-sm text-[#30201C]/75 truncate">
                <Search className="w-4 h-4 text-[#C8102E] shrink-0" />
                <span className="truncate">
                  {t(
                    "খুঁজুন: প্যান্ডেল, দর্শনীয় স্থান, সীতাভোগ, উৎসব বা জরুরি হেল্পলাইন...",
                    "Search pandals, Curzon Gate, Sitabhog, melas, businesses, or helplines..."
                  )}
                </span>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#781525] text-[#FFF7E8] text-[11px] font-bold shrink-0">
                {t("খুঁজুন", "Search")}
              </span>
            </button>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/routes"
                className="px-6 py-3.5 rounded-2xl bg-[#B81D24] hover:bg-[#d12029] text-white font-bold text-sm sm:text-base shadow-xl inline-flex items-center gap-2 transition-all hover:scale-[1.02]"
              >
                <Compass className="w-4 h-4" />
                <span>{t("পরিক্রমা শুরু করুন", "Start Parikrama")}</span>
              </Link>
              <Link
                href="/pandals"
                className="px-6 py-3.5 rounded-2xl bg-[#FFF7E8]/10 hover:bg-[#FFF7E8]/20 text-[#E9C878] border border-[#C9983A] font-semibold text-sm sm:text-base inline-flex items-center gap-2 transition-colors"
              >
                <span>{t("৩০টি প্যান্ডেল আবিষ্কার করুন", "Discover 30 Pandals")}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => setCompanionOpen(true)}
                className="px-5 py-3.5 rounded-2xl bg-[#C9983A]/20 hover:bg-[#C9983A]/35 text-[#FFF7E8] border border-[#E9C878]/60 font-semibold text-sm inline-flex items-center gap-2 transition-colors"
              >
                <Sparkles className="w-4 h-4 text-[#E9C878]" />
                <span>{t("আমার পুজো সঙ্গী", "Puja Companion")}</span>
              </button>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event("bdp:start-dhak"))}
                className="px-4 py-3.5 rounded-2xl bg-black/25 hover:bg-black/40 text-[#E9C878] border border-[#C9983A]/45 font-semibold text-sm inline-flex items-center gap-2 transition-colors"
              >
                <Volume2 className="w-4 h-4" />
                <span className="hidden sm:inline">{t("ঢাকের বাদ্য", "Dhak Sound")}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-[#E9C878]/90">
              <Link
                href="/map"
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-[#D7A441]/45 inline-flex items-center gap-1.5 transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-[#E9C878]" />
                <span>{t("আপনার GPS থেকে কাছের প্যান্ডেল ও শর্ট রুট", "GPS Nearby Pandals & Short Route")}</span>
              </Link>
              <a
                href="#bengali-calendar"
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-[#D7A441]/45 inline-flex items-center gap-1.5 transition-colors"
              >
                <Calendar className="w-3.5 h-3.5 text-[#E9C878]" />
                <span>{t("১৪৩৩ বাংলা পঞ্জিকা দেখুন", "1433 BS Bengali Calendar")}</span>
              </a>
              <Link
                href="/greeting-card"
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-[#D7A441]/45 inline-flex items-center gap-1.5 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#E9C878]" />
                <span>{t("শারদীয়া শুভেচ্ছা কার্ড বানান", "Create Puja E-Card")}</span>
              </Link>
              <Link
                href="/history"
                className="px-3 py-1.5 rounded-full bg-[#D7A441]/25 hover:bg-[#D7A441]/40 border border-[#E9C878]/60 inline-flex items-center gap-1.5 transition-colors font-semibold"
              >
                <Landmark className="w-3.5 h-3.5 text-[#E9C878]" />
                <span>{t("বর্ধমানের ২৫০০ বছরের A–Z ইতিহাস", "Bardhaman A–Z History")}</span>
              </Link>
            </div>
          </motion.div>

          {/* Editorial Right Museum Frame */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-span-5 relative"
          >
            <AlponaMandalaWatermark className="hidden sm:block w-[440px] h-[440px] absolute -top-16 -right-16 pointer-events-none animate-mandala-slow opacity-65" />
            <CornerAlpona className="hidden sm:block w-14 h-14 absolute -top-3 -left-3 z-20 pointer-events-none" />
            <CornerAlpona className="hidden sm:block w-14 h-14 absolute -bottom-3 -right-3 rotate-180 z-20 pointer-events-none" />
            <div className="rounded-[28px] museum-frame">
              <div className="rounded-[20px] overflow-hidden bg-[#180206] relative border border-[#FFF7E8]/20">
                <img
                  src="/images/gallery/durga-burdwan-oct-2011.jpg"
                  alt={t("বর্ধমানের ঐতিহ্যবাহী দুর্গা প্রতিমা", "Traditional Durga Idol in Bardhaman")}
                  className="w-full h-80 sm:h-96 object-cover object-top"
                />
                <div className="p-4 flex items-center justify-between gap-3 bg-[#1E0308]/95 backdrop-blur-md border-t border-[#C9983A]/40">
                  <div className="flex items-center gap-3">
                    <MaaDurgaEmblem className="w-9 h-9 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-[#EED492]">
                        {t("শারদীয়া ১৪৩৩ • ১৭–২১ অক্টোবর ২০২৬", "Sharadiya 1433 • 17–21 Oct 2026")}
                      </p>
                      <p className="text-[11px] text-[#FFF1D9]/75">
                        {t("বর্ধমান প্রতিমা আর্কাইভ • Wikimedia CC BY-SA", "Bardhaman Archive • Wikimedia CC BY-SA")}
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/schedule"
                    className="px-3 py-1 rounded-full bg-[#C9983A]/20 border border-[#C9983A]/50 text-[11px] font-bold text-[#EED492] hover:bg-[#C9983A] hover:text-[#1E0208] transition-colors shrink-0"
                  >
                    {t("সময়সূচি →", "Calendar →")}
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* D. UNIFIED GLASS TELEMETRY DOCK */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-12 relative z-20">
        <div className="glass-dark-dock rounded-[28px] grid grid-cols-2 md:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-[#C9983A]/25 overflow-hidden">
          {[
            {
              icon: MapPin,
              val: stats ? String(stats.pandals_count) : "30",
              label_bn: "নির্বাচিত প্যান্ডেল",
              label_en: "Curated Pandals",
              href: "/pandals",
            },
            {
              icon: Route,
              val: stats ? String(stats.routes_count) : "5",
              label_bn: "সাজানো পরিক্রমা",
              label_en: "Curated Circuits",
              href: "/routes",
            },
            {
              icon: Train,
              val: "BWN",
              label_bn: "বর্ধমান জংশন থেকে শুরু",
              label_en: "Origin: Burdwan Jn",
              href: "/travel-guide",
            },
            {
              icon: Utensils,
              val: stats ? String(stats.restaurants_count) : "24",
              label_bn: "স্থানীয় খাবার ও মিষ্টি",
              label_en: "Culinary Hubs",
              href: "/food",
            },
            {
              icon: Camera,
              val: stats ? String(stats.gallery_count) : "14",
              label_bn: "যাচাইকৃত গ্যালারি",
              label_en: "Verified Photos",
              href: "/gallery",
            },
          ].map((item) => (
            <Link
              key={item.label_en}
              href={item.href}
              className="p-5 sm:p-6 flex flex-col items-center text-center hover:bg-white/[0.06] transition-colors group"
            >
              <div className="flex items-center gap-2 mb-1">
                <item.icon className="w-4 h-4 text-[#D9B05B] group-hover:scale-110 transition-transform" />
                <span className="font-editorial text-2xl sm:text-3xl font-bold text-[#FFF7E8] group-hover:text-[#EED492] transition-colors">
                  {item.val}
                </span>
              </div>
              <span className="text-[11px] font-medium tracking-wide text-[#FFF1D9]/80">
                {t(item.label_bn, item.label_en)}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* D2. SHARADIYA 2026 LIVE COUNTDOWN & PROGRESS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <FestivalCountdown />
      </section>

      {/* E. MAGAZINE EDITORIAL INTRODUCTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="royal-plaque rounded-[34px] p-7 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative overflow-hidden">
          <div className="lg:col-span-7 space-y-5">
            <span className="editorial-eyebrow">
              {t("সম্পাদকীয় নিবেদন", "Editorial Monograph")}
            </span>
            <h2 className="font-editorial text-3xl sm:text-5xl font-bold text-[#781525] leading-tight">
              {t("আমাদের বর্ধমান, আমাদের দুর্গাপুজো", "Our Bardhaman, Our Durga Puja")}
            </h2>
            <p className="text-base sm:text-[17px] text-[#241714]/90 leading-relaxed pl-4 border-l-2 border-[#C9983A]">
              {t(
                "একদিকে রাজবাড়ির সাড়ে তিনশো বছরের পটেশ্বরী পুজো আর ১৭০২ খ্রিষ্টাব্দের সর্বমঙ্গলা মাতা বাড়ির রাজকীয় নবরাত্রি; অন্যদিকে খোসবাগান, বুড়ির বাগান, ইছলাবাদের সবুজ সংঘ, কিরণ সংঘ কিংবা আলমগঞ্জ বারোয়ারির অনন্য শিল্পকলা—বর্ধমানের দুর্গাপুজো একাই যেন একটি জীবন্ত সাংস্কৃতিক মহাকাব্য।",
                "From the ~350-year-old Pateshwari Pat-chitra worship at Bardhaman Rajbari and Maharaja Kirtichand's 1702 CE Sarbamangala Temple to monumental contemporary installations across Khosbagan, Ichlabad, and Alamganj, Bardhaman celebrates Sharadiya with a rare blend of royal heritage and neighbourhood warmth."
              )}
            </p>
            <p className="text-sm text-[#241714]/78 leading-relaxed">
              {t(
                "বর্ধমান জংশন স্টেশন থেকে নামার পর কোথায় যাবেন, কীভাবে টোটো বা হাঁটাপথে পরিক্রমা সাজাবেন, আর মাঝপথে কোথায় সীতাভোগ-মিহিদানা বা বিরিয়ানি খাবেন—সেই সমস্ত যাচাইকৃত তথ্যের বিশ্বস্ত ঠিকানা এই ডিজিটাল ম্যাপ ও রুট প্ল্যানার।",
                "Whether you are arriving by train at Burdwan Junction or exploring your own hometown, this platform brings verified coordinates, real road routing, honest theme statuses, and culinary landmarks together."
              )}
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/history"
                className="px-5 py-3 rounded-xl bg-[#B81D24] text-[#FFF7E8] text-sm font-semibold hover:bg-[#781525] shadow-md transition-colors"
              >
                {t("বর্ধমানের ২৫০০ বছরের A–Z ইতিহাস পড়ুন →", "Read Bardhaman A–Z History →")}
              </Link>
              <Link
                href="/stories"
                className="px-5 py-3 rounded-xl bg-[#781525] text-[#FFF7E8] text-sm font-semibold hover:bg-[#1E0208] transition-colors"
              >
                {t("বর্ধমানের পুজোর গল্প পড়ুন →", "Read Puja Stories →")}
              </Link>
              <Link
                href="/travel-guide"
                className="px-5 py-3 rounded-xl border border-[#781525]/35 text-[#781525] text-sm font-semibold hover:bg-[#F4E7CC] transition-colors"
              >
                {t("স্টেশন থেকে যাতায়াত গাইড", "Station Travel Guide")}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 relative">
            <div className="rounded-3xl overflow-hidden border-2 border-[#C9983A]/65 shadow-2xl">
              <img
                src="/images/places/108-shiva-temples-nababhat.jpg"
                alt={t("নবাবহাট ১০৮ শিব মন্দির, বর্ধমান", "108 Shiva Temples, Nababhat, Bardhaman")}
                className="w-full h-72 sm:h-80 object-cover"
              />
            </div>
            <div className="hidden sm:block w-36 h-24 rounded-2xl overflow-hidden border-2 border-[#EED492] shadow-xl absolute -bottom-4 -left-4 bg-[#1E0208]">
              <img
                src="/images/places/sarbamangala-temple-heritage.jpg"
                alt="Sarbamangala Temple"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-[11px] text-[#30201C]/65 text-right mt-3">
              {t(
                "বর্ধমান ঐতিহ্য: নবাবহাট ১০৮ শিব মন্দির ও সর্বমঙ্গলা মন্দির • Pinakpani (CC BY-SA 4.0)",
                "Bardhaman Heritage: 108 Shiva Temples & Sarbamangala • Pinakpani (CC BY-SA 4.0)"
              )}
            </p>
          </div>
        </div>
      </section>

      <AlpanaDivider />

      {/* বাংলা পঞ্জিকা ও শারদীয়া ক্যালেন্ডার — FRONT PAGE BENGALI CALENDAR (১৪৩৩ বঙ্গাব্দ) */}
      <section id="bengali-calendar" className="max-w-7xl mx-auto px-4 sm:px-6">
        <BengaliCalendar days={scheduleDays} />
      </section>

      {/* CURATED CIRCUITS + DARK BURGUNDY ROUTE MODAL (Reference 2) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#C8102E]">
              {t("সাজানো পরিক্রমা সার্কিট", "Curated Circuits")}
            </span>
            <h2 className="font-editorial text-3xl font-bold text-[#781525] mt-1">
              {t("চলো, পুজো দেখতে বেরিয়ে পড়ি!", "Ready for Pandal Hopping?")}
            </h2>
          </div>
          <Link href="/routes" className="text-sm font-bold text-[#C8102E] hover:underline">
            {t("কাস্টম রুট প্ল্যানার খুলুন →", "Open Smart Route Planner →")}
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {circuits.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => setSelectedModalRoute(c)}
              className="text-left burgundy-modal-surface rounded-3xl p-6 text-[#FFF7E8] hover:-translate-y-1 transition-all shadow-lg flex flex-col justify-between gap-5 group"
            >
              <div className="space-y-2.5">
                <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold bg-[#D7A441]/20 text-[#E9C878] border border-[#D7A441]/50">
                  {c.stops_count} {t("টি মণ্ডপ", "Pandals")} •{" "}
                  {c.total_distance_km !== null ? `${c.total_distance_km} km` : t("রুট যাচাইকৃত", "Route Ready")}
                </span>
                <h3 className="font-editorial text-xl font-bold text-[#FFF7E8] group-hover:text-[#E9C878] transition-colors">
                  {t(c.name_bn, c.name_en)}
                </h3>
                <p className="text-xs text-[#FFF1D9]/80 leading-relaxed line-clamp-2">
                  {t(c.subtitle_bn, c.subtitle_en)}
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[#D7A441]/30 text-xs font-bold text-[#E9C878]">
                <span>
                  {c.estimated_duration_min !== null
                    ? t(`আনুমানিক যাত্রা ~${c.estimated_duration_min} মি.`, `~${c.estimated_duration_min} min travel`)
                    : t("রুট বিস্তারিত", "View Circuit")}
                </span>
                <span className="px-3 py-1.5 rounded-full bg-[#C8102E] text-white group-hover:bg-[#e11435]">
                  {t("রুট দেখুন", "View Route")}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* LIVE MAP LAUNCH & SCHEDULE SIDE PANEL (Inspired by Reference 3) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="alpana-card rounded-3xl p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#781525]">
                  {t("বর্ধমানের পুজোর মানচিত্র", "Live Pandal Map of Bardhaman")}
                </h2>
                <p className="text-xs sm:text-sm text-[#30201C]/75">
                  {t(
                    "বর্ধমান স্টেশন থেকে শহরের ৩০টি প্যান্ডেলের সঠিক ভৌগোলিক অবস্থান",
                    "Interactive GIS view of all 30 curated pandals from Burdwan Railway Station"
                  )}
                </p>
              </div>
              <Link
                href="/map"
                className="shrink-0 px-4 py-2 rounded-xl bg-[#C8102E] text-white text-xs font-bold hover:bg-[#781525] transition-colors"
              >
                {t("পূর্ণ-স্ক্রিন ম্যাপ", "Full Map")}
              </Link>
            </div>
            <InteractiveMap
              pandals={pandals}
              touristPlaces={touristPlaces}
              polyline={fullCircuit?.polyline || []}
              heightClass="h-[360px]"
              showUserLocationBtn={false}
            />
          </div>

          <div className="lg:col-span-4 flex flex-col justify-between gap-4">
            {/* Prominent Red Map-Launch Card */}
            <div className="rounded-3xl bg-[#C8102E] text-white p-6 shadow-xl border border-[#E9C878]/50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider font-bold text-[#E9C878]">
                  {t("নিবন্ধিত পরিসংখ্যান", "Registered Directory")}
                </span>
                <Train className="w-5 h-5 text-[#E9C878]" />
              </div>
              <p className="font-editorial text-3xl font-bold">
                {stats ? stats.pandals_count : 30} {t("টি মণ্ডপ", "Pandals")}
              </p>
              <p className="text-xs text-white/90 leading-relaxed">
                {t(
                  "স্টেশন চত্বর থেকে হাঁটাপথ, টোটো ও অটো সংযোগসহ সম্পূর্ণ মানচিত্র দেখুন।",
                  "Launch full interactive map with walking, toto, and road directions from Burdwan Station."
                )}
              </p>
              <Link
                href="/map"
                className="w-full py-2.5 px-4 rounded-xl bg-[#FFF7E8] text-[#781525] font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#E9C878] transition-colors"
              >
                <span>{t("লাইভ ম্যাপ খুলুন", "Launch Live Map")}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Compact Bengali Schedule Widget */}
            <div className="rounded-3xl bg-[#FFF7E8] border border-[#D7A441]/50 p-5 space-y-3 flex-1">
              <div className="flex items-center justify-between">
                <h3 className="font-editorial font-bold text-base text-[#781525] flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#C8102E]" />
                  <span>{t("পুজোর সময়সূচি ২০২৬", "2026 Puja Schedule")}</span>
                </h3>
                <Link href="/schedule" className="text-xs font-semibold text-[#C8102E] hover:underline">
                  {t("বিস্তারিত", "All")}
                </Link>
              </div>
              <div className="space-y-2">
                {scheduleDays.slice(1, 6).map((d) => (
                  <div
                    key={d.day_key}
                    className="flex items-center justify-between text-xs py-1.5 border-b border-[#D7A441]/25 last:border-0"
                  >
                    <span className="font-bold text-[#781525]">{t(d.name_bn, d.name_en)}</span>
                    <span className="text-[#30201C]/80">{d.date_iso}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MY PARIKRAMA DISCOVERY TRACKER STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-8">
        <div className="royal-plaque rounded-3xl p-5 sm:p-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center md:text-left">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#B81D24]">
              {t("ব্যক্তিগত পরিক্রমা ড্যাশবোর্ড", "Personal Discovery Dashboard")}
            </span>
            <h3 className="font-editorial text-xl sm:text-2xl font-bold text-[#781525]">
              {t(
                `তোমার বর্ধমান পরিক্রমা: ${visitedPandalIds.length} / ${stats ? stats.pandals_count : 30} প্যান্ডেল আবিষ্কৃত`,
                `Your Bardhaman Parikrama: ${visitedPandalIds.length} / ${stats ? stats.pandals_count : 30} Pandals Discovered`
              )}
            </h3>
            <p className="text-xs text-[#2B1B17]/75">
              {t(
                `সংরক্ষিত পছন্দ: ${favouritePandalIds.length}টি প্যান্ডেল • যেকোনো কার্ডে টিক চিহ্ন ও হার্ট চাপুন।`,
                `Saved favourites: ${favouritePandalIds.length} pandals • Mark visited & save favourites without signing up.`
              )}
            </p>
          </div>
          <div className="w-full md:w-72 space-y-2">
            <div className="h-2.5 rounded-full bg-[#F5E6CA] border border-[#C9983A]/50 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#C9983A] to-[#B81D24] transition-all duration-500"
                style={{
                  width: `${Math.min(100, Math.round((visitedPandalIds.length / (stats?.pandals_count || 30)) * 100))}%`,
                }}
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFavDrawerOpen(true)}
                className="px-3.5 py-1.5 rounded-xl bg-[#781525] text-[#FFF7E8] text-xs font-semibold hover:bg-[#220309] transition-colors"
              >
                {t("আমার পরিক্রমা খুলুন", "Open Dashboard")}
              </button>
              <button
                type="button"
                onClick={() => setCompanionOpen(true)}
                className="px-3.5 py-1.5 rounded-xl border border-[#781525]/35 text-[#781525] text-xs font-semibold hover:bg-[#FFF1D9] transition-colors"
              >
                {t("পুজো সঙ্গী", "Ask Companion")}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ASYMMETRIC BENTO VISUAL STORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="editorial-eyebrow">
              {t("ফটো স্টোরি ও প্রামাণ্য গ্যালারি", "Editorial Photo Bento")}
            </span>
            <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#781525] mt-1">
              {t("শহরের উৎসব, আলো ও ঐতিহ্যের চারটি অধ্যায়", "Four Visual Chapters of Bardhaman Puja")}
            </h2>
          </div>
          <Link href="/gallery" className="text-xs sm:text-sm font-bold text-[#B81D24] hover:underline">
            {t("সম্পূর্ণ গ্যালারি খুলুন →", "Open Full Photo Gallery →")}
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Featured Tall Hero Story Card */}
          <Link
            href="/pandals/sarbamangala-mata-bari-puja"
            className="lg:col-span-6 lg:row-span-2 group relative min-h-[340px] lg:min-h-[450px] rounded-[28px] overflow-hidden border border-[#C9983A]/55 shadow-xl"
          >
            <img
              src="/images/places/sarbamangala-temple-heritage.jpg"
              alt={t("বর্ধমানের ঐতিহ্যবাহী পুজো", "Heritage Pujas of Bardhaman")}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#160105]/95 via-[#160105]/30 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 space-y-1.5">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#C9983A] text-[#1E0208] text-[10px] font-bold uppercase tracking-wider">
                {t("রাজকীয় অধ্যায় ০১", "Chapter 01 • Heritage")}
              </span>
              <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-[#FFF7E8] leading-snug">
                {t("বর্ধমানের ঐতিহ্যবাহী পুজো", "Heritage Pujas of Bardhaman")}
              </h3>
              <p className="text-xs text-[#EED492]">
                {t("১৭০২-এর নবরত্ন সর্বমঙ্গলা মন্দির ও রাজবাড়ির সাড়ে তিনশো বছরের পটেশ্বরী পুজো", "1702 Navaratna Sarbamangala Temple & Rajbari Pateshwari worship")}
              </p>
            </div>
          </Link>

          {/* Right Top Wide Story Card */}
          <Link
            href="/pandals"
            className="lg:col-span-6 group relative h-56 rounded-[26px] overflow-hidden border border-[#C9983A]/50 shadow-lg"
          >
            <img
              src="/images/gallery/durga-burdwan-2012.jpg"
              alt={t("শিল্পের আলোয় মণ্ডপ", "Pandals in Artistic Light")}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#160105]/95 via-[#160105]/30 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 space-y-1">
              <h3 className="font-editorial text-xl font-bold text-[#FFF7E8] leading-snug">
                {t("শিল্পের আলোয় বর্ধমানের ৩০ প্যান্ডেল", "30 Pandals in Artistic Light")}
              </h3>
              <p className="text-xs text-[#EED492]">
                {t("খোসবাগান থেকে ইছলাবাদের ৩০টি ঠিকানা ও ২০২৬ রুট", "Khosbagan to Ichlabad — verified town routes")}
              </p>
            </div>
          </Link>

          {/* Right Bottom 2 Square Cards */}
          <Link
            href="/tourist-places"
            className="lg:col-span-3 group relative h-52 rounded-[26px] overflow-hidden border border-[#C9983A]/50 shadow-lg"
          >
            <img
              src="/images/places/curzon-gate-bijoy-toran.jpg"
              alt={t("শহরের রাত, পুজোর আলো", "City Nights, Festival Lights")}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#160105]/95 via-[#160105]/25 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 space-y-0.5">
              <h3 className="font-editorial text-lg font-bold text-[#FFF7E8]">
                {t("বিজয় তোরণ ও ঐতিহ্য", "Curzon Gate & Heritage")}
              </h3>
              <p className="text-[11px] text-[#EED492]">{t("১৩টি দর্শনীয় স্থান", "13 Iconic Landmarks")}</p>
            </div>
          </Link>

          <Link
            href="/history"
            className="lg:col-span-3 group relative h-52 rounded-[26px] overflow-hidden border border-[#C9983A]/50 shadow-lg"
          >
            <img
              src="/images/utsav/dhak-tradition.jpg"
              alt={t("মায়ের আগমনের গল্প", "Stories of Agomani & Heritage")}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#160105]/95 via-[#160105]/25 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 space-y-0.5">
              <h3 className="font-editorial text-lg font-bold text-[#FFF7E8]">
                {t("২৫০০ বছরের ইতিহাস", "2,500-Year History")}
              </h3>
              <p className="text-[11px] text-[#EED492]">{t("A–Z সচিত্র সংস্করণ", "A–Z Illustrated Chronicle")}</p>
            </div>
          </Link>
        </div>
      </section>

      {/* TOP FEATURED PANDALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#C8102E]">
              {t("শীর্ষ ৩০ তালিকা থেকে", "From the Top 30 Directory")}
            </span>
            <h2 className="font-editorial text-3xl font-bold text-[#781525] mt-1">
              {t("বর্ধমানের সেরা দুর্গাপুজো মণ্ডপ", "Featured Bardhaman Pandals")}
            </h2>
          </div>
          <Link
            href="/pandals"
            className="px-5 py-2.5 rounded-xl bg-[#781525] text-[#FFF7E8] text-sm font-semibold hover:bg-[#420A15] transition-colors self-start"
          >
            {t("সব ৩০টি প্যান্ডেল দেখুন →", "View All 30 Pandals →")}
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredPandals.map((p, idx) => (
            <PandalCard key={p.slug} pandal={p} index={idx} />
          ))}
        </div>
      </section>

      {/* বর্ধমানের মন্দির, ঠাকুরবাড়ি ও ভ্রমণের স্থান — TEMPLES, THAKUR BARIS & TRAVEL PLACES */}
      {touristPlaces.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#C8102E]">
                {t("পবিত্র দেবালয় ও ঐতিহ্য ভ্রমণ", "Sacred Temples, Thakur Baris & Sightseeing")}
              </span>
              <h2 className="font-editorial text-3xl font-bold text-[#781525] mt-1">
                {t("বর্ধমানের মন্দির, ঠাকুরবাড়ি ও দর্শনীয় স্থান", "Temples, Thakur Baris & Travel Places")}
              </h2>
              <p className="text-sm text-[#30201C]/80 mt-1 max-w-2xl">
                {t(
                  "সর্বমঙ্গলা মাতা বাড়ি, ১০৮ শিব মন্দির, রাজবাড়ি লক্ষ্মীনারায়ণ জিউ, কঙ্কালেশ্বরী ও কমলাকান্ত কালীবাড়ির সঙ্গে কার্জন গেট ও কৃষ্ণসায়র—সব এক জায়গায়।",
                  "Sarbamangala Mata Bari, 108 Shiva Temples, Rajbari Thakur Bari, Kankaleshwari & Kamalakanta Kalibari alongside Curzon Gate and Krishnasayar."
                )}
              </p>
            </div>
            <Link
              href="/tourist-places"
              className="px-5 py-2.5 rounded-xl bg-[#781525] text-[#FFF7E8] text-sm font-semibold hover:bg-[#420A15] transition-colors self-start shrink-0"
            >
              {t(`সব ${touristPlaces.length}টি মন্দির ও দর্শনীয় স্থান দেখুন →`, `View All ${touristPlaces.length} Sacred & Travel Places →`)}
            </Link>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-xl font-bold text-[#781525] flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#C8102E]" />
                {t("বর্ধমানের সেরা মন্দির ও ঠাকুরবাড়ি", "Best Temples & Thakur Baris in Bardhaman")}
              </h3>
              <Link href="/tourist-places?group=temple_thakurbari" className="text-xs font-bold text-[#C8102E] hover:underline">
                {t("সব মন্দির ও ঠাকুরবাড়ি →", "All Temples →")}
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {touristPlaces
                .filter((pl) => pl.place_group === "temple_thakurbari")
                .slice(0, 4)
                .map((pl) => (
                  <Link
                    key={pl.slug}
                    href={`/tourist-places/${pl.slug}`}
                    className="alpana-card rounded-3xl overflow-hidden group hover:-translate-y-1 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="h-44 bg-[#420A15] overflow-hidden relative">
                        {pl.image_url ? (
                          <img
                            src={pl.image_url}
                            alt={t(pl.name_bn, pl.name_en)}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-[#E9C878] p-3 text-center">
                            <Landmark className="w-8 h-8 mb-1 opacity-85" />
                            <span className="text-[11px] font-medium">{t(pl.category_bn, pl.category_en)}</span>
                          </div>
                        )}
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#FFF7E8]/92 text-[#781525]">
                          {t(pl.category_bn, pl.category_en)}
                        </span>
                      </div>
                      <div className="p-4 space-y-1.5">
                        <h4 className="font-editorial text-lg font-bold text-[#781525]">{t(pl.name_bn, pl.name_en)}</h4>
                        <p className="text-xs text-[#30201C]/75 line-clamp-2">{t(pl.description_bn, pl.description_en)}</p>
                      </div>
                    </div>
                    <div className="px-4 pb-4 text-xs font-bold text-[#C8102E]">
                      {pl.road_distance_km !== null && pl.road_distance_km !== undefined
                        ? t(`স্টেশন থেকে ${pl.road_distance_km} কিমি`, `${pl.road_distance_km} km from Station`)
                        : t("বিস্তারিত দেখুন →", "Explore →")}
                    </div>
                  </Link>
                ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-xl font-bold text-[#781525] flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D7A441]" />
                {t("জনপ্রিয় ভ্রমণ ও ঐতিহাসিক স্থান", "Top Travel & Heritage Places")}
              </h3>
              <Link href="/tourist-places?group=travel_place" className="text-xs font-bold text-[#C8102E] hover:underline">
                {t("সব ভ্রমণ স্থান →", "All Travel Places →")}
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {touristPlaces
                .filter((pl) => pl.place_group !== "temple_thakurbari")
                .slice(0, 4)
                .map((pl) => (
                  <Link
                    key={pl.slug}
                    href={`/tourist-places/${pl.slug}`}
                    className="alpana-card rounded-3xl overflow-hidden group hover:-translate-y-1 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="h-44 bg-[#420A15] overflow-hidden relative">
                        {pl.image_url ? (
                          <img
                            src={pl.image_url}
                            alt={t(pl.name_bn, pl.name_en)}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-[#E9C878] p-3 text-center">
                            <Compass className="w-8 h-8 mb-1 opacity-85" />
                            <span className="text-[11px] font-medium">{t(pl.category_bn, pl.category_en)}</span>
                          </div>
                        )}
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#FFF7E8]/92 text-[#781525]">
                          {t(pl.category_bn, pl.category_en)}
                        </span>
                      </div>
                      <div className="p-4 space-y-1.5">
                        <h4 className="font-editorial text-lg font-bold text-[#781525]">{t(pl.name_bn, pl.name_en)}</h4>
                        <p className="text-xs text-[#30201C]/75 line-clamp-2">{t(pl.description_bn, pl.description_en)}</p>
                      </div>
                    </div>
                    <div className="px-4 pb-4 text-xs font-bold text-[#C8102E]">
                      {pl.road_distance_km !== null && pl.road_distance_km !== undefined
                        ? t(`স্টেশন থেকে ${pl.road_distance_km} কিমি`, `${pl.road_distance_km} km from Station`)
                        : t("বিস্তারিত দেখুন →", "Explore →")}
                    </div>
                  </Link>
                ))}
            </div>
          </div>
        </section>
      )}

      {/* বর্ধমানের স্বাদ — LUXURY CULINARY ATELIER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="rounded-[34px] glass-dark-dock text-[#FFF7E8] p-7 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center overflow-hidden">
          <div className="lg:col-span-5 relative">
            <div className="museum-frame rounded-[24px]">
              <img
                src="/images/food/sitabhog-mihidana-1.jpg"
                alt={t("বর্ধমানের সীতাভোগ ও মিহিদানা", "Sitabhog and Mihidana of Bardhaman")}
                className="w-full h-64 sm:h-76 object-cover rounded-[16px]"
              />
            </div>
            <div className="hidden sm:block w-32 h-24 rounded-2xl overflow-hidden border-2 border-[#EED492] shadow-2xl absolute -bottom-3 -right-3">
              <img src="/images/food/bengali-biriyani.jpg" alt="Bengali Biryani" className="w-full h-full object-cover" />
            </div>
            <p className="text-[11px] text-[#EED492]/80 mt-3">
              {t("ছবি: বাক্যবাগীশ / Wikimedia Commons (CC BY-SA 4.0)", "Photo: Wikimedia Commons (CC BY-SA 4.0)")}
            </p>
          </div>
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#EED492]">
              <span className="w-7 h-px bg-[#EED492]" />
              {t("এক কামড়ে বর্ধমান • পুজোর পথে স্বাদ", "Culinary Atelier • Taste of the Trail")}
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#FFF7E8]">
              {t("পুজোর পথে, বর্ধমানের স্বাদ: সীতাভোগ ও মিহিদানা", "Sitabhog, Mihidana & Festival Dining")}
            </h2>
            <p className="text-sm sm:text-base text-[#FFF1D9]/88 leading-relaxed">
              {t(
                "১৯০৪ সালে ভৈরবচন্দ্র নাগের হাতে সৃষ্ট বিশ্বখ্যাত সীতাভোগ ও মিহিদানা থেকে শুরু করে খোসবাগানের স্ট্রিট ফুড, ধলদিঘির বিরিয়ানি আর বি.সি. রোডের ক্যাফে—পুজোর পরিক্রমায় প্রতি মোড়েই থাকছে রসনার আনন্দ।",
                "From GI-tagged Sitabhog & Mihidana invented in 1904 by Bhairab Chandra Nag to Khosbagan's street food, biryani hubs, and B.C. Road cafes—add verified food breaks directly into your parikrama route."
              )}
            </p>
            <Link
              href="/food"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#C9983A] hover:bg-[#EED492] text-[#1E0208] font-bold text-sm shadow-lg transition-colors"
            >
              <Utensils className="w-4 h-4" />
              <span>{t("খাবার ও মিষ্টির ঠিকানা দেখুন →", "Explore Culinary Trail →")}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* UTSAV & PEOPLE SHOWCASE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link
          href="/utsav"
          className="royal-plaque rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-4 hover:-translate-y-1 transition-all group"
        >
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#B81D24]">
              {t("সারা বছরের মেলা ও লোকঐতিহ্য", "Year-Round Cultural Archive")}
            </span>
            <h3 className="font-editorial text-2xl font-bold text-[#781525] group-hover:text-[#B81D24] transition-colors">
              {t("বর্ধমানের উৎসব, মেলা ও ঐতিহ্য", "Bardhaman Utsav, Mela & Oitihya")}
            </h3>
            <p className="text-sm text-[#2B1B17]/85 leading-relaxed">
              {t(
                "বর্ধমান উৎসব, কৃষ্ণসায়র ফুল মেলা, মাটি উৎসব, শ্রাবণী মেলা থেকে জেলার দধিয়া, বাবলাডিহি, বৈদ্যপুর ও সীতাহাটীর গ্রামীণ মেলা ও লোকসংস্কৃতি।",
                "From Burdwan Utsav, Krishnasayar Flower Fair, and Mati Utsav to district fairs in Dadhia, Babladihi, Baidyapur & Sitahati."
              )}
            </p>
          </div>
          <span className="text-xs font-bold text-[#B81D24]">
            {t("উৎসব, মেলা ও ক্যালেন্ডার খুলুন →", "Explore Utsav & Fairs →")}
          </span>
        </Link>

        <Link
          href="/people"
          className="royal-plaque rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-4 hover:-translate-y-1 transition-all group"
        >
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#B81D24]">
              {t("স্বাধীন নাগরিক ও প্রশাসনিক নির্দেশিকা", "Public Representatives & Administration")}
            </span>
            <h3 className="font-editorial text-2xl font-bold text-[#781525] group-hover:text-[#B81D24] transition-colors">
              {t("বর্ধমানের মানুষ ও প্রশাসন", "People of Bardhaman")}
            </h3>
            <p className="text-sm text-[#2B1B17]/85 leading-relaxed">
              {t(
                "বর্ধমান দক্ষিণ বিধায়ক মৌমিতা বিশ্বাস মিশ্র ও ভাতার বিধায়ক সৌমেন কর্ফা সহ ১৬ বিধানসভা প্রতিনিধি, জেলাশাসক, পুলিশ সুপার ও ২৩টি ব্লক (BDO) ডিরেক্টরি।",
                "Verified profiles of all 16 MLAs, MPs, District Magistrate, Purba Bardhaman Police, and all 23 CD Block BDO headquarters."
              )}
            </p>
          </div>
          <span className="text-xs font-bold text-[#B81D24]">
            {t("জনপ্রতিনিধি ও প্রশাসন ডিরেক্টরি →", "Open People & Admin Directory →")}
          </span>
        </Link>
      </section>

      {/* BARDHAMAN ONE ECOSYSTEM: SAFETY, BUSINESS, ADVERTISE & CAREERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#B81D24]">
              {t("বর্ধমান ওয়ান • নাগরিক ও বাণিজ্যিক ইকোসিস্টেম", "BARDHAMAN ONE • CIVIC & COMMERCE ECOSYSTEM")}
            </span>
            <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#781525] mt-1">
              {t("উৎসবের বাইরেও সারা বছরের বর্ধমান", "Beyond the Festival: Year-Round Bardhaman")}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#30201C]/75 max-w-md">
            {t(
              "যাচাইকৃত জরুরি সহায়তা ও নারী সুরক্ষা, স্থানীয় ব্যবসা ও বিজ্ঞাপন এবং ছাত্র-যুবকদের চাকরির নির্দেশিকা — স্বচ্ছ ও দায়িত্বশীল ডিজিটাল মাধ্যম।",
              "Verified ad-free citizen safety, transparent local business discovery, ethical sponsorships, and career portals."
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <Link
            href="/safety"
            className="rounded-3xl p-6 bg-[#220309] text-[#FFF7E8] border-2 border-[#C8102E] hover:-translate-y-1 transition-all flex flex-col justify-between gap-4 shadow-lg"
          >
            <div className="space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#C8102E] text-white flex items-center justify-center">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#E9C878]">
                {t("বিজ্ঞাপন-মুক্ত ও জরুরি", "Ad-Free • 24×7 Verified")}
              </span>
              <h3 className="font-editorial text-xl font-bold">
                {t("নিরাপত্তা ও নারী সুরক্ষা", "Safety & Nari Suraksha")}
              </h3>
              <p className="text-xs text-[#FFF1D9]/80 leading-relaxed">
                {t(
                  "১১২, ১০০, ১০৯১ ও সাইবার ক্রাইম ১৯৩০, সরকারি হাসপাতাল এবং বর্ধমানের থানা ও পিংক হেল্পডেস্ক।",
                  "One-tap 112, 100, 1091, Cyber 1930, hospitals, and verified Purba Bardhaman police contacts."
                )}
              </p>
            </div>
            <span className="text-xs font-bold text-[#E9C878]">{t("জরুরি ডিরেক্টরি খুলুন →", "Open Emergency Desk →")}</span>
          </Link>

          <Link
            href="/business"
            className="alpana-card rounded-3xl p-6 hover:-translate-y-1 transition-all flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#781525] text-[#E9C878] flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#781525]/70">
                {t("স্থানীয় বাণিজ্য ডিরেক্টরি", "Verified Local Commerce")}
              </span>
              <h3 className="font-editorial text-xl font-bold text-[#781525]">
                {t("বর্ধমানের ব্যবসা ও পরিষেবা", "Business & Local Markets")}
              </h3>
              <p className="text-xs text-[#30201C]/80 leading-relaxed">
                {t(
                  "বর্ধমানের ঐতিহ্যবাহী মিষ্টান্ন, ক্যাফে, হোটেল, দোকান ও স্থানীয় উদ্যোগের তালিকা ও সরাসরি অনুসন্ধান।",
                  "Explore Sitabhog heritage sweet shops, cafes, hotels, markets, and submit your local business."
                )}
              </p>
            </div>
            <span className="text-xs font-bold text-[#B81D24]">{t("ব্যবসা হাব দেখুন →", "Browse Businesses →")}</span>
          </Link>

          <Link
            href="/advertise"
            className="alpana-card rounded-3xl p-6 hover:-translate-y-1 transition-all flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#B81D24] text-white flex items-center justify-center">
                <Megaphone className="w-5 h-5" />
              </div>
              <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#B81D24]">
                {t("স্বচ্ছ স্পনসরশিপ", "Commercial Partnerships")}
              </span>
              <h3 className="font-editorial text-xl font-bold text-[#781525]">
                {t("বিজ্ঞাপন ও ব্র্যান্ড অংশীদার", "Advertise With Us")}
              </h3>
              <p className="text-xs text-[#30201C]/80 leading-relaxed">
                {t(
                  "পুজোর দর্শনার্থী ও স্থানীয় নাগরিকদের কাছে পৌঁছাতে স্বচ্ছ 'Sponsored' ট্যাগযুক্ত প্রচার প্যাকেজ ও CRM অনুরোধ।",
                  "Transparently disclosed sponsored placements & festival partner campaigns routed to Owner CRM."
                )}
              </p>
            </div>
            <span className="text-xs font-bold text-[#B81D24]">{t("প্যাকেজ ও অনুরোধ দেখুন →", "Partner & Advertise →")}</span>
          </Link>

          <Link
            href="/careers"
            className="alpana-card rounded-3xl p-6 hover:-translate-y-1 transition-all flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#0F766E] text-white flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#0F766E]">
                {t("শিক্ষা ও কর্মসংস্থান", "Youth & Education Hub")}
              </span>
              <h3 className="font-editorial text-xl font-bold text-[#781525]">
                {t("চাকরি ও ছাত্র কর্নার", "Careers & Student Hub")}
              </h3>
              <p className="text-xs text-[#30201C]/80 leading-relaxed">
                {t(
                  "অফিশিয়াল সরকারি চাকরির পোর্টাল, বর্ধমান বিশ্ববিদ্যালয় ও প্রধান কলেজ তথ্য ও প্রতারণা-মুক্ত সতর্কীকরণ।",
                  "Verified government portals, University of Burdwan & local colleges, plus moderated local hiring."
                )}
              </p>
            </div>
            <span className="text-xs font-bold text-[#0F766E]">{t("পোর্টাল খুলুন →", "Open Careers Hub →")}</span>
          </Link>
        </div>
      </section>

      {/* QUOTE CAROUSEL */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6">
        <QuoteCarousel />
      </section>

      {/* SIGNATURE PANORAMIC CLOSING SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="relative rounded-[32px] overflow-hidden hero-velvet text-[#FFF7E8] border border-[#C9983A]/60 shadow-2xl">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-30"
            style={{ backgroundImage: "url('/images/places/sadarghat-damodar-riverfront.jpg')" }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#220309]/92 via-[#220309]/78 to-[#220309]/92" />
          <div className="relative z-10 px-6 sm:px-12 py-12 sm:py-16 text-center max-w-3xl mx-auto space-y-4">
            <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-[#E9C878]">
              {t("বর্ধমান শারদোৎসব ২০২৬", "Bardhaman Sharodotsav 2026")}
            </span>
            <h2 className="font-editorial text-3xl sm:text-5xl font-bold leading-tight text-[#FFF7E8]">
              {t("পুজো শেষ হয়, স্মৃতি থেকে যায়।", "The Festival Ends, Memories Remain.")}
            </h2>
            <p className="text-sm sm:text-base text-[#FFF1D9]/90 leading-relaxed">
              {t(
                "বর্ধমানের প্রতিটি আলো, প্রতিটি মণ্ডপ, প্রতিটি গল্পকে সঙ্গে নিয়ে চলুক তোমার পরিক্রমা।",
                "May every light, pandal, and story of Bardhaman walk beside your journey."
              )}
            </p>
            <p className="font-editorial text-lg sm:text-xl italic text-[#E9C878] pt-1">
              {t("“আবার দেখা হবে, আগামী শরতে।”", "“Until we meet again, next autumn.”")}
            </p>
            <div className="pt-3 flex flex-wrap justify-center gap-3">
              <Link
                href="/greeting-card"
                className="px-5 py-2.5 rounded-xl bg-[#C9983A] text-[#220309] font-bold text-xs sm:text-sm hover:bg-[#E9C878] transition-colors"
              >
                {t("স্মৃতি শেয়ার কার্ড তৈরি করুন", "Create Keepsake Card")}
              </Link>
              <Link
                href="/history"
                className="px-5 py-2.5 rounded-xl border border-[#C9983A]/70 text-[#FFF7E8] font-semibold text-xs sm:text-sm hover:bg-white/10 transition-colors"
              >
                {t("বর্ধমানের A–Z ইতিহাস", "Explore A–Z History")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <RouteDetailModal route={selectedModalRoute} onClose={() => setSelectedModalRoute(null)} />
    </div>
  );
}
