"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Compass,
  Crown,
  ExternalLink,
  History,
  Landmark,
  MapPin,
  Search,
  Sparkles,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import {
  AlpanaDivider,
  AlponaMandalaWatermark,
  CornerAlpona,
  SectionOrnament,
} from "@/components/Motifs";
import { QuoteCarousel } from "@/components/QuoteCarousel";

interface HistoryChapter {
  id: string;
  era_bn: string;
  era_en: string;
  title_bn: string;
  title_en: string;
  summary_bn: string;
  summary_en: string;
  image_url: string;
  image_attribution: string;
  body_bn: string[];
  body_en: string[];
  source_title: string;
  source_url: string;
}

interface DynastyEntry {
  period: string;
  name_bn: string;
  name_en: string;
  milestone_bn: string;
  milestone_en: string;
}

interface WonderFact {
  title_bn: string;
  title_en: string;
  detail_bn: string;
  detail_en: string;
}

interface AzEntry {
  letter: string;
  title_bn: string;
  title_en: string;
  summary_bn: string;
  summary_en: string;
  link: string;
}

interface HistoryPayload {
  title_bn: string;
  title_en: string;
  subtitle_bn: string;
  subtitle_en: string;
  chapters: HistoryChapter[];
  dynasty: DynastyEntry[];
  did_you_know: WonderFact[];
  az_index: AzEntry[];
}

type SectionTab = "all" | "chapters" | "dynasty" | "az" | "facts";

