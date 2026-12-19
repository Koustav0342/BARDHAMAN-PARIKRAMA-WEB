"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, ExternalLink } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import { AlpanaDivider } from "@/components/Motifs";
import { QuoteCarousel } from "@/components/QuoteCarousel";
import type { StoryItem } from "@/types";

export default function StoriesPage() {
  const { lang, t } = useAppState();
  const [stories, setStories] = useState<StoryItem[]>([]);

  useEffect(() => {
    apiFetch<StoryItem[]>("/api/v1/stories").then(setStories).catch(() => {});
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div className="space-y-2 text-center max-w-3xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-widest text-[#C8102E]">
          {t("শারদীয়া সাংস্কৃতিক নিবন্ধ", "Cultural Editorial Magazine")}
        </span>
        <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[#781525]">
          {t("পুজোর গল্প, বর্ধমানের কথা", "Stories of Puja, Chronicles of Bardhaman")}
        </h1>
        <p className="text-sm sm:text-base text-[#30201C]/80">
          {t(
            "রাজবাড়ির পটেশ্বরী পুজো, ১৭০২-এর সর্বমঙ্গলা মন্দির, ১৯০৪-এর সীতাভোগ-মিহিদানা ও বারোয়ারি উৎসবের প্রামাণ্য ইতিহাস।",
            "Researched cultural essays on Bardhaman Rajbari's Pateshwari Devi, the 1702 Sarbamangala Temple, 1904 Sitabhog-Mihidana, and local Barowari traditions."
          )}
        </p>
      </div>

      <QuoteCarousel />

      <div className="space-y-10">
        {stories.map((st, idx) => {
          const paragraphs = lang === "en" ? st.body_en : st.body_bn;
          return (
            <article key={st.slug} className="alpana-card rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              <div className={`lg:col-span-5 ${idx % 2 === 1 ? "lg:order-2" : ""}`}>
                <img
                  src={st.image_url}
                  alt={t(st.title_bn, st.title_en)}
                  className="w-full h-64 lg:h-full object-cover"
                />
              </div>
              <div className="lg:col-span-7 p-6 sm:p-8 space-y-4">
                <div className="flex items-center justify-between text-xs font-bold text-[#C8102E]">
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" />
                    {t(st.category_bn, st.category_en)}
                  </span>
                  <span className="text-[#30201C]/65">{t(st.read_time_bn, st.read_time_en)}</span>
                </div>

                <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#781525] leading-snug">
                  {t(st.title_bn, st.title_en)}
                </h2>
                <p className="text-sm font-semibold text-[#30201C]/75">{t(st.subtitle_bn, st.subtitle_en)}</p>

                <div className="space-y-3 text-sm sm:text-base text-[#30201C]/90 leading-relaxed">
                  {paragraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#D7A441]/30 flex flex-wrap items-center justify-between gap-2 text-xs text-[#30201C]/70">
                  <span>{st.image_attribution}</span>
                  {st.source_url && (
                    <a
                      href={st.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#781525] underline inline-flex items-center gap-1"
                    >
                      <span>{st.source_title || t("তথ্যসূত্র", "Source")}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="royal-plaque rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 bg-gradient-to-r from-[#420A15] to-[#781525] text-[#FFF7E8]">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-widest text-[#E9C878]">
            {t("বর্ধমান আর্কাইভ • A–Z", "Collector's Chronicle • A–Z")}
          </p>
          <h3 className="font-editorial text-xl sm:text-2xl font-bold">
            {t("বর্ধমানের ২৫০০ বছরের সম্পূর্ণ A–Z ইতিহাস পড়ুন", "Explore 2,500+ Years of Bardhaman History (A–Z)")}
          </h3>
        </div>
        <Link
          href="/history"
          className="shrink-0 px-5 py-2.5 rounded-xl bg-[#D7A441] text-[#420A15] text-sm font-bold hover:bg-[#E9C878] transition-colors"
        >
          {t("সম্পূর্ণ ইতিহাস খুলুন →", "Open A–Z History →")}
        </Link>
      </div>

      <AlpanaDivider />
    </div>
  );
}
