"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  Award,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  GraduationCap,
  HeartPulse,
  Info,
  Landmark,
  MapPin,
  Phone,
  Search,
  Shield,
  Users,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import { AlponaMandalaWatermark, SectionOrnament } from "@/components/Motifs";
import peopleBundled from "@/data/people/people_directory.json";

const LeafletMap = dynamic(() => import("@/components/InteractiveMap").then((m) => m.InteractiveMap), {
  ssr: false,
  loading: () => <div className="h-[420px] rounded-3xl bg-[#FFF1D9] animate-pulse" />,
});

interface PersonProfile {
  slug: string;
  category: "elected" | "district_admin" | "police" | "municipal" | "bdo" | "institutions" | string;
  category_bn: string;
  category_en: string;
  name_bn: string;
  name_en: string;
  designation_bn: string;
  designation_en: string;
  party?: string;
  jurisdiction_bn: string;
  jurisdiction_en: string;
  education?: string;
  term_start?: string;
  bio_bn?: string;
  bio_en?: string;
  responsibilities_bn?: string;
  responsibilities_en?: string;
  office_address?: string;
  contact?: string;
  source_title: string;
  source_url: string;
  verification_status: string;
  last_verified: string;
  latitude: number;
  longitude: number;
  portrait_url: string | null;
}

interface Initiative {
  id: string;
  area_bn: string;
  area_en: string;
  title_bn: string;
  title_en: string;
  location_bn: string;
  location_en: string;
  reported_date_bn: string;
  reported_date_en: string;
  status: string;
  status_label_bn: string;
  status_label_en: string;
  summary_bn: string;
  summary_en: string;
  source_title: string;
  source_url: string;
  context_image_url: string;
  context_caption_bn: string;
  context_caption_en: string;
}

interface FeaturedMla {
  slug: string;
  heading_bn: string;
  heading_en: string;
  name_bn: string;
  name_en: string;
  constituency_bn: string;
  constituency_en: string;
  party_bn: string;
  party_en: string;
  designation_bn: string;
  designation_en: string;
  portrait_url: string | null;
  portrait_status_bn: string;
  portrait_status_en: string;
  intro_bn: string;
  intro_en: string;
  last_verified: string;
  official_sources: Array<{ title: string; url: string; type: string }>;
  initiatives: Initiative[];
}

