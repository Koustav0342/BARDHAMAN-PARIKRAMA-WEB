"use client";

import React, { useEffect, useState } from "react";
import { Calendar, Clock, Sparkles, Info } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import { AlpanaDivider } from "@/components/Motifs";
import type { PujaDay } from "@/types";

interface ScheduleResponse {
  year: number;
  bengali_year: string;
  panjika_system: string;
  verification_note_bn: string;
  verification_note_en: string;
  days: PujaDay[];
}

export default function SchedulePage() {
  const { t } = useAppState();
  const [data, setData] = useState<ScheduleResponse | null>(null);
  const [selectedKey, setSelectedKey] = useState<string>("ashtami");

  useEffect(() => {
    apiFetch<ScheduleResponse>("/api/v1/schedule").then(setData).catch(() => {});
  }, []);

  const selectedDay = data?.days.find((d) => d.day_key === selectedKey) || data?.days[0];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-widest text-[#C8102E]">
          {data ? `${data.bengali_year} • ${data.panjika_system}` : "শারদীয়া ১৪৩৩"}
        </span>
        <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[#781525]">
          {t("দুর্গাপুজো ২০২৬ সময়সূচি ও নির্ঘণ্ট", "Durga Puja 2026 Calendar & Timings")}
        </h1>
      </div>

      {data && (
        <div className="rounded-2xl bg-[#FFF1D9] border border-[#D7A441]/60 p-4 flex items-start gap-3 text-xs sm:text-sm text-[#30201C]/85">
          <Info className="w-5 h-5 text-[#781525] shrink-0 mt-0.5" />
          <p>{t(data.verification_note_bn, data.verification_note_en)}</p>
        </div>
      )}

      {/* Horizontal Day Selector */}
      {data && (
        <div className="flex gap-2.5 overflow-x-auto pb-2">
          {data.days.map((d) => {
            const active = d.day_key === selectedDay?.day_key;
            return (
              <button
                key={d.day_key}
                type="button"
                onClick={() => setSelectedKey(d.day_key)}
                className={`shrink-0 px-5 py-3.5 rounded-2xl border text-left transition-all ${
                  active
                    ? "bg-[#781525] text-[#FFF7E8] border-[#D7A441] shadow-lg"
                    : "bg-[#FFF1D9]/80 text-[#30201C] border-[#D7A441]/50 hover:bg-[#FFF1D9]"
                }`}
              >
                <p className="font-editorial font-bold text-base">{t(d.name_bn, d.name_en)}</p>
                <p className={`text-xs mt-0.5 ${active ? "text-[#E9C878]" : "text-[#30201C]/70"}`}>{d.date_iso}</p>
              </button>
            );
          })}
        </div>
      )}

      {/* Selected Day Card */}
      {selectedDay && (
        <div className="alpana-card rounded-3xl p-6 sm:p-10 space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#D7A441]/35 pb-6">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#C8102E]">
                <Calendar className="w-4 h-4" />
                <span>{t(selectedDay.date_bn, selectedDay.date_en)}</span>
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#781525]">
                {t(selectedDay.name_bn, selectedDay.name_en)}
              </h2>
              <p className="text-sm font-medium text-[#30201C]/80">
                {t(selectedDay.bengali_tithi_bn, selectedDay.bengali_tithi_en)}
              </p>
            </div>
            <span className="self-start px-3.5 py-1.5 rounded-full bg-[#420A15] text-[#E9C878] text-xs font-bold">
              {t("বিশুদ্ধ সিদ্ধান্ত পঞ্জিকা যাচাইকৃত", "Verified Panjika")}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-white border border-[#D7A441]/45 space-y-1">
              <p className="text-xs font-bold text-[#C8102E]">{t("পুষ্পাঞ্জলি", "Pushpanjali")}</p>
              <p className="text-sm font-medium text-[#30201C]">{t(selectedDay.pushpanjali_bn, selectedDay.pushpanjali_en)}</p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-[#D7A441]/45 space-y-1">
              <p className="text-xs font-bold text-[#C8102E]">{t("সন্ধিপূজা", "Sandhi Puja")}</p>
              <p className="text-sm font-medium text-[#30201C]">{t(selectedDay.sandhi_puja_bn, selectedDay.sandhi_puja_en)}</p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-[#D7A441]/45 space-y-1">
              <p className="text-xs font-bold text-[#C8102E]">{t("সন্ধ্যা আরতি ও অনুষ্ঠান", "Evening Aarti & Events")}</p>
              <p className="text-sm font-medium text-[#30201C]">
                {t(selectedDay.evening_aarti_bn, selectedDay.evening_aarti_en)}
              </p>
            </div>
          </div>

          <AlpanaDivider />

          {/* Ritual Timeline */}
          <div className="space-y-4">
            <h3 className="font-editorial text-xl font-bold text-[#781525] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#D7A441]" />
              <span>{t("দিনের আচার ও অনুষ্ঠানসূচি", "Ritual & Festival Timeline")}</span>
            </h3>
            <div className="space-y-3 border-l-2 border-[#D7A441] pl-5 ml-2">
              {selectedDay.rituals.map((r) => (
                <div key={r.id} className="relative bg-white/85 rounded-2xl p-4 border border-[#D7A441]/40">
                  <span className="absolute -left-[29px] top-5 w-3.5 h-3.5 rounded-full bg-[#C8102E] border-2 border-[#FFF7E8]" />
                  <p className="text-xs font-bold text-[#C8102E] inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{t(r.time_bn, r.time_en)}</span>
                  </p>
                  <h4 className="font-editorial text-lg font-bold text-[#781525] mt-1">
                    {t(r.title_bn, r.title_en)}
                  </h4>
                  <p className="text-sm text-[#30201C]/85 mt-1">{t(r.description_bn, r.description_en)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
