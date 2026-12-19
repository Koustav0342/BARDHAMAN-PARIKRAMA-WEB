"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, Calendar, Clock } from "lucide-react";
import { useAppState } from "@/lib/i18n";

const TO_BN_DIGIT: Record<string, string> = {
  "0": "০", "1": "১", "2": "২", "3": "৩", "4": "৪",
  "5": "৫", "6": "৬", "7": "৭", "8": "৮", "9": "৯",
};
const toBn = (n: number) => String(Math.max(0, n)).padStart(2, "0").replace(/\d/g, (d) => TO_BN_DIGIT[d] || d);

const PUJA_WINDOWS = [
  { start: "2026-10-17T00:00:00+05:30", end: "2026-10-17T23:59:59+05:30", bn: "আজ শুভ মহাষষ্ঠী! (১ কার্তিক ১৪৩৩)", en: "Today is Maha Shashthi!" },
  { start: "2026-10-18T00:00:00+05:30", end: "2026-10-18T23:59:59+05:30", bn: "আজ শুভ মহাসপ্তমী! (২ কার্তিক ১৪৩৩)", en: "Today is Maha Saptami!" },
  { start: "2026-10-19T00:00:00+05:30", end: "2026-10-19T23:59:59+05:30", bn: "আজ শুভ মহাষ্টমী ও সন্ধিপূজা! (৩ কার্তিক ১৪৩৩)", en: "Today is Maha Ashtami!" },
  { start: "2026-10-20T00:00:00+05:30", end: "2026-10-20T23:59:59+05:30", bn: "আজ শুভ মহানবমী! (৪ কার্তিক ১৪৩৩)", en: "Today is Maha Navami!" },
  { start: "2026-10-21T00:00:00+05:30", end: "2026-10-21T23:59:59+05:30", bn: "আজ শুভ বিজয়া দশমী! আসছে বছর আবার হবে।", en: "Shubho Vijaya Dashami!" },
];

const SHASHTHI_TARGET = new Date("2026-10-17T06:00:00+05:30").getTime();

export function FestivalCountdown() {
  const { t, visitedPandalIds } = useAppState();
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    setNowMs(Date.now());
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const activeDay =
    nowMs !== null
      ? PUJA_WINDOWS.find((w) => nowMs >= new Date(w.start).getTime() && nowMs <= new Date(w.end).getTime())
      : null;

  const diffSec = nowMs !== null ? Math.max(0, Math.floor((SHASHTHI_TARGET - nowMs) / 1000)) : 0;
  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;

  return (
    <div className="royal-plaque rounded-[28px] p-5 sm:p-6 flex flex-col lg:flex-row items-center justify-between gap-5">
      <div className="flex items-center gap-3.5 text-center lg:text-left">
        <span className="w-11 h-11 rounded-2xl bg-[#781525] text-[#E9C878] flex items-center justify-center shrink-0 shadow-md">
          <Clock className="w-5 h-5" />
        </span>
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#C8102E] inline-flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            {t("শারদীয়া ১৪৩৩ ক্ষণগণনা", "Sharadiya 1433 Countdown")}
          </span>
          <h3 className="font-editorial text-xl sm:text-2xl font-bold text-[#781525]">
            {activeDay
              ? t(activeDay.bn, activeDay.en)
              : nowMs !== null && nowMs > new Date("2026-10-21T23:59:59+05:30").getTime()
              ? t("আসছে বছর আবার হবে! • স্মৃতিতে শারদীয়া ২০২৬", "Relive Sharadiya 2026 Memories • Next Year Awaits!")
              : t("মহাষষ্ঠী ২০২৬ (১৭ অক্টোবর) শুরু হতে বাকি", "Countdown to Maha Shashthi (Oct 17, 2026)")}
          </h3>
        </div>
      </div>

      {!activeDay && nowMs !== null && nowMs <= SHASHTHI_TARGET && (
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {[
            { val: toBn(days), enVal: String(days).padStart(2, "0"), bn: "দিন", en: "Days" },
            { val: toBn(hours), enVal: String(hours).padStart(2, "0"), bn: "ঘণ্টা", en: "Hrs" },
            { val: toBn(mins), enVal: String(mins).padStart(2, "0"), bn: "মিনিট", en: "Mins" },
            { val: toBn(secs), enVal: String(secs).padStart(2, "0"), bn: "সেকেন্ড", en: "Secs" },
          ].map((u) => (
            <div
              key={u.en}
              className="px-3 sm:px-4 py-2 rounded-2xl bg-[#420A15] text-[#FFF7E8] border border-[#D7A441]/55 text-center min-w-[64px]"
            >
              <p className="font-editorial text-lg sm:text-2xl font-bold text-[#E9C878] tabular-nums">
                {t(u.val, u.enVal)}
              </p>
              <p className="text-[10px] font-semibold uppercase opacity-80">{t(u.bn, u.en)}</p>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <Link
          href="/pandals"
          className="px-4 py-2 rounded-xl bg-[#FFF1D9] border border-[#D7A441] text-[#781525] text-xs font-bold hover:bg-[#781525] hover:text-[#FFF7E8] transition-colors"
        >
          {t(
            `আমার পরিক্রমা: ${visitedPandalIds.length}/৩০ প্যান্ডেল দেখা`,
            `Visited: ${visitedPandalIds.length}/30 Pandals`
          )}
        </Link>
        <Link
          href="/greeting-card"
          className="px-4 py-2 rounded-xl bg-[#C8102E] hover:bg-[#781525] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-sm"
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>{t("শুভেচ্ছা কার্ড বানান", "Make Puja E-Card")}</span>
        </Link>
      </div>
    </div>
  );
}