function initials(name: string): string {
  const parts = name.replace(/\(.*?\)/g, "").trim().split(/\s+/);
  return parts
    .filter((w) => w.length > 0 && !/^(smt\.|shri|dr\.|ms\.)$/i.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

function statusPill(status: string, t: (bn: string, en: string) => string) {
  switch (status) {
    case "completed_verified":
      return { cls: "bg-[#0F766E] text-white", label: t("সম্পন্ন ও যাচাইকৃত", "Completed & Verified") };
    case "work_initiated":
      return { cls: "bg-[#B81D24] text-white", label: t("কাজ / উদ্যোগ শুরু", "Work Initiated / Reported") };
    case "under_discussion":
      return { cls: "bg-[#C9983A] text-[#220309]", label: t("আলোচনাধীন", "Under Discussion") };
    default:
      return { cls: "bg-[#161B33] text-[#FFF7E8]", label: t("প্রস্তাবিত / ঘোষিত", "Announced / Proposed") };
  }
}

export default function PeoplePage() {
  const { t, lang } = useAppState();
  const [featured, setFeatured] = useState<FeaturedMla>(peopleBundled.featured_mla_development as FeaturedMla);
  const [profiles, setProfiles] = useState<PersonProfile[]>(peopleBundled.profiles as PersonProfile[]);
  const [catTab, setCatTab] = useState<string>("all");
  const [partyFilter, setPartyFilter] = useState<string>("all");
  const [query, setQuery] = useState<string>("");

  useEffect(() => {
    apiFetch<{ featured_mla_development: FeaturedMla; profiles: PersonProfile[] }>("/api/v1/people")
      .then((res) => {
        if (res.featured_mla_development) setFeatured(res.featured_mla_development);
        if (res.profiles?.length) setProfiles(res.profiles);
      })
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return profiles.filter((p) => {
      if (catTab !== "all" && p.category !== catTab) return false;
      if (partyFilter !== "all" && (p.party || "").toLowerCase() !== partyFilter.toLowerCase()) return false;
      if (q) {
        const hay = `${p.name_bn} ${p.name_en} ${p.designation_bn} ${p.designation_en} ${p.jurisdiction_bn} ${p.jurisdiction_en} ${p.party || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [profiles, catTab, partyFilter, query]);

  const bdoMapItems = useMemo(
    () =>
      profiles
        .filter((p) => p.category === "bdo")
        .map((p) => ({
          slug: p.slug,
          place_group: "travel_place",
          name_bn: p.name_bn,
          name_en: p.name_en,
          category_bn: p.jurisdiction_bn,
          category_en: p.jurisdiction_en,
          established_bn: "BDO Office",
          established_en: "Block HQ",
          locality_bn: p.office_address || p.jurisdiction_bn,
          locality_en: p.office_address || p.jurisdiction_en,
          latitude: p.latitude,
          longitude: p.longitude,
          description_bn: p.designation_bn,
          description_en: p.designation_en,
          image_url: null,
          image_attribution: null,
        })),
    [profiles]
  );

  const bhatarMla = profiles.find((p) => p.slug === "soumen-karfa");

  return (
    <div className="space-y-12 pb-14">
      {/* Header */}
      <section className="hero-velvet text-[#FFF7E8] relative overflow-hidden border-b-2 border-[#C9983A]">
        <AlponaMandalaWatermark className="w-[460px] h-[460px] absolute -right-24 -top-24 text-[#E9C878] opacity-15 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 relative z-10 space-y-4">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#C9983A]/20 border border-[#C9983A]/55 text-[#E9C878] text-xs font-semibold">
            <Users className="w-3.5 h-3.5" />
            <span>{t("স্বাধীন নাগরিক ও প্রশাসনিক ডিরেক্টরি", "Independent Public Representatives & Governance Archive")}</span>
          </span>
          <h1 className="font-editorial text-3xl sm:text-5xl font-bold leading-tight">
            {t(peopleBundled.title_bn, peopleBundled.title_en)}
          </h1>
          <p className="text-base sm:text-lg text-[#FFF1D9]/90 max-w-3xl leading-relaxed">
            {t(peopleBundled.subtitle_bn, peopleBundled.subtitle_en)}
          </p>
        </div>
      </section>

      {/* Neutrality & Independent Portal Disclaimer */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-6 relative z-20">
        <div className="royal-plaque rounded-2xl p-4 flex items-start gap-3 text-xs sm:text-sm text-[#2B1B17]/85">
          <Info className="w-5 h-5 text-[#B81D24] shrink-0 mt-0.5" />
          <p>{t(peopleBundled.disclaimer_bn, peopleBundled.disclaimer_en)}</p>
        </div>
      </section>

      {/* PREMIUM MLA PROFILE & DEVELOPMENT SHOWCASE — BARDHAMAN DAKSHIN (AC 260) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="rounded-[32px] overflow-hidden bg-gradient-to-br from-[#220309] via-[#4A0A17] to-[#781525] text-[#FFF7E8] border-2 border-[#C9983A]/70 shadow-2xl relative">
          <AlponaMandalaWatermark className="w-80 h-80 absolute -bottom-16 -left-16 text-[#E9C878] opacity-10 pointer-events-none" />
          <div className="relative z-10 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Portrait Frame */}
            <div className="lg:col-span-4 flex flex-col items-center text-center space-y-3">
              <div className="w-48 h-56 sm:w-56 sm:h-64 rounded-3xl border-2 border-[#C9983A] bg-gradient-to-b from-[#781525]/70 to-[#1E0308] shadow-2xl flex flex-col items-center justify-center relative overflow-hidden">
                {featured.portrait_url ? (
                  <img
                    src={featured.portrait_url}
                    alt={featured.name_en}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="p-5 flex flex-col items-center justify-center">
                    <div className="w-24 h-24 rounded-full bg-[#C9983A]/20 border-2 border-[#E9C878] flex items-center justify-center font-editorial text-3xl font-bold text-[#E9C878]">
                      MB
                    </div>
                    <p className="text-[11px] text-[#E9C878]/90 mt-3 leading-snug">
                      {t(featured.portrait_status_bn, featured.portrait_status_en)}
                    </p>
                    <Link
                      href="/admin"
                      className="mt-2 text-[10px] underline text-[#FFF1D9]/80 hover:text-[#E9C878]"
                    >
                      {t("অ্যাডমিন প্যানেলে ছবি আপলোড", "Upload Official Portrait via Admin")}
                    </Link>
                  </div>
                )}
              </div>
              <span className="px-3 py-1 rounded-full bg-black/35 border border-[#C9983A]/50 text-[11px] text-[#E9C878] font-semibold">
                AC No. 260 • West Bengal
              </span>
            </div>

            {/* Info & Sources */}
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#C9983A] text-[#220309] text-xs font-bold">
                  {t(featured.heading_bn, featured.heading_en)}
                </span>
                <span className="px-3 py-1 rounded-full bg-white/10 border border-[#C9983A]/45 text-xs font-semibold text-[#FFF7E8]">
                  {t(featured.party_bn, featured.party_en)}
                </span>
              </div>

              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#FFF7E8]">
                {t(featured.name_bn, featured.name_en)}
              </h2>

              <p className="text-sm font-semibold text-[#E9C878]">
                {t(featured.constituency_bn, featured.constituency_en)} • {t(featured.designation_bn, featured.designation_en)}
              </p>

              <p className="text-sm sm:text-base text-[#FFF1D9]/90 leading-relaxed">
                {t(featured.intro_bn, featured.intro_en)}
              </p>

              <div className="pt-2 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#E9C878]">
                  {t("প্রামাণ্য সরকারি ও সংবাদ সূত্র (Verified Records)", "Verified Public Sources & Press Coverage")}
                </p>
                <div className="flex flex-wrap gap-2">
                  {featured.official_sources.map((src) => (
                    <a
                      key={src.url}
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-black/30 hover:bg-black/50 border border-[#C9983A]/45 text-xs text-[#FFF7E8] inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>{src.title}</span>
                      <ExternalLink className="w-3 h-3 text-[#E9C878]" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* DEVELOPMENT & CIVIC INITIATIVES TIMELINE + 5-STAGE STATUS TRACKER */}
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <span className="text-xs font-bold uppercase tracking-widest text-[#B81D24]">
                  {t("তথ্যভিত্তিক নাগরিক প্রতিবেদন", "Neutral Public Initiative Tracker")}
                </span>
                <SectionOrnament className="w-24 h-3" />
              </div>
              <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#781525]">
                {t("বর্ধমানের উন্নয়ন ও নাগরিক উদ্যোগ", "Bardhaman Civic Priorities & Development Tracker")}
              </h2>
            </div>

            {/* 5-Stage Status Tracker Legend */}
            <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
              <span className="px-2.5 py-1 rounded-full bg-[#161B33] text-[#FFF7E8]">{t("প্রস্তাবিত", "Announced / Proposed")}</span>
              <span className="px-2.5 py-1 rounded-full bg-[#C9983A] text-[#220309]">{t("আলোচনাধীন", "Under Discussion")}</span>
              <span className="px-2.5 py-1 rounded-full bg-[#B81D24] text-white">{t("কাজ শুরু", "Work Initiated")}</span>
              <span className="px-2.5 py-1 rounded-full bg-[#781525] text-[#E9C878]">{t("চলমান", "In Progress")}</span>
              <span className="px-2.5 py-1 rounded-full bg-[#0F766E] text-white">{t("সম্পন্ন (যাচাইকৃত)", "Completed (Verified)")}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {featured.initiatives.map((init) => {
              const pill = statusPill(init.status, t);
              return (
                <article key={init.id} className="royal-plaque rounded-3xl overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className="relative h-44 bg-[#220309]">
                      <img
                        src={init.context_image_url}
                        alt={t(init.title_bn, init.title_en)}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#220309]/85 via-black/15 to-transparent" />
                      <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold ${pill.cls}`}>
                        {t(init.status_label_bn, init.status_label_en)}
                      </span>
                      <span className="absolute bottom-2.5 left-3 right-3 text-[10px] text-[#FFF7E8]/85">
                        {t(init.context_caption_bn, init.context_caption_en)}
                      </span>
                    </div>

                    <div className="p-5 space-y-2.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#B81D24]">
                        {t(init.area_bn, init.area_en)}
                      </p>
                      <h3 className="font-editorial text-xl font-bold text-[#781525] leading-snug">
                        {t(init.title_bn, init.title_en)}
                      </h3>
                      <p className="text-xs text-[#2B1B17]/75 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#781525] shrink-0" />
                        <span>
                          {t(init.location_bn, init.location_en)} • {t(init.reported_date_bn, init.reported_date_en)}
                        </span>
                      </p>
                      <p className="text-sm text-[#2B1B17]/90 leading-relaxed">{t(init.summary_bn, init.summary_en)}</p>
                    </div>
                  </div>

                  <div className="px-5 pb-4 pt-2 border-t border-[#C9983A]/30 flex items-center justify-between text-xs">
                    <span className="font-medium text-[#781525]/80">
                      {t("সূত্র:", "Source:")} {init.source_title}
                    </span>
                    <a
                      href={init.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-[#B81D24] hover:underline inline-flex items-center gap-1"
                    >
                      <span>{t("প্রতিবেদন পড়ুন", "Read Report")}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SPECIAL SPOTLIGHT: BHATAR MLA SOUMEN KARFA + POLICE / ADMIN HIGHLIGHTS */}
      {bhatarMla && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="alpana-card rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 border-l-4 border-l-[#781525]">
            <div className="flex items-center gap-4">
              <div className="w-16 h-20 rounded-2xl bg-[#781525] text-[#E9C878] font-editorial text-2xl font-bold flex items-center justify-center shrink-0 overflow-hidden border border-[#C9983A]/60">
                {bhatarMla.portrait_url ? (
                  <img src={bhatarMla.portrait_url} alt={bhatarMla.name_en} className="w-full h-full object-cover object-top" />
                ) : (
                  "SK"
                )}
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap gap-2 items-center">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#B81D24] text-white text-[10px] font-bold">
                    {t("ভাতার বিধানসভা — আসন ২৬৭", "Bhatar — AC 267")}
                  </span>
                  <span className="text-[11px] font-semibold text-[#781525]/80">
                    BJP • {t("কার্যকাল: ৪ মে ২০২৬", "Term Start: 4 May 2026")}
                  </span>
                </div>
                <h3 className="font-editorial text-xl sm:text-2xl font-bold text-[#781525]">
                  {t(bhatarMla.name_bn, bhatarMla.name_en)}
                </h3>
                <p className="text-xs sm:text-sm text-[#2B1B17]/80">{t(bhatarMla.bio_bn, bhatarMla.bio_en)}</p>
              </div>
            </div>
            <Link
              href={`/people/${bhatarMla.slug}`}
              className="shrink-0 px-4 py-2.5 rounded-xl bg-[#781525] text-[#FFF7E8] text-xs font-bold hover:bg-[#220309] transition-colors"
            >
              {t("পূর্ণ প্রোফাইল দেখুন →", "View Full Profile →")}
            </Link>
          </div>
        </section>
      )}

      {/* COMPLETE DIRECTORY: 16 MLAs, MPs, DM/ADM/SDO, POLICE & 23 BDO BLOCKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#B81D24]">
              {t("সম্পূর্ণ পূর্ব বর্ধমান ডিরেক্টরি", "Verified District Directory")}
            </span>
            <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#781525] mt-1">
              {t("জনপ্রতিনিধি, জেলা শাসন, পুলিশ ও ২৩টি ব্লক (BDO)", "MLAs, MPs, District Admin, Police & All 23 BDOs")}
            </h2>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="royal-plaque rounded-2xl p-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "all", bn: `সব (${profiles.length})`, en: `All (${profiles.length})`, icon: Users },
              { id: "elected", bn: "জনপ্রতিনিধি (১৬ MLA ও ২ MP)", en: "MLAs & MPs (18)", icon: Award },
              { id: "district_admin", bn: "জেলা প্রশাসন (DM/ADM/SDO)", en: "District Admin", icon: Landmark },
              { id: "police", bn: "পুলিশ ও IPS", en: "Police & IPS", icon: Shield },
              { id: "bdo", bn: "২৩টি ব্লক (BDO)", en: "All 23 BDOs", icon: MapPin },
              { id: "municipal", bn: "পৌরসভা", en: "Municipality", icon: Building2 },
              { id: "institutions", bn: "স্বাস্থ্য ও শিক্ষা", en: "Health & Edu", icon: HeartPulse },
            ].map((tabItem) => {
              const Icon = tabItem.icon;
              return (
                <button
                  key={tabItem.id}
                  type="button"
                  onClick={() => setCatTab(tabItem.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-all ${
                    catTab === tabItem.id
                      ? "bg-[#781525] text-[#FFF7E8] shadow"
                      : "bg-[#FFF7E8] text-[#781525] border border-[#C9983A]/45"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t(tabItem.bn, tabItem.en)}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#781525] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("নাম, আসন, ব্লক বা পদবি দিয়ে খুঁজুন (যেমন: বর্ধমান-১, ভাতার, DM)...", "Search by name, AC, block, or designation...")}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm focus:outline-none focus:border-[#781525]"
              />
            </div>

            {(catTab === "all" || catTab === "elected") && (
              <select
                value={partyFilter}
                onChange={(e) => setPartyFilter(e.target.value)}
                aria-label="Filter by party"
                className="px-3.5 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-xs font-semibold text-[#781525]"
              >
                <option value="all">{t("সব রাজনৈতিক দল (নিরপেক্ষ সূচি)", "All Parties (Neutral)")}</option>
                <option value="BJP">Bharatiya Janata Party (BJP)</option>
                <option value="AITC">All India Trinamool Congress (AITC)</option>
              </select>
            )}
          </div>
        </div>

        {/* District Distinction Notice for BDO / Police Tabs */}
        {(catTab === "bdo" || catTab === "police") && (
          <div className="rounded-2xl bg-[#FFF1D9] border border-[#C9983A]/60 p-4 text-xs sm:text-sm text-[#781525] space-y-1">
            <p className="font-bold">
              {catTab === "bdo"
                ? t(
                    "পূর্ব বর্ধমানের সরকারি ২৩টি ব্লকের তালিকা (purbabardhaman.nic.in): কাঁকসা ব্লক পশ্চিম বর্ধমান জেলার অধীন, পূর্ব বর্ধমানের নয়।",
                    "Official 23 CD Blocks of Purba Bardhaman (Note: Kanksa CD Block belongs to Paschim Bardhaman district, not Purba Bardhaman)."
                  )
                : t(
                    "জরুরি হেল্পলাইন (পূর্ব বর্ধমান জেলা পুলিশ): ১১২ (Emergency) • ১০৯১ (মহিলা সুরক্ষা) • ১৯৩০ (সাইবার ক্রাইম) • ০৩৪২-২৬৬২৪৯৫ (পুলিশ কন্ট্রোল)।",
                    "Purba Bardhaman Police Helplines: 112 (Emergency) • 1091 (Women Helpline) • 1930 (Cyber Crime) • 0342-2662495 (Control). Separate from Asansol–Durgapur Commissionerate."
                  )}
            </p>
          </div>
        )}

        {/* Profile Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((p) => (
            <article key={p.slug} className="alpana-card rounded-3xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-[#781525]/10 text-[#781525] text-[10px] font-bold">
                    {t(p.category_bn, p.category_en)}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold inline-flex items-center gap-1 ${
                      p.verification_status === "officially_verified"
                        ? "bg-[#0F766E]/15 text-[#0F766E]"
                        : "bg-[#C9983A]/25 text-[#781525]"
                    }`}
                  >
                    {p.verification_status === "officially_verified" ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <Clock className="w-3 h-3" />
                    )}
                    <span>
                      {p.verification_status === "officially_verified"
                        ? t("সরকারি সূত্র যাচাইকৃত", "Verified")
                        : t("লাইভ বদলি যাচাই সাপেক্ষ", "Verify Live Posting")}
                    </span>
                  </span>
                </div>

                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#781525] to-[#220309] text-[#E9C878] font-editorial text-lg font-bold flex items-center justify-center shrink-0 border border-[#C9983A]/60">
                    {p.portrait_url ? (
                      <img src={p.portrait_url} alt={p.name_en} className="w-full h-full object-cover object-top rounded-2xl" />
                    ) : (
                      initials(p.name_en)
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-editorial text-lg font-bold text-[#781525] leading-snug">
                      {t(p.name_bn, p.name_en)}
                    </h3>
                    <p className="text-xs font-semibold text-[#B81D24]">{t(p.designation_bn, p.designation_en)}</p>
                  </div>
                </div>

                <p className="text-xs text-[#2B1B17]/80 flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#781525] shrink-0 mt-0.5" />
                  <span>
                    {t(p.jurisdiction_bn, p.jurisdiction_en)}
                    {p.party && ` • ${p.party}`}
                  </span>
                </p>

                {p.education && (
                  <p className="text-[11px] text-[#2B1B17]/75 flex items-start gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-[#C9983A] shrink-0 mt-0.5" />
                    <span>{p.education}</span>
                  </p>
                )}

                {p.contact && (
                  <p className="text-[11px] font-medium text-[#781525] flex items-start gap-1.5">
                    <Phone className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{p.contact}</span>
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-[#C9983A]/25 flex items-center justify-between gap-2 text-xs">
                <span className="text-[10px] text-[#2B1B17]/60">
                  {t("যাচাই:", "Verified:")} {p.last_verified}
                </span>
                <div className="flex items-center gap-2">
                  <a
                    href={p.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-semibold text-[#781525]/80 hover:underline inline-flex items-center gap-0.5"
                  >
                    <span>{t("সূত্র", "Source")}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <Link
                    href={`/people/${p.slug}`}
                    className="px-3 py-1.5 rounded-xl bg-[#781525] text-[#FFF7E8] text-xs font-semibold hover:bg-[#220309] transition-colors"
                  >
                    {t("প্রোফাইল →", "View Profile →")}
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* All 23 Block Headquarters Map */}
        {(catTab === "bdo" || catTab === "all") && (
          <div className="alpana-card rounded-3xl p-5 sm:p-6 space-y-3 mt-8">
            <div>
              <h3 className="font-editorial text-xl font-bold text-[#781525]">
                {t("পূর্ব বর্ধমান জেলার ২৩টি ব্লক সদর (BDO) মানচিত্র", "Map of All 23 Purba Bardhaman Block Headquarters")}
              </h3>
              <p className="text-xs text-[#2B1B17]/75">
                {t(
                  "সদর উত্তর (৭), সদর দক্ষিণ (৬), কালনা (৫) ও কাটোয়া (৫)—মোট ২৩টি সমষ্টি উন্নয়ন ব্লক।",
                  "Sadar North (7), Sadar South (6), Kalna (5), and Katwa (5) subdivisions."
                )}
              </p>
            </div>
            <LeafletMap pandals={[]} touristPlaces={bdoMapItems} heightClass="h-[440px]" />
          </div>
        )}
      </section>
    </div>
  );
}
