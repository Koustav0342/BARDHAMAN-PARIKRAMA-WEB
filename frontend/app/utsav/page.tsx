"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  Calendar,
  Compass,
  Info,
  Map as MapIcon,
  MapPin,
  Music,
  Search,
  Send,
  Sparkles,
  UploadCloud,
  Utensils,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import { AlponaMandalaWatermark, SectionOrnament } from "@/components/Motifs";
import utsavBundled from "@/data/utsav/utsav_melas.json";

const LeafletMap = dynamic(() => import("@/components/InteractiveMap").then((m) => m.InteractiveMap), {
  ssr: false,
  loading: () => <div className="h-[460px] rounded-3xl bg-[#FFF1D9] animate-pulse" />,
});

interface UtsavEvent {
  slug: string;
  scope: "town" | "district" | string;
  scope_bn: string;
  scope_en: string;
  name_bn: string;
  name_en: string;
  category: string;
  category_bn: string;
  category_en: string;
  month_num: number;
  month_bn: string;
  month_en: string;
  date_status: string;
  status_label_bn: string;
  status_label_en: string;
  venue_bn: string;
  venue_en: string;
  latitude: number;
  longitude: number;
  organizer_bn: string;
  organizer_en: string;
  intro_bn: string;
  intro_en: string;
  history_bn: string;
  history_en: string;
  image_url: string;
  image_attribution: string;
  source_title: string;
  source_url: string;
  distance_from_station_km?: number;
}

interface FolkItem {
  slug: string;
  title_bn: string;
  title_en: string;
  summary_bn: string;
  summary_en: string;
  image_url: string;
}

interface ApprovedSubmission {
  id: string;
  title: string;
  story: string;
  event_or_place: string;
  year?: string;
  contributor_name: string;
  attribution: string;
}

type ActiveTab = "all" | "town" | "district" | "calendar" | "folk" | "map" | "submit";

const MONTHS = [
  { num: 0, bn: "সব মাস", en: "All Months" },
  { num: 1, bn: "জানুয়ারি", en: "Jan" },
  { num: 2, bn: "ফেব্রুয়ারি", en: "Feb" },
  { num: 4, bn: "এপ্রিল (চৈত্র)", en: "Apr (Chaitra)" },
  { num: 7, bn: "জুলাই (আষাঢ়)", en: "Jul (Ashadh)" },
  { num: 8, bn: "আগস্ট (শ্রাবণ)", en: "Aug (Shravan)" },
  { num: 9, bn: "সেপ্টেম্বর (ভাদ্র)", en: "Sep (Bhadro)" },
  { num: 10, bn: "অক্টোবর (আশ্বিন)", en: "Oct (Ashwin)" },
  { num: 11, bn: "নভেম্বর (কার্তিক)", en: "Nov (Kartik)" },
  { num: 12, bn: "ডিসেম্বর", en: "Dec" },
];

