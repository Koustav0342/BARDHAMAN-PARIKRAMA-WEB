"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, MapPin, Route, Map, Utensils, Sparkles } from "lucide-react";
import { useAppState } from "@/lib/i18n";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { t, setCompanionOpen } = useAppState();

  const items = [
    { href: "/", bn: "প্রচ্ছদ", en: "Home", icon: Home },
    { href: "/pandals", bn: "প্যান্ডেল", en: "Pandals", icon: MapPin },
    { href: "/routes", bn: "রুট", en: "Routes", icon: Route },
    { href: "/map", bn: "ম্যাপ", en: "Map", icon: Map },
    { href: "/food", bn: "ভোজন", en: "Food", icon: Utensils },
  ];

  return (
    <nav
      aria-label={t("মোবাইল দ্রুত নেভিগেশন", "Mobile Bottom Navigation")}
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FFF7E8]/95 backdrop-blur-lg border-t border-[#C9983A]/50 shadow-[0_-8px_24px_-10px_rgba(34,3,9,0.28)] px-1 py-1.5 flex items-center justify-around no-print"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center justify-center px-2 py-1 rounded-xl min-w-[52px] transition-colors ${
              active ? "text-[#B81D24] bg-[#B81D24]/10 font-bold" : "text-[#2B1B17]/75"
            }`}
          >
            <Icon className="w-4 h-4" />
            <span className="text-[10px] mt-0.5 leading-none">{t(item.bn, item.en)}</span>
          </Link>
        );
      })}
      <button
        type="button"
        onClick={() => setCompanionOpen(true)}
        className="flex flex-col items-center justify-center px-2 py-1 rounded-xl min-w-[52px] text-[#781525] bg-[#C9983A]/18 font-bold"
      >
        <Sparkles className="w-4 h-4 text-[#B81D24]" />
        <span className="text-[10px] mt-0.5 leading-none">{t("সঙ্গী", "Guide")}</span>
      </button>
    </nav>
  );
}
