"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Search,
  Heart,
  Volume2,
  Menu,
  X,
  Globe,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { MaaDurgaEmblem } from "@/components/Motifs";
import { useAppState } from "@/lib/i18n";

const NAV_ITEMS = [
  { href: "/", bn: "প্রচ্ছদ", en: "Home" },
  { href: "/pandals", bn: "প্যান্ডেল", en: "Pandals" },
  { href: "/routes", bn: "পরিক্রমা", en: "Routes" },
  { href: "/map", bn: "লাইভ ম্যাপ", en: "Live Map" },
  { href: "/food", bn: "খাবার ও ক্যাফে", en: "Food & Cafes" },
  { href: "/tourist-places", bn: "দর্শনীয় স্থান", en: "Heritage" },
  { href: "/utsav", bn: "উৎসব ও মেলা", en: "Utsav" },
  { href: "/people", bn: "মানুষ ও প্রশাসন", en: "People" },
  { href: "/schedule", bn: "সময়সূচি", en: "Schedule" },
  { href: "/gallery", bn: "গ্যালারি", en: "Gallery" },
  { href: "/history", bn: "ইতিহাস", en: "History" },
];

export function Navbar({ onToggleAudioDrawer }: { onToggleAudioDrawer?: () => void }) {
  const pathname = usePathname();
  const {
    lang,
    toggleLang,
    t,
    favouritePandalIds,
    favouriteRestaurantIds,
    visitedPandalIds,
    setSearchOpen,
    setFavDrawerOpen,
    festivalMode,
    toggleFestivalMode,
  } = useAppState();
  const [bannerOpen, setBannerOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isHomeHero = pathname === "/" && !scrolled;
  const favCount = favouritePandalIds.length + favouriteRestaurantIds.length;

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        isHomeHero
          ? "bg-[#220309]/85 backdrop-blur-md border-b border-[#C9983A]/35 text-[#FFF7E8]"
          : "backdrop-blur-xl bg-[#FBF3E4]/95 border-b border-[#C9983A]/45 shadow-[0_8px_28px_-14px_rgba(34,3,9,0.25)] text-[#2B1B17]"
      }`}
    >
      {bannerOpen && (
        <div className="bg-[#220309] text-[#FFF7E8] text-xs py-1.5 px-4 flex items-center justify-center relative border-b border-[#C9983A]/35">
          <p className="text-center pr-6 font-medium tracking-wide">
            {t(
              "শুভ শারদীয়া ১৪৩৩ • বর্ধমানের ৩০টি নির্বাচিত পুজো, লাইভ ম্যাপ ও ২৫০০ বছরের ইতিহাস",
              "Shubho Sharadiya 1433 • 30 Curated Bardhaman Durga Pujas, Smart Routes & Heritage"
            )}
          </p>
          <button
            type="button"
            onClick={() => setBannerOpen(false)}
            aria-label={t("বিজ্ঞপ্তি বন্ধ করুন", "Dismiss announcement")}
            className="absolute right-3 p-1 rounded hover:bg-white/10 text-[#E9C878] transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="h-0.5 bengali-par-border w-full opacity-90" />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
        <Link href="/" className="flex items-center gap-2 min-w-0 group">
          <MaaDurgaEmblem className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 transition-transform duration-300 group-hover:scale-105" />
          <div className="leading-tight min-w-0">
            <span
              className={`block font-editorial font-bold text-sm sm:text-lg truncate ${
                isHomeHero ? "text-[#FFF7E8]" : "text-[#781525]"
              }`}
            >
              {t("বর্ধমান ওয়ান", "BARDHAMAN ONE")}
            </span>
            <span
              className={`block text-[10px] uppercase tracking-widest font-semibold truncate ${
                isHomeHero ? "text-[#E9C878]" : "text-[#781525]/70"
              }`}
            >
              {t("পুজো পরিক্রমা ২০২৬", "Puja & City Ecosystem")}
            </span>
          </div>
        </Link>

        {/* Desktop Navigation — Sleek Editorial Underline Tabs */}
        <nav className="hidden xl:flex items-center gap-1" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-2 py-2 text-[11.5px] font-semibold whitespace-nowrap border-b-2 transition-all ${
                  active
                    ? isHomeHero
                      ? "border-[#E9C878] text-[#E9C878]"
                      : "border-[#B81D24] text-[#781525]"
                    : isHomeHero
                    ? "border-transparent text-[#FFF7E8]/85 hover:text-[#E9C878] hover:border-[#C9983A]/45"
                    : "border-transparent text-[#2B1B17]/85 hover:text-[#781525] hover:border-[#C9983A]/60"
                }`}
              >
                {lang === "bn" ? item.bn : item.en}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <Link
            href="/safety"
            title={t("নিরাপত্তা ও জরুরি সহায়তা ১১২", "Safety & Emergency 112")}
            className={`hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-bold tracking-wide transition-all ${
              isHomeHero
                ? "bg-[#C8102E]/90 hover:bg-[#C8102E] text-white border border-[#E9C878]/40"
                : "bg-[#C8102E] hover:bg-[#781525] text-white shadow-sm"
            }`}
          >
            <span>SOS 112</span>
          </Link>
          <button
            type="button"
            onClick={toggleFestivalMode}
            title={t("উৎসবের আবহ মোড", "Festival Mode")}
            aria-pressed={festivalMode}
            className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border text-[11px] font-bold transition-all ${
              festivalMode
                ? "bg-[#B81D24] border-[#E9C878] text-[#FFF7E8] shadow-sm"
                : isHomeHero
                ? "border-[#C9983A]/55 bg-white/10 text-[#E9C878] hover:bg-white/20"
                : "border-[#C9983A]/55 bg-[#FFF1D9]/80 text-[#781525] hover:bg-[#781525] hover:text-[#FFF7E8]"
            }`}
          >
            <Sparkles className="w-3 h-3" />
            <span className="hidden md:inline">{t("উৎসবের আবহ", "Festive")}</span>
          </button>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label={t("অনুসন্ধান করুন", "Search")}
            className={`p-1.5 sm:p-2 rounded-full border transition-colors ${
              isHomeHero
                ? "border-[#C9983A]/50 bg-white/10 text-[#E9C878] hover:bg-white/20"
                : "border-[#C9983A]/50 bg-[#FFF1D9]/70 text-[#781525] hover:bg-[#781525] hover:text-[#FFF7E8]"
            }`}
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={toggleLang}
            aria-label="Toggle language"
            className={`px-2 py-1.5 rounded-full border text-[11px] font-bold flex items-center gap-1 transition-colors ${
              isHomeHero
                ? "border-[#C9983A]/55 bg-white/10 text-[#FFF7E8] hover:bg-white/20"
                : "border-[#C9983A]/60 bg-[#FFF1D9]/80 text-[#781525] hover:bg-[#781525] hover:text-[#FFF7E8]"
            }`}
          >
            <Globe className="w-3.5 h-3.5 hidden sm:inline" />
            <span>{lang === "bn" ? "EN" : "বাংলা"}</span>
          </button>

          {onToggleAudioDrawer && (
            <button
              type="button"
              onClick={onToggleAudioDrawer}
              aria-label={t("শুনুন পুজোর সুর", "Festival Sound Player")}
              className={`hidden sm:inline-flex p-2 rounded-full border transition-colors ${
                isHomeHero
                  ? "border-[#C9983A]/50 bg-white/10 text-[#E9C878] hover:bg-white/20"
                  : "border-[#C9983A]/50 bg-[#FFF1D9]/70 text-[#781525] hover:bg-[#781525] hover:text-[#FFF7E8]"
              }`}
            >
              <Volume2 className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setFavDrawerOpen(true)}
            aria-label={t("আমার পরিক্রমা ও পছন্দ", "My Parikrama & Favourites")}
            className={`relative px-2 py-1.5 rounded-full border inline-flex items-center gap-1 text-[11px] font-bold transition-colors ${
              isHomeHero
                ? "border-[#C9983A]/50 bg-white/10 text-[#FFF7E8] hover:bg-[#B81D24]"
                : "border-[#C9983A]/50 bg-[#FFF1D9]/70 text-[#781525] hover:bg-[#B81D24] hover:text-[#FFF7E8]"
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {visitedPandalIds.length > 0 ? `${visitedPandalIds.length}/৩০` : favCount > 0 ? String(favCount) : ""}
            </span>
            {favCount > 0 && visitedPandalIds.length === 0 && (
              <span className="sm:hidden absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[#B81D24] text-[#FFF7E8] text-[10px] font-bold flex items-center justify-center">
                {favCount}
              </span>
            )}
          </button>

          <Link
            href="/admin"
            title={t("অ্যাডমিন / আপডেট প্যানেল", "Owner Admin Portal")}
            className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border text-[11px] font-bold transition-colors shrink-0 ${
              isHomeHero
                ? "border-[#C9983A]/40 bg-black/25 text-[#E9C878] hover:bg-[#C9983A] hover:text-[#220309]"
                : "border-[#781525]/35 bg-[#781525]/8 text-[#781525] hover:bg-[#781525] hover:text-[#FFF7E8]"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Menu"
            className="xl:hidden p-1.5 rounded-full border border-[#C9983A]/50 bg-[#FFF1D9] text-[#781525]"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Tablet/Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="xl:hidden bg-[#FFF7E8] text-[#2B1B17] border-t border-[#C9983A]/40 px-4 py-4 space-y-3 shadow-xl">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {NAV_ITEMS.map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-center border ${
                    active
                      ? "bg-[#781525] text-[#FFF7E8] border-[#781525]"
                      : "bg-[#FFF1D9]/80 text-[#2B1B17] border-[#C9983A]/40"
                  }`}
                >
                  {lang === "bn" ? item.bn : item.en}
                </Link>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href="/safety"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-xl text-xs font-bold bg-[#C8102E] text-white"
            >
              {t("জরুরি সহায়তা (SOS)", "Safety & SOS")}
            </Link>
            <Link
              href="/business"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-[#781525] text-[#FFF7E8]"
            >
              {t("ব্যবসা হাব", "Business Hub")}
            </Link>
            <Link
              href="/advertise"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-xl text-xs font-semibold border border-[#C9983A] text-[#781525]"
            >
              {t("বিজ্ঞাপন দিন", "Advertise")}
            </Link>
            <Link
              href="/careers"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-xl text-xs font-semibold border border-[#C9983A]/50 bg-[#FFF1D9] text-[#781525]"
            >
              {t("চাকরি ও ছাত্র", "Careers")}
            </Link>
            <button
              type="button"
              onClick={toggleFestivalMode}
              className="px-3 py-2 rounded-xl text-xs font-semibold border border-[#C9983A]/50 bg-[#FFF1D9] text-[#781525] inline-flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {festivalMode ? t("সাধারণ মোড", "Normal Mode") : t("উৎসবের আবহ চালু করুন", "Festival Mode")}
            </button>
            <Link
              href="/stories"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-[#420A15] text-[#E9C878]"
            >
              {t("পুজোর গল্প", "Stories")}
            </Link>
            <Link
              href="/greeting-card"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-[#B81D24] text-white"
            >
              {t("শুভেচ্ছা কার্ড", "Share Card")}
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-xl text-xs font-semibold border border-[#781525]/30 text-[#781525]"
            >
              {t("অ্যাডমিন", "Admin")}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
