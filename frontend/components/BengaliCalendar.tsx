"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Calendar, Sparkles, Clock, ArrowRight } from "lucide-react";
import { useAppState } from "@/lib/i18n";
import type { PujaDay } from "@/types";

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
function toBn(n: number): string {
  return String(n)
    .split("")
    .map((ch) => BN_DIGITS[Number(ch)] ?? ch)
    .join("");
}

// October 2026 starts on Thursday (Sun=0 .. Thu=4)
// Oct 1–16 = 14–29 Ashwin 1433; Oct 17–31 = 1–15 Kartik 1433
interface CalCell {
  gregorianDay: number;
  bnDay: number;
  bnMonth_bn: string;
  bnMonth_en: string;
  pujaKey?: string;
  pujaLabel_bn?: string;
  pujaLabel_en?: string;
}

const PUJA_MAP: Record<number, { key: string; bn: string; en: string }> = {
  10: { key: "mahalaya", bn: "মহালয়া", en: "Mahalaya" },
  16: { key: "shashthi", bn: "পঞ্চমী / ষষ্ঠী", en: "Panchami" },
  17: { key: "shashthi", bn: "মহাষষ্ঠী", en: "Shashthi" },
  18: { key: "saptami", bn: "মহাসপ্তমী", en: "Saptami" },
  19: { key: "ashtami", bn: "মহাষ্টমী", en: "Ashtami" },
  20: { key: "navami", bn: "মহানবমী", en: "Navami" },
  21: { key: "dashami", bn: "বিজয়া দশমী", en: "Dashami" },
};

const OCTOBER_2026_CELLS: CalCell[] = Array.from({ length: 31 }, (_, idx) => {
  const g = idx + 1;
  const isAshwin = g <= 16;
  const bnDay = isAshwin ? g + 13 : g - 16;
  const puja = PUJA_MAP[g];
  return {
    gregorianDay: g,
    bnDay,
    bnMonth_bn: isAshwin ? "আশ্বিন" : "কার্তিক",
    bnMonth_en: isAshwin ? "Ashwin" : "Kartik",
    pujaKey: puja?.key,
    pujaLabel_bn: puja?.bn,
    pujaLabel_en: puja?.en,
  };
});