export default function UtsavPage() {
  const { t, lang } = useAppState();
  const [events, setEvents] = useState<UtsavEvent[]>(utsavBundled.events as UtsavEvent[]);
  const [folk, setFolk] = useState<FolkItem[]>(utsavBundled.folk_culture as FolkItem[]);
  const [approvedCommunity, setApprovedCommunity] = useState<ApprovedSubmission[]>([]);
  const [tab, setTab] = useState<ActiveTab>("all");
  const [catFilter, setCatFilter] = useState<string>("all");
  const [monthFilter, setMonthFilter] = useState<number>(0);
  const [query, setQuery] = useState<string>("");

  // Community Submission state
  const [cTitle, setCTitle] = useState("");
  const [cPlace, setCPlace] = useState("");
  const [cYear, setCYear] = useState("");
  const [cName, setCName] = useState("");
  const [cStory, setCStory] = useState("");
  const [cPhoto, setCPhoto] = useState("");
  const [cConsent, setCConsent] = useState(false);
  const [cStatus, setCStatus] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch<{ events: UtsavEvent[]; folk_culture: FolkItem[]; community_approved?: ApprovedSubmission[] }>(
      "/api/v1/utsav"
    )
      .then((res) => {
        if (res.events?.length) setEvents(res.events);
        if (res.folk_culture?.length) setFolk(res.folk_culture);
        if (res.community_approved) setApprovedCommunity(res.community_approved);
      })
      .catch(() => {});
  }, []);

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter((ev) => {
      if (tab === "town" && ev.scope !== "town") return false;
      if (tab === "district" && ev.scope !== "district") return false;
      if (catFilter !== "all" && ev.category !== catFilter) return false;
      if (monthFilter !== 0 && ev.month_num !== monthFilter) return false;
      if (q) {
        const hay = `${ev.name_bn} ${ev.name_en} ${ev.venue_bn} ${ev.venue_en} ${ev.category_bn} ${ev.category_en}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [events, tab, catFilter, monthFilter, query]);

  const mapPlaces = useMemo(
    () =>
      filteredEvents.map((ev) => ({
        slug: ev.slug,
        place_group: ev.scope === "town" ? "travel_place" : "temple_thakurbari",
        name_bn: ev.name_bn,
        name_en: ev.name_en,
        category_bn: `${ev.category_bn} (${ev.scope_bn})`,
        category_en: `${ev.category_en} (${ev.scope_en})`,
        established_bn: ev.month_bn,
        established_en: ev.month_en,
        locality_bn: ev.venue_bn,
        locality_en: ev.venue_en,
        latitude: ev.latitude,
        longitude: ev.longitude,
        description_bn: ev.intro_bn,
        description_en: ev.intro_en,
        image_url: ev.image_url,
        image_attribution: ev.image_attribution,
      })),
    [filteredEvents]
  );

  const handleSubmitArchive = async (e: React.FormEvent) => {
    e.preventDefault();
    setCStatus(null);
    setSubmitting(true);
    try {
      const res = await apiFetch<{ message_bn: string; message_en: string }>("/api/v1/community-archive", {
        method: "POST",
        body: JSON.stringify({
          title: cTitle,
          event_or_place: cPlace || "Bardhaman Fair / Heritage",
          year: cYear,
          contributor_name: cName,
          story: cStory,
          photo_url: cPhoto,
          consent_copyright: cConsent,
        }),
      });
      setCStatus(lang === "en" ? res.message_en : res.message_bn);
      setCTitle("");
      setCPlace("");
      setCYear("");
      setCStory("");
      setCPhoto("");
      setCConsent(false);
    } catch (err) {
      setCStatus(err instanceof Error ? err.message : t("জমা করতে সমস্যা হয়েছে।", "Submission error."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-10 pb-12">
      {/* Hero */}
      <section className="hero-velvet text-[#FFF7E8] relative overflow-hidden border-b-2 border-[#C9983A]">
        <AlponaMandalaWatermark className="w-[440px] h-[440px] absolute -right-20 -top-20 text-[#E9C878] opacity-15 pointer-events-none animate-mandala-slow" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 relative z-10 space-y-5">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#C9983A]/20 border border-[#C9983A]/55 text-[#E9C878] text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t("সারা বছরের সাংস্কৃতিক পঞ্জিকা • শহর ও জেলা", "Year-Round Cultural Museum • Town & District")}</span>
          </span>
          <h1 className="font-editorial text-3xl sm:text-5xl font-bold leading-tight">
            {t(utsavBundled.title_bn, utsavBundled.title_en)}
          </h1>
          <p className="text-base sm:text-lg text-[#FFF1D9]/90 max-w-3xl leading-relaxed">
            {t(utsavBundled.subtitle_bn, utsavBundled.subtitle_en)}
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/food"
              className="px-4 py-2.5 rounded-xl bg-[#C9983A] text-[#220309] font-bold text-xs sm:text-sm inline-flex items-center gap-2 hover:bg-[#E9C878] transition-colors"
            >
              <Utensils className="w-4 h-4" />
              <span>{t("বর্ধমানের স্বাদ, বর্ধমানের গর্ব", "Bardhaman Food Heritage")}</span>
            </Link>
            <Link
              href="/history"
              className="px-4 py-2.5 rounded-xl bg-white/10 border border-[#C9983A]/50 text-[#FFF7E8] font-semibold text-xs sm:text-sm inline-flex items-center gap-2 hover:bg-white/20 transition-colors"
            >
              <Compass className="w-4 h-4 text-[#E9C878]" />
              <span>{t("২৫০০ বছরের A–Z ইতিহাস", "2,500-Year Heritage Explorer")}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Verification Note */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-6 relative z-20 space-y-4">
        <div className="royal-plaque rounded-2xl p-4 flex items-start gap-3 text-xs sm:text-sm text-[#2B1B17]/85">
          <Info className="w-5 h-5 text-[#781525] shrink-0 mt-0.5" />
          <p>{t(utsavBundled.verification_note_bn, utsavBundled.verification_note_en)}</p>
        </div>

        {/* Section Mode Tabs */}
        <div className="royal-plaque rounded-2xl p-3 flex flex-wrap gap-2">
          {(
            [
              { id: "all", bn: `সব উৎসব ও মেলা (${events.length})`, en: `All Events (${events.length})`, icon: Sparkles },
              { id: "town", bn: "বর্ধমান শহরের উৎসব", en: "Town Festivals", icon: MapPin },
              { id: "district", bn: "জেলার গ্রামীণ মেলা (৬)", en: "District Rural Fairs", icon: Compass },
              { id: "calendar", bn: "বার্ষিক ক্যালেন্ডার", en: "Year-Round Calendar", icon: Calendar },
              { id: "folk", bn: "লোকসংস্কৃতি (৬)", en: "Folk Culture", icon: Music },
              { id: "map", bn: "উৎসব মানচিত্র", en: "Festival Map", icon: MapIcon },
              { id: "submit", bn: "স্মৃতি জমা দিন", en: "Community Archive", icon: UploadCloud },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-all ${
                  tab === item.id
                    ? "bg-[#781525] text-[#FFF7E8] shadow"
                    : "bg-[#FFF7E8] text-[#781525] border border-[#C9983A]/45 hover:bg-[#FFF1D9]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t(item.bn, item.en)}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Content */}
      {(tab === "all" || tab === "town" || tab === "district" || tab === "calendar") && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          {/* Filters */}
          <div className="alpana-card rounded-2xl p-4 space-y-3">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#781525] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t("উৎসব, মেলা বা এলাকার নাম দিয়ে খুঁজুন (যেমন: মাটি উৎসব, দধিয়া)...", "Search festival, fair or venue...")}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm focus:outline-none focus:border-[#781525]"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "all", bn: "সব ধরন", en: "All Types" },
                  { id: "cultural", bn: "সাংস্কৃতিক", en: "Cultural" },
                  { id: "religious", bn: "ধর্মীয়", en: "Religious" },
                  { id: "food", bn: "খাদ্য উৎসব", en: "Food" },
                  { id: "flower", bn: "ফুল মেলা", en: "Flower" },
                  { id: "agricultural", bn: "কৃষি (মাটি)", en: "Agriculture" },
                  { id: "rural_fair", bn: "গ্রামীণ মেলা", en: "Rural Fair" },
                ].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCatFilter(c.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      catFilter === c.id
                        ? "bg-[#B81D24] text-white border-[#B81D24]"
                        : "bg-white text-[#2B1B17] border-[#C9983A]/45"
                    }`}
                  >
                    {t(c.bn, c.en)}
                  </button>
                ))}
              </div>
            </div>

            {/* Month Bar */}
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {MONTHS.map((m) => (
                <button
                  key={m.num}
                  type="button"
                  onClick={() => setMonthFilter(m.num)}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                    monthFilter === m.num
                      ? "bg-[#781525] text-[#FFF7E8] border-[#781525]"
                      : "bg-[#FFF7E8] text-[#781525] border-[#C9983A]/40"
                  }`}
                >
                  {t(m.bn, m.en)}
                </button>
              ))}
            </div>
          </div>

          {tab === "district" && (
            <div className="rounded-2xl bg-[#FFF1D9] border border-[#C9983A]/55 p-4 text-xs sm:text-sm text-[#781525] font-medium">
              {t(
                "দ্রষ্টব্য: নিচের গ্রামীণ মেলাগুলি পূর্ব বর্ধমান জেলার মঙ্গলকোট, আউশগ্রাম, কাটোয়া, কালনা ও কেতুগ্রাম ব্লকে অবস্থিত — এগুলি বর্ধমান শহরের ভেতরে নয়।",
                "Note: These documented rural fairs take place in Purba Bardhaman district blocks (Mangalkote, Ausgram, Katwa, Kalna, Ketugram) outside Bardhaman town."
              )}
            </div>
          )}

          {filteredEvents.length === 0 ? (
            <div className="alpana-card rounded-3xl p-10 text-center text-sm text-[#781525]">
              {t("নির্বাচিত ফিল্টারে কোনো উৎসব বা মেলা পাওয়া যায়নি।", "No events match your current filters.")}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEvents.map((ev) => (
                <Link
                  key={ev.slug}
                  href={`/utsav/${ev.slug}`}
                  className="alpana-card rounded-3xl overflow-hidden flex flex-col justify-between group hover:-translate-y-1 transition-all"
                >
                  <div>
                    <div className="relative h-48 bg-[#220309] overflow-hidden">
                      <img
                        src={ev.image_url}
                        alt={t(ev.name_bn, ev.name_en)}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#220309]/85 via-transparent to-transparent" />
                      <span
                        className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          ev.scope === "town" ? "bg-[#C9983A] text-[#220309]" : "bg-[#161B33] text-[#FFF7E8]"
                        }`}
                      >
                        {t(ev.scope_bn, ev.scope_en)}
                      </span>
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#FFF7E8]/92 text-[#781525]">
                        {t(ev.month_bn, ev.month_en)}
                      </span>
                    </div>

                    <div className="p-5 space-y-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#B81D24]">
                        {t(ev.category_bn, ev.category_en)}
                      </p>
                      <h3 className="font-editorial text-xl font-bold text-[#781525] leading-snug">
                        {t(ev.name_bn, ev.name_en)}
                      </h3>
                      <p className="text-xs text-[#2B1B17]/75 flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#781525] shrink-0 mt-0.5" />
                        <span>{t(ev.venue_bn, ev.venue_en)}</span>
                      </p>
                      <p className="text-sm text-[#2B1B17]/88 leading-relaxed line-clamp-3">
                        {t(ev.intro_bn, ev.intro_en)}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-4 pt-2 border-t border-[#C9983A]/25 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-[#781525]/80 font-medium line-clamp-1 pr-2">
                      {t(ev.status_label_bn, ev.status_label_en)}
                    </span>
                    <span className="shrink-0 font-bold text-[#B81D24] group-hover:underline">
                      {t("বিস্তারিত →", "Details →")}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Folk Culture Section */}
      {(tab === "folk" || tab === "all") && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <span className="text-xs font-bold uppercase tracking-widest text-[#B81D24]">
                {t("লোকসংস্কৃতি ও কারুশিল্প", "Folk Culture & Living Craft")}
              </span>
              <SectionOrnament className="w-24 h-3" />
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#781525]">
              {t("বাউল, কীর্তন, ধামসা-মাদল ও রাঢ় বাংলার লোকঐতিহ্য", "Folk Music, Dance & Artisans of Bardhaman")}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {folk.map((item) => (
              <div key={item.slug} className="alpana-card rounded-2xl overflow-hidden flex flex-col">
                <img
                  src={item.image_url}
                  alt={t(item.title_bn, item.title_en)}
                  className="w-full h-40 object-cover"
                  loading="lazy"
                />
                <div className="p-5 space-y-2 flex-1">
                  <h3 className="font-editorial text-lg font-bold text-[#781525]">
                    {t(item.title_bn, item.title_en)}
                  </h3>
                  <p className="text-sm text-[#2B1B17]/85 leading-relaxed">{t(item.summary_bn, item.summary_en)}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Interactive Map Tab */}
      {tab === "map" && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
          <div className="alpana-card rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-[#781525]">
                  {t("বর্ধমান শহর ও পূর্ব বর্ধমান জেলা উৎসব মানচিত্র", "Festival & Fair District Map")}
                </h2>
                <p className="text-xs text-[#2B1B17]/75">
                  {t(
                    "বর্ধমান শহরের মেলা (টিল/সোনালি পিন) এবং জেলার গ্রামীণ মেলা (মেরুন পিন) জুম আউট করে দেখুন।",
                    "Zoom out to explore rural fairs across Mangalkote, Ausgram, Katwa, Kalna & Ketugram alongside town events."
                  )}
                </p>
              </div>
            </div>
            <LeafletMap pandals={[]} touristPlaces={mapPlaces} heightClass="h-[520px]" />
          </div>
        </section>
      )}

      {/* Community Cultural Archive Form */}
      {(tab === "submit" || tab === "all") && (
        <section className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="royal-plaque rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-widest text-[#B81D24]">
                {t("নাগরিক সাংস্কৃতিক সংগ্রহশালা", "Community Cultural Archive")}
              </span>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#781525]">
                {t("বর্ধমানের পুরোনো মেলা, স্মৃতি বা ঐতিহ্যের কথা জমা দিন", "Share Mela Memories or Historical Notes")}
              </h2>
              <p className="text-xs sm:text-sm text-[#2B1B17]/80">
                {t(
                  "সমস্ত তথ্য অ্যাডমিন যাচাইকরণের সারিতে (Moderation Queue) জমা হয় এবং যাচাই ছাড়া স্বয়ংক্রিয়ভাবে প্রকাশিত হয় না।",
                  "All submissions enter a moderation queue and are published only after verification and copyright review."
                )}
              </p>
            </div>

            {approvedCommunity.length > 0 && (
              <div className="space-y-2 pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#781525]">
                  {t("যাচাইকৃত নাগরিক সংযোজন", "Verified Community Contributions")}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {approvedCommunity.map((sub) => (
                    <div key={sub.id} className="p-4 rounded-2xl bg-white border border-[#C9983A]/45 space-y-1">
                      <h4 className="font-bold text-sm text-[#781525]">{sub.title}</h4>
                      <p className="text-xs text-[#2B1B17]/85">{sub.story}</p>
                      <p className="text-[11px] text-[#781525]/70">
                        — {sub.attribution} ({sub.event_or_place} {sub.year})
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={handleSubmitArchive} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                required
                value={cTitle}
                onChange={(e) => setCTitle(e.target.value)}
                placeholder={t("শিরোনাম (যেমন: ১৯৯৫-এর কৃষ্ণসায়র ফুল মেলা স্মৃতি)", "Title (e.g. Krishnasayar Fair Memory)")}
                className="px-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm"
              />
              <input
                value={cPlace}
                onChange={(e) => setCPlace(e.target.value)}
                placeholder={t("উৎসব বা এলাকার নাম", "Event or Locality")}
                className="px-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm"
              />
              <input
                required
                value={cName}
                onChange={(e) => setCName(e.target.value)}
                placeholder={t("আপনার নাম / ক্রেডিট", "Contributor Name / Attribution")}
                className="px-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm"
              />
              <input
                value={cYear}
                onChange={(e) => setCYear(e.target.value)}
                placeholder={t("সাল (যদি জানা থাকে)", "Year (optional)")}
                className="px-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm"
              />
              <input
                value={cPhoto}
                onChange={(e) => setCPhoto(e.target.value)}
                placeholder={t("নিজস্ব ছবির লিংক (যদি থাকে, ঐচ্ছিক)", "Optional verified photo URL (owned by you)")}
                className="sm:col-span-2 px-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm"
              />
              <textarea
                required
                rows={3}
                value={cStory}
                onChange={(e) => setCStory(e.target.value)}
                placeholder={t("বিস্তারিত স্মৃতি বা তথ্য লিখুন...", "Share your memory or verified historical note...")}
                className="sm:col-span-2 px-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm"
              />
              <label className="sm:col-span-2 flex items-start gap-2 text-xs text-[#2B1B17]/85">
                <input
                  type="checkbox"
                  checked={cConsent}
                  onChange={(e) => setCConsent(e.target.checked)}
                  className="mt-0.5 accent-[#781525]"
                />
                <span>
                  {t(
                    "আমি নিশ্চিত করছি যে প্রদত্ত লেখা বা ছবির কপিরাইট আমার নিজস্ব অথবা প্রকাশের বৈধ অনুমতি রয়েছে এবং প্রকাশের আগে অ্যাডমিন যাচাইকরণে আমার সম্মতি আছে।",
                    "I confirm I own the rights or permission to share this submission and consent to administrator moderation before publication."
                  )}
                </span>
              </label>
              <div className="sm:col-span-2 flex items-center justify-between gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-[#B81D24] hover:bg-[#781525] disabled:opacity-50 text-white text-sm font-bold inline-flex items-center gap-2 transition-colors"
                >
                  <Send className="w-4 h-4" />
                  <span>{t("যাচাইকরণের জন্য জমা দিন", "Submit for Verification")}</span>
                </button>
                {cStatus && <p className="text-xs font-semibold text-[#781525]">{cStatus}</p>}
              </div>
            </form>
          </div>
        </section>
      )}
    </div>
  );
}
