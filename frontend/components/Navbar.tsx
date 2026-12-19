"use client";

import React, { useState } from "react";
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
} from "lucide-react";
import { MaaDurgaEmblem } from "@/components/Motifs";
import { useAppState } from "@/lib/i18n";

const NAV_ITEMS = [
  { href: "/", bn: "প্রচ্ছদ", en: "Home" },
  { href: "/pandals", bn: "প্যান্ডেল", en: "Pandals" },
  { href: "/routes", bn: "পুজোর রুট", en: "Routes" },
  { href: "/map", bn: "লাইভ ম্যাপ", en: "Full Map" },
  { href: "/food", bn: "ভোজন ও ক্যাফে", en: "Food & Cafes" },
  { href: "/tourist-places", bn: "মন্দির ও ভ্রমণ", en: "Temples & Travel" },
  { href: "/schedule", bn: "সময়সূচি", en: "Schedule" },
  { href: "/gallery", bn: "গ্যালারি", en: "Gallery" },
  { href: "/stories", bn: "গল্প", en: "Stories" },
  { href: "/history", bn: "ইতিহাস", en: "History" },
];

export function Navbar({ onToggleAudioDrawer }: { onToggleAudioDrawer?: () => void }) {
  const pathname = usePathname();
  const { lang, toggleLang, t, favouritePandalIds, favouriteRestaurantIds, setSearchOpen, setFavDrawerOpen } =
    useAppState();
  const [bannerOpen, setBannerOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const favCount = favouritePandalIds.length + favouriteRestaurantIds.length;

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-xl bg-[#FBF2DF]/92 border-b border-[#D7A441]/45 shadow-[0_8px_28px_-14px_rgba(58,7,17,0.28)]">
      {bannerOpen && (
        <div className="bg-[#420A15] text-[#FFF7E8] text-xs sm:text-sm py-2 px-4 flex items-center justify-center relative border-b border-[#D7A441]/40">
          <p className="text-center pr-6 font-medium tracking-wide">
            {t(
              "শুভ শারদীয়া ১৪৩৩ | বর্ধমানের ৩০টি নির্বাচিত পুজোর পরিক্রমা",
              "Shubho Sharadiya 1433 | Curated Parikrama of 30 Bardhaman Durga Pujas"
            )}
          </p>
          <button
            type="button"
            onClick={() => setBannerOpen(false)}
            aria-label={t("বিজ্ঞপ্তি বন্ধ করুন", "Dismiss announcement")}
            className="absolute right-3 p-1 rounded hover:bg-white/10 text-[#E9C878] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="h-1 bengali-par-border w-full opacity-90" />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
        <Link href="/" className="flex items-center gap-2 min-w-0 group">
          <MaaDurgaEmblem className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 transition-transform duration-300 group-hover:scale-105" />
          <div className="leading-tight min-w-0">
            <span className="block font-editorial font-bold text-sm sm:text-lg text-[#781525] truncate">
              {t("বর্ধমানের পুজো পরিক্রমা", "Bardhaman Puja Parikrama")}
            </span>
            <span className="block text-[10px] sm:text-[11px] uppercase tracking-widest text-[#781525]/70 font-semibold truncate">
              {t("শারদীয়া ২০২৬", "Edition 2026")}
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-2.5 xl:px-3 py-1.5 rounded-full text-xs xl:text-sm font-medium whitespace-nowrap transition-all ${
                  active
                    ? "bg-[#781525] text-[#FFF7E8] shadow-sm"
                    : "text-[#30201C] hover:bg-[#FFF1D9] hover:text-[#781525]"
                }`}
              >
                {lang === "bn" ? item.bn : item.en}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label={t("অনুসন্ধান করুন", "Search")}
            className="p-1.5 sm:p-2 rounded-full border border-[#D7A441]/50 bg-[#FFF1D9]/70 text-[#781525] hover:bg-[#781525] hover:text-[#FFF7E8] transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={toggleLang}
            aria-label="Toggle language"
            className="px-2 sm:px-2.5 py-1.5 rounded-full border border-[#D7A441]/60 bg-[#FFF1D9]/80 text-[#781525] text-[11px] sm:text-xs font-bold flex items-center gap-1 hover:bg-[#781525] hover:text-[#FFF7E8] transition-colors"
          >
            <Globe className="w-3.5 h-3.5 hidden sm:inline" />
            <span>{lang === "bn" ? "EN" : "বাংলা"}</span>
          </button>

          {onToggleAudioDrawer && (
            <button
              type="button"
              onClick={onToggleAudioDrawer}
              aria-label={t("শুনুন পুজোর সুর", "Festival Sound Player")}
              className="hidden sm:inline-flex p-2 rounded-full border border-[#D7A441]/50 bg-[#FFF1D9]/70 text-[#781525] hover:bg-[#781525] hover:text-[#FFF7E8] transition-colors"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setFavDrawerOpen(true)}
            aria-label={t("পছন্দের তালিকা", "Favourites")}
            className="relative p-1.5 sm:p-2 rounded-full border border-[#D7A441]/50 bg-[#FFF1D9]/70 text-[#781525] hover:bg-[#C8102E] hover:text-[#FFF7E8] transition-colors"
          >
            <Heart className="w-4 h-4" />
            {favCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[#C8102E] text-[#FFF7E8] text-[10px] font-bold flex items-center justify-center">
                {favCount}
              </span>
            )}
          </button>

          <Link
            href="/admin"
            title={t("অ্যাডমিন / আপডেট প্যানেল", "Owner Admin Portal")}
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-[#781525]/35 bg-[#781525]/8 text-[#781525] hover:bg-[#781525] hover:text-[#FFF7E8] text-[11px] font-bold transition-colors shrink-0"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">{t("আপডেট", "Admin")}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Menu"
            className="lg:hidden p-1.5 rounded-full border border-[#D7A441]/50 bg-[#FFF1D9] text-[#781525]"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#FFF7E8] border-t border-[#D7A441]/40 px-4 py-4 space-y-2 shadow-lg">
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`px-3 py-2.5 rounded-xl text-sm font-semibold text-center border ${
                    active
                      ? "bg-[#781525] text-[#FFF7E8] border-[#781525]"
                      : "bg-[#FFF1D9]/80 text-[#30201C] border-[#D7A441]/40"
                  }`}
                >
                  {lang === "bn" ? item.bn : item.en}
                </Link>
              );
            })}
          </div>
          <div className="pt-2 flex gap-2">
            <Link
              href="/travel-guide"
              onClick={() => setMobileOpen(false)}
              className="flex-1 text-center py-2 rounded-xl text-xs font-semibold bg-[#420A15] text-[#E9C878]"
            >
              {t("স্টেশন ও যাতায়াত গাইড", "Station & Travel Guide")}
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-[#781525]/30 text-[#781525]"
            >
              {t("অ্যাডমিন", "Admin")}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