const WEEKDAYS_BN = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"];
const WEEKDAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function BengaliCalendar({ days }: { days: PujaDay[] }) {
  const { lang, t } = useAppState();
  const [selectedGregDay, setSelectedGregDay] = useState<number>(19); // Default Maha Ashtami (Oct 19 / 3 Kartik 1433)

  const selectedCell = OCTOBER_2026_CELLS[selectedGregDay - 1];
  const matchedPujaDay = days.find((d) => d.day_key === selectedCell.pujaKey) || null;

  return (
    <div className="alpana-card rounded-3xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
      {/* Left 7-col Traditional Bengali Calendar Grid */}
      <div className="lg:col-span-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D7A441]/40 pb-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#C8102E]">
              {t("১৪৩৩ বঙ্গাব্দ • বিশুদ্ধ সিদ্ধান্ত পঞ্জিকা", "1433 Bangabda • Bisuddha Siddhanta Panjika")}
            </span>
            <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-[#781525]">
              {t("আশ্বিন – কার্তিক ১৪৩৩ | অক্টোবর ২০২৬", "Ashwin – Kartik 1433 | October 2026")}
            </h3>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#420A15] text-[#E9C878] text-xs font-bold inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            <span>{t("শারদ ক্যালেন্ডার", "Puja Calendar")}</span>
          </span>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-bold">
          {(lang === "bn" ? WEEKDAYS_BN : WEEKDAYS_EN).map((w, i) => (
            <div
              key={w}
              className={`py-1.5 rounded-lg ${
                i === 0 ? "text-[#C8102E] bg-[#C8102E]/10" : "text-[#781525] bg-[#FFF1D9]/70"
              }`}
            >
              {w}
            </div>
          ))}
        </div>

        {/* Calendar Grid (Oct 1, 2026 = Thursday -> 4 leading empty slots) */}
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={`empty-${i}`} className="h-14 sm:h-16 rounded-xl bg-white/25" />
          ))}

          {OCTOBER_2026_CELLS.map((cell) => {
            const isSelected = cell.gregorianDay === selectedGregDay;
            const isPuja = Boolean(cell.pujaKey);
            return (
              <button
                key={cell.gregorianDay}
                type="button"
                onClick={() => setSelectedGregDay(cell.gregorianDay)}
                className={`h-14 sm:h-16 p-1.5 rounded-xl border text-left flex flex-col justify-between transition-all ${
                  isSelected
                    ? "bg-[#781525] text-[#FFF7E8] border-[#D7A441] shadow-lg scale-[1.03]"
                    : isPuja
                    ? "bg-[#C8102E]/12 border-[#C8102E]/50 text-[#781525] hover:bg-[#C8102E]/20"
                    : "bg-white/75 border-[#D7A441]/30 text-[#30201C] hover:bg-[#FFF1D9]"
                }`}
              >
                <div className="flex items-start justify-between w-full leading-none">
                  <span className="font-editorial font-bold text-sm sm:text-base">
                    {lang === "bn" ? toBn(cell.bnDay) : cell.bnDay}
                  </span>
                  <span className={`text-[10px] ${isSelected ? "text-[#E9C878]" : "text-[#30201C]/55"}`}>
                    {cell.gregorianDay}
                  </span>
                </div>
                <div className="leading-none truncate w-full">
                  {cell.pujaLabel_bn ? (
                    <span
                      className={`text-[9px] sm:text-[10px] font-bold block truncate ${
                        isSelected ? "text-[#E9C878]" : "text-[#C8102E]"
                      }`}
                    >
                      {t(cell.pujaLabel_bn, cell.pujaLabel_en)}
                    </span>
                  ) : (
                    <span className={`text-[9px] opacity-65 hidden sm:block`}>
                      {t(cell.bnMonth_bn, cell.bnMonth_en)}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Selected Day Panjika Detail Card */}
      <div className="lg:col-span-5 burgundy-modal-surface text-[#FFF7E8] rounded-3xl p-6 flex flex-col justify-between gap-5">
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#D7A441]/30 pb-3">
            <div>
              <p className="text-xs font-bold text-[#E9C878]">
                {t(
                  `${toBn(selectedCell.bnDay)} ${selectedCell.bnMonth_bn} ১৪৩৩ বঙ্গাব্দ`,
                  `${selectedCell.bnDay} ${selectedCell.bnMonth_en} 1433 BS`
                )}
              </p>
              <h4 className="font-editorial text-2xl font-bold mt-0.5">
                {selectedCell.pujaLabel_bn
                  ? t(selectedCell.pujaLabel_bn, selectedCell.pujaLabel_en)
                  : t(`${toBn(selectedCell.gregorianDay)} অক্টোবর ২০২৬`, `October ${selectedCell.gregorianDay}, 2026`)}
              </h4>
            </div>
            <Sparkles className="w-6 h-6 text-[#E9C878]" />
          </div>

          {matchedPujaDay ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="p-3 rounded-2xl bg-white/8 border border-[#D7A441]/25">
                <p className="text-[#E9C878] font-bold text-xs">{t("তিথি ও তারিখ", "Tithi & Date")}</p>
                <p className="mt-0.5">{t(matchedPujaDay.bengali_tithi_bn, matchedPujaDay.bengali_tithi_en)}</p>
              </div>
              <div className="p-3 rounded-2xl bg-white/8 border border-[#D7A441]/25">
                <p className="text-[#E9C878] font-bold text-xs">{t("পুষ্পাঞ্জলি", "Pushpanjali")}</p>
                <p className="mt-0.5">{t(matchedPujaDay.pushpanjali_bn, matchedPujaDay.pushpanjali_en)}</p>
              </div>
              <div className="p-3 rounded-2xl bg-white/8 border border-[#D7A441]/25">
                <p className="text-[#E9C878] font-bold text-xs">{t("সন্ধিপূজা ও আরতি", "Sandhi Puja & Aarti")}</p>
                <p className="mt-0.5">
                  {matchedPujaDay.sandhi_puja_bn !== "প্রযোজ্য নয়"
                    ? `${t(matchedPujaDay.sandhi_puja_bn, matchedPujaDay.sandhi_puja_en)} • `
                    : ""}
                  {t(matchedPujaDay.evening_aarti_bn, matchedPujaDay.evening_aarti_en)}
                </p>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-white/8 border border-[#D7A441]/25 space-y-2 text-sm text-[#FFF1D9]/90">
              <p className="flex items-center gap-2 text-[#E9C878] font-semibold">
                <Clock className="w-4 h-4" />
                <span>
                  {t(
                    `${toBn(selectedCell.gregorianDay)} অক্টোবর ২০২৬ (${toBn(selectedCell.bnDay)} ${selectedCell.bnMonth_bn})`,
                    `October ${selectedCell.gregorianDay}, 2026`
                  )}
                </span>
              </p>
              <p className="text-xs leading-relaxed">
                {t(
                  "লাল বা চিহ্নিত শারদ তারিখগুলিতে (১০ ও ১৭–২১ অক্টোবর) ক্লিক করে মহালয়া, মহাষষ্ঠী, মহাসপ্তমী, মহাষ্টমী, সন্ধিপূজা ও বিজয়া দশমীর তিথি দেখুন।",
                  "Click highlighted festival dates (Oct 10 and Oct 17–21) to inspect Mahalaya, Shashthi, Saptami, Ashtami, Sandhi Puja, and Dashami timings."
                )}
              </p>
            </div>
          )}
        </div>

        <Link
          href="/schedule"
          className="w-full py-3 px-4 rounded-2xl bg-[#C8102E] hover:bg-[#e11435] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-colors"
        >
          <span>{t("সম্পূর্ণ পুজোর নির্ঘণ্ট দেখুন", "View Full Ritual Timeline")}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