export default function HistoryPage() {
  const { t, lang } = useAppState();
  const [data, setData] = useState<HistoryPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<SectionTab>("all");
  const [selectedLetter, setSelectedLetter] = useState<string>("ALL");
  const [azQuery, setAzQuery] = useState<string>("");

  useEffect(() => {
    apiFetch<HistoryPayload>("/api/v1/history")
      .then((res) => setData(res))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load history"));
  }, []);

  const filteredAz = useMemo(() => {
    if (!data) return [];
    const q = azQuery.trim().toLowerCase();
    return data.az_index.filter((item) => {
      if (selectedLetter !== "ALL" && item.letter !== selectedLetter) return false;
      if (!q) return true;
      return (
        item.letter.toLowerCase().includes(q) ||
        item.title_bn.toLowerCase().includes(q) ||
        item.title_en.toLowerCase().includes(q) ||
        item.summary_bn.toLowerCase().includes(q) ||
        item.summary_en.toLowerCase().includes(q)
      );
    });
  }, [data, selectedLetter, azQuery]);

  const showChapters = activeTab === "all" || activeTab === "chapters";
  const showDynasty = activeTab === "all" || activeTab === "dynasty";
  const showFacts = activeTab === "all" || activeTab === "facts";
  const showAz = activeTab === "all" || activeTab === "az";

  return (
    <div className="space-y-12 pb-12">
      {/* Regal Museum Header */}
      <section className="hero-velvet text-[#FFF7E8] relative overflow-hidden">
        <AlponaMandalaWatermark className="w-[460px] h-[460px] -right-24 -top-24 text-[#E9C878] opacity-15" />
        <AlponaMandalaWatermark className="w-[340px] h-[340px] -left-24 -bottom-24 text-[#E9C878] opacity-10" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="max-w-4xl space-y-5"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#D7A441]/20 border border-[#D7A441]/50 text-[#E9C878] text-xs font-semibold tracking-wide">
              <History className="w-3.5 h-3.5" />
              <span>
                {t(
                  "সংগ্রাহক সংস্করণ • ২৫০০ বছরের প্রামাণিক আখ্যান (A–Z)",
                  "Collector's Heritage Chronicle • 2,500+ Years A–Z"
                )}
              </span>
            </div>

            <h1 className="font-editorial text-3xl sm:text-5xl lg:text-6xl font-bold leading-tight text-[#FFF7E8]">
              {data
                ? lang === "bn"
                  ? data.title_bn
                  : data.title_en
                : t(
                    "বর্ধমান: ২৫০০ বছরের অজানা ও গৌরবময় ইতিহাস (A–Z)",
                    "Bardhaman: 2,500 Years of Living Heritage (A–Z)"
                  )}
            </h1>

            <p className="text-base sm:text-lg text-[#FFF1D9]/90 leading-relaxed max-w-3xl">
              {data
                ? lang === "bn"
                  ? data.subtitle_bn
                  : data.subtitle_en
                : t(
                    "অস্তিকগ্রাম ও বর্ধমান ভুক্তি থেকে মুঘল দরবার, ৩৫০ বছরের রাজবংশ, বিপ্লবী মনীষা ও শারদীয়া—এক শহরে মহাকাব্যের সব অধ্যায়।",
                    "From ancient Astikagrama and Bardhamana Bhukti to Mughal shrines, Burdwan Raj, freedom fighters, and royal Durga Puja."
                  )}
            </p>

            {/* Key Verified Milestones Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="rounded-2xl bg-black/25 border border-[#D7A441]/35 px-4 py-3">
                <p className="text-xl sm:text-2xl font-bold text-[#E9C878]">২৫০০+</p>
                <p className="text-xs text-[#FFF1D9]/80">
                  {t("বছরের নথিভুক্ত জনপদ (কল্পসূত্র)", "Years Documented (Kalpasutra)")}
                </p>
              </div>
              <div className="rounded-2xl bg-black/25 border border-[#D7A441]/35 px-4 py-3">
                <p className="text-xl sm:text-2xl font-bold text-[#E9C878]">১৭০২ / ১৭৮৮</p>
                <p className="text-xs text-[#FFF1D9]/80">
                  {t("সর্বমঙ্গলা ও ১০৮ শিব মন্দির", "Sarbamangala & 108 Shiva Shrines")}
                </p>
              </div>
              <div className="rounded-2xl bg-black/25 border border-[#D7A441]/35 px-4 py-3">
                <p className="text-xl sm:text-2xl font-bold text-[#E9C878]">১৮৫৫ / ১৯০৪</p>
                <p className="text-xs text-[#FFF1D9]/80">
                  {t("রেলপথ আগমন ও সীতাভোগ-মিহিদানা", "1855 Railway & 1904 GI Sweets")}
                </p>
              </div>
              <div className="rounded-2xl bg-black/25 border border-[#D7A441]/35 px-4 py-3">
                <p className="text-xl sm:text-2xl font-bold text-[#E9C878]">A – Z (২৬)</p>
                <p className="text-xs text-[#FFF1D9]/80">
                  {t("সম্পূর্ণ বর্ণানুক্রমিক বিশ্বকোষ", "Full 26-Letter Encyclopedia")}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Interactive Section Filter Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-6 relative z-20">
        <div className="royal-plaque rounded-2xl p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "all", bn: "সম্পূর্ণ প্রদর্শনী", en: "All Chapters", icon: BookOpen },
                { id: "chapters", bn: "৬ যুগের কালপঞ্জি", en: "6 Historical Eras", icon: Landmark },
                { id: "dynasty", bn: "বর্ধমান রাজবংশ", en: "Burdwan Raj (1657–1941)", icon: Crown },
                { id: "az", bn: "A–Z বিশ্বকোষ (২৬)", en: "A–Z Index (26)", icon: Compass },
                { id: "facts", bn: "অবাক করা তথ্য", en: "Did You Know?", icon: Sparkles },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-all ${
                    active
                      ? "bg-[#781525] text-[#FFF7E8] shadow-md"
                      : "bg-[#FFF7E8] text-[#781525] border border-[#D7A441]/40 hover:bg-[#FFF1D9]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t(tab.bn, tab.en)}</span>
                </button>
              );
            })}
          </div>

          <Link
            href="/map"
            className="px-4 py-2 rounded-xl bg-[#C8102E] text-white text-xs sm:text-sm font-semibold hover:bg-[#9B0B22] inline-flex items-center gap-1.5 transition-colors"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>{t("মানচিত্রে ঐতিহাসিক স্থান দেখুন", "View Heritage on Map")}</span>
          </Link>
        </div>
      </section>

      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="p-6 rounded-2xl bg-[#FFF1D9] border border-[#C8102E]/40 text-center text-[#781525]">
            {error}
          </div>
        </div>
      )}

      {!data && !error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-56 rounded-3xl bg-[#FFF1D9] animate-pulse border border-[#D7A441]/30" />
          ))}
        </div>
      )}

      {/* 1. Six Historical Eras */}
      {data && showChapters && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <span className="text-xs font-bold uppercase tracking-widest text-[#C8102E]">
                  {t("যুগ থেকে যুগান্তরে", "Chronicle of the Ages")}
                </span>
                <SectionOrnament className="w-24 h-3" />
              </div>
              <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#781525]">
                {t("বর্ধমানের ছয় মহাকাব্যিক অধ্যায়", "Six Epic Chapters of Bardhaman")}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#30201C]/75 max-w-md">
              {t(
                "প্রতিটি অধ্যায় জেলা নথি, তাম্রশাসন ও প্রামাণিক ইতিহাসগ্রন্থের ভিত্তিতে সংকলিত।",
                "Every chapter is grounded in district archives, copperplate inscriptions, and documented history."
              )}
            </p>
          </div>

          <div className="space-y-8">
            {data.chapters.map((ch, idx) => (
              <motion.article
                key={ch.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45 }}
                className="royal-plaque rounded-[28px] overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative"
              >
                <CornerAlpona className="w-14 h-14 top-2 right-2 text-[#D7A441] opacity-30 pointer-events-none" />
                <div
                  className={`lg:col-span-5 relative min-h-[260px] sm:min-h-[320px] ${
                    idx % 2 === 1 ? "lg:order-2" : ""
                  }`}
                >
                  <img
                    src={ch.image_url}
                    alt={lang === "bn" ? ch.title_bn : ch.title_en}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#420A15]/85 via-transparent to-transparent" />
                  <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#420A15]/90 border border-[#D7A441]/60 text-[#E9C878] text-xs font-bold">
                    {t(`অধ্যায় ০${idx + 1}`, `Chapter 0${idx + 1}`)} • {lang === "bn" ? ch.era_bn : ch.era_en}
                  </div>
                  <div className="absolute bottom-3 left-4 right-4 text-[11px] text-[#FFF7E8]/85">
                    📷 {ch.image_attribution}
                  </div>
                </div>

                <div className={`lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-4 ${idx % 2 === 1 ? "lg:order-1" : ""}`}>
                  <div className="space-y-3">
                    <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-[#781525] leading-snug">
                      {lang === "bn" ? ch.title_bn : ch.title_en}
                    </h3>
                    <p className="text-sm sm:text-base font-semibold text-[#C8102E] bg-[#FFF7E8] border-l-4 border-[#D7A441] px-4 py-2.5 rounded-r-xl">
                      {lang === "bn" ? ch.summary_bn : ch.summary_en}
                    </p>
                    <div className="space-y-3 text-sm sm:text-base text-[#30201C]/90 leading-relaxed">
                      {(lang === "bn" ? ch.body_bn : ch.body_en).map((para, pIdx) => (
                        <p key={pIdx}>{para}</p>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#D7A441]/30 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-[#781525]/80 font-medium">
                      {t("তথ্যসূত্র:", "Source:")} {ch.source_title}
                    </span>
                    <a
                      href={ch.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#C8102E] font-semibold hover:underline"
                    >
                      <span>{t("মূল নথি দেখুন", "View Reference")}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </section>
      )}

      {/* 2. Burdwan Raj Dynasty Timeline */}
      {data && showDynasty && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="rounded-[32px] bg-gradient-to-br from-[#420A15] via-[#5A0E1C] to-[#781525] text-[#FFF7E8] p-6 sm:p-10 border border-[#D7A441]/50 shadow-xl relative overflow-hidden">
            <AlponaMandalaWatermark className="w-72 h-72 -right-12 -bottom-12 text-[#E9C878] opacity-15" />
            <div className="relative z-10 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#E9C878]">
                    <Crown className="w-4 h-4" />
                    {t("১৬৫৭ – ১৯৪১ রাজবংশ পরম্পরা", "Royal Lineage 1657 – 1941")}
                  </span>
                  <h2 className="font-editorial text-2xl sm:text-4xl font-bold mt-1">
                    {t("বর্ধমান রাজবংশ: শহরের রূপকার যাঁরা", "Architects of Burdwan Raj")}
                  </h2>
                </div>
                <Link
                  href="/tourist-places"
                  className="px-4 py-2 rounded-xl bg-[#D7A441] text-[#420A15] text-xs sm:text-sm font-bold hover:bg-[#E9C878] inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto"
                >
                  <span>{t("রাজবাড়ি ও মন্দির দর্শন", "Explore Royal Shrines")}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.dynasty.map((ruler, i) => (
                  <div
                    key={ruler.period}
                    className="rounded-2xl bg-black/25 border border-[#D7A441]/35 p-5 hover:border-[#E9C878] transition-colors flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#D7A441]/25 text-[#E9C878] text-xs font-bold">
                          {ruler.period}
                        </span>
                        <span className="text-xs text-[#FFF1D9]/60 font-semibold">
                          #{i + 1}
                        </span>
                      </div>
                      <h3 className="font-editorial text-lg sm:text-xl font-bold text-[#FFF7E8]">
                        {lang === "bn" ? ruler.name_bn : ruler.name_en}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm text-[#FFF1D9]/85 leading-relaxed">
                      {lang === "bn" ? ruler.milestone_bn : ruler.milestone_en}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. Did You Know? Wonders */}
      {data && showFacts && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <span className="text-xs font-bold uppercase tracking-widest text-[#C8102E]">
                {t("অজানা রত্নভাণ্ডার", "Verified Historical Wonders")}
              </span>
              <SectionOrnament className="w-24 h-3" />
            </div>
            <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#781525]">
              {t("আপনি কি জানতেন? বর্ধমানের ৬ বিস্ময়", "Did You Know? 6 True Wonders of Bardhaman")}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {data.did_you_know.map((fact, idx) => (
              <div
                key={idx}
                className="royal-plaque rounded-2xl p-6 space-y-2.5 border-t-4 border-t-[#C8102E]"
              >
                <div className="flex items-center justify-between">
                  <span className="w-8 h-8 rounded-full bg-[#781525] text-[#E9C878] text-xs font-bold inline-flex items-center justify-center">
                    ০{idx + 1}
                  </span>
                  <Sparkles className="w-4 h-4 text-[#D7A441]" />
                </div>
                <h3 className="font-editorial text-lg font-bold text-[#781525]">
                  {lang === "bn" ? fact.title_bn : fact.title_en}
                </h3>
                <p className="text-sm text-[#30201C]/85 leading-relaxed">
                  {lang === "bn" ? fact.detail_bn : fact.detail_en}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. Interactive A-Z Encyclopedia (26 Letters) */}
      {data && showAz && (
        <section id="az-encyclopedia" className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <span className="text-xs font-bold uppercase tracking-widest text-[#C8102E]">
                  {t("বর্ণানুক্রমিক সংকলন (A থেকে Z)", "Complete A–Z Encyclopaedia")}
                </span>
                <SectionOrnament className="w-24 h-3" />
              </div>
              <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#781525]">
                {t("A থেকে Z — ২৬ অক্ষরে সম্পূর্ণ বর্ধমান", "Bardhaman A to Z — 26 Living Stories")}
              </h2>
            </div>

            <div className="relative w-full lg:w-80">
              <Search className="w-4 h-4 text-[#781525]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={azQuery}
                onChange={(e) => setAzQuery(e.target.value)}
                placeholder={t("অক্ষর বা বিষয় খুঁজুন (যেমন: সীতাভোগ, রাজবাড়ি)...", "Search A–Z topic (e.g. Curzon, Sitabhog)...")}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#D7A441]/50 text-sm text-[#30201C] focus:outline-none focus:ring-2 focus:ring-[#781525]"
              />
            </div>
          </div>

          {/* Clickable A-Z Letter Jump Bar */}
          <div className="royal-plaque rounded-2xl p-3 flex flex-wrap gap-1.5">
            <button
              onClick={() => setSelectedLetter("ALL")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                selectedLetter === "ALL"
                  ? "bg-[#781525] text-[#FFF7E8]"
                  : "bg-[#FFF7E8] text-[#781525] border border-[#D7A441]/40 hover:bg-[#FFF1D9]"
              }`}
            >
              {t("সব (২৬)", "ALL (26)")}
            </button>
            {data.az_index.map((entry) => {
              const active = selectedLetter === entry.letter;
              return (
                <button
                  key={entry.letter}
                  onClick={() => setSelectedLetter(entry.letter)}
                  className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors ${
                    active
                      ? "bg-[#C8102E] text-white shadow"
                      : "bg-[#FFF7E8] text-[#781525] border border-[#D7A441]/35 hover:bg-[#FFF1D9]"
                  }`}
                >
                  {entry.letter}
                </button>
              );
            })}
          </div>

          {filteredAz.length === 0 ? (
            <div className="royal-plaque rounded-2xl p-8 text-center text-sm text-[#781525]">
              {t("আপনার খোঁজ অনুযায়ী কোনো A–Z ভুক্তি পাওয়া যায়নি।", "No matching A–Z history entry found.")}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredAz.map((entry) => (
                <div
                  key={entry.letter}
                  className="royal-plaque rounded-2xl p-5 flex flex-col justify-between gap-4 hover:shadow-lg hover:-translate-y-0.5 transition-all"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start gap-3">
                      <span className="shrink-0 w-11 h-11 rounded-2xl bg-gradient-to-br from-[#781525] to-[#420A15] text-[#E9C878] font-editorial text-xl font-bold inline-flex items-center justify-center border border-[#D7A441]/60 shadow-sm">
                        {entry.letter}
                      </span>
                      <h3 className="font-editorial text-base sm:text-lg font-bold text-[#781525] leading-snug pt-0.5">
                        {lang === "bn" ? entry.title_bn : entry.title_en}
                      </h3>
                    </div>
                    <p className="text-sm text-[#30201C]/85 leading-relaxed">
                      {lang === "bn" ? entry.summary_bn : entry.summary_en}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-[#D7A441]/25 flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-[#781525]/70">
                      {t("সরাসরি দেখুন", "Explore Related")}
                    </span>
                    <Link
                      href={entry.link}
                      className="text-xs font-bold text-[#C8102E] hover:underline inline-flex items-center gap-1"
                    >
                      <span>{t("গাইডে যান", "Open Guide")}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <AlpanaDivider />

      {/* Bottom CTA + Quote Carousel */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="rounded-3xl bg-[#FFF1D9] border border-[#D7A441]/50 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h3 className="font-editorial text-xl sm:text-2xl font-bold text-[#781525]">
              {t(
                "ইতিহাস তো পড়া হলো — এবার বর্ধমানের পথে বেরোবেন নাকি?",
                "Ready to walk through Bardhaman's living heritage?"
              )}
            </h3>
            <p className="text-sm text-[#30201C]/80">
              {t(
                "সর্বমঙ্গলা, ১০৮ শিব মন্দির, কার্জন গেট ও ৩০টি পুজো প্যান্ডেলের লাইভ GPS রুট প্ল্যানার খুলুন।",
                "Launch the live GPS map & short-route planner covering Sarbamangala, 108 Shiva Temples, Curzon Gate & 30 pandals."
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/tourist-places"
              className="px-4 py-2.5 rounded-xl bg-[#781525] text-[#FFF7E8] text-sm font-semibold hover:bg-[#420A15] transition-colors"
            >
              {t("মন্দির ও ভ্রমণ কেন্দ্র", "Temples & Places")}
            </Link>
            <Link
              href="/routes"
              className="px-4 py-2.5 rounded-xl bg-[#C8102E] text-white text-sm font-semibold hover:bg-[#9B0B22] transition-colors"
            >
              {t("স্মার্ট রুট প্ল্যানার →", "Smart Route Planner →")}
            </Link>
          </div>
        </div>

        <QuoteCarousel />
      </section>
    </div>
  );
}
