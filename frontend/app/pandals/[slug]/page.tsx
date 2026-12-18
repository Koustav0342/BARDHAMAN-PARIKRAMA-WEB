"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Heart,
  MapPin,
  Navigation,
  Share2,
  ShieldCheck,
  Clock,
  Footprints,
  ExternalLink,
  Utensils,
} from "lucide-react";
import { apiFetch, resolveMediaUrl } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import { MaaDurgaEmblem } from "@/components/Motifs";
import { InteractiveMap } from "@/components/InteractiveMap";
import { PandalCard } from "@/components/PandalCard";
import type { PandalDetail } from "@/types";

export default function PandalDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t, favouritePandalIds, toggleFavourite } = useAppState();
  const [pandal, setPandal] = useState<PandalDetail | null>(null);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!slug) return;
    apiFetch<PandalDetail>(`/api/v1/pandals/${slug}`)
      .then(setPandal)
      .catch(() => setError(true));
  }, [slug]);

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-editorial text-2xl font-bold text-[#781525]">
          {t("প্যান্ডেলের তথ্য পাওয়া যায়নি।", "Pandal not found.")}
        </h1>
        <Link href="/pandals" className="inline-block px-5 py-2.5 rounded-xl bg-[#781525] text-white text-sm">
          {t("সকল প্যান্ডেল দেখুন", "Back to All Pandals")}
        </Link>
      </div>
    );
  }

  if (!pandal) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="h-96 rounded-3xl bg-[#FFF1D9] animate-pulse" />
      </div>
    );
  }

  const isFav = favouritePandalIds.includes(pandal.id);
  const hasVerifiedImg = Boolean(pandal.primary_image?.verified && pandal.primary_image?.image_url);

  const sharePage = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: t(pandal.name_bn, pandal.name_en), url });
        return;
      } catch {}
    }
    await navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/pandals"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#781525] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t("সকল ৩০টি প্যান্ডেল", "All 30 Pandals")}</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={sharePage}
            className="px-3.5 py-2 rounded-xl border border-[#D7A441]/60 bg-[#FFF1D9] text-[#781525] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{copied ? t("লিঙ্ক কপি হয়েছে", "Copied!") : t("শেয়ার করুন", "Share")}</span>
          </button>
          <button
            type="button"
            onClick={() => toggleFavourite("pandal", pandal.id)}
            className={`px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 ${
              isFav
                ? "bg-[#C8102E] text-white border-[#C8102E]"
                : "bg-[#FFF1D9] text-[#781525] border-[#D7A441]/60"
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isFav ? "fill-white" : ""}`} />
            <span>{isFav ? t("পছন্দ করা হয়েছে", "Favourited") : t("পছন্দ করুন", "Favourite")}</span>
          </button>
        </div>
      </div>

      {/* Hero Photo / Honest Placeholder */}
      <div className="rounded-3xl overflow-hidden border-2 border-[#D7A441]/60 shadow-xl bg-[#420A15]">
        {hasVerifiedImg ? (
          <img
            src={resolveMediaUrl(pandal.primary_image!.image_url!) || ""}
            alt={t(pandal.name_bn, pandal.name_en)}
            className="w-full h-72 sm:h-[420px] object-cover"
          />
        ) : (
          <div className="h-64 sm:h-80 flex flex-col items-center justify-center p-8 text-center text-[#FFF7E8]">
            <MaaDurgaEmblem className="w-20 h-20 mb-3" />
            <p className="font-editorial text-lg text-[#E9C878] font-bold">
              {t("ছবি এখনও যাচাই করা হয়নি।", "Photograph not yet verified.")}
            </p>
            <p className="text-xs text-[#FFF1D9]/75 max-w-md mt-1">
              {t(
                "কপিরাইট ও তথ্যের নির্ভুলতা বজায় রাখতে ২০২৬ সালের স্বীকৃত বা অনুমোদিত ছবি ছাড়া অন্য প্যান্ডেলের ছবি প্রদর্শন করা হয় না।",
                "To maintain strict visual accuracy and copyright compliance, unrelated pandal photographs are never substituted."
              )}
            </p>
          </div>
        )}
      </div>

      {/* Core Metadata */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#781525] text-[#FFF7E8] text-xs font-bold">
                {t(pandal.locality_bn, pandal.locality_en)}
              </span>
              <span className="px-3 py-1 rounded-full bg-[#FFF1D9] border border-[#D7A441] text-[#781525] text-xs font-semibold inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                {pandal.verification_status}
              </span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#781525]">
              {t(pandal.name_bn, pandal.name_en)}
            </h1>
            <p className="text-sm font-medium text-[#30201C]/75">
              {t(pandal.committee_name_bn, pandal.committee_name_en)}
            </p>
          </div>

          {/* 2026 Theme Card */}
          <div className="alpana-card rounded-2xl p-5 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#C8102E]">
              {t("২০২৬ সালের দুর্গাপুজো থিম", "2026 Puja Theme")}
            </p>
            <p className="font-editorial text-lg font-bold text-[#781525]">
              {pandal.theme_2026_bn
                ? t(pandal.theme_2026_bn, pandal.theme_2026_en)
                : t("২০২৬ সালের থিমের তথ্য পাওয়া যায়নি।", "2026 theme information not yet verified.")}
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="font-editorial text-xl font-bold text-[#781525]">
              {t("পরিচিতি ও বিশেষ আকর্ষণ", "About & Special Attraction")}
            </h2>
            <p className="text-base text-[#30201C]/90 leading-relaxed">
              {t(pandal.description_bn, pandal.description_en)}
            </p>
            {pandal.special_attraction_bn && (
              <p className="text-sm text-[#781525] bg-[#FFF1D9]/80 p-4 rounded-2xl border border-[#D7A441]/40">
                <strong>{t("বিশেষ আকর্ষণ: ", "Special Attraction: ")}</strong>
                {t(pandal.special_attraction_bn, pandal.special_attraction_en)}
              </p>
            )}
          </div>

          {pandal.historical_info_bn && (
            <div className="space-y-2">
              <h2 className="font-editorial text-xl font-bold text-[#781525]">
                {t("ঐতিহাসিক ও দর্শন সংক্রান্ত তথ্য", "Historical & Visiting Context")}
              </h2>
              <p className="text-sm text-[#30201C]/85 leading-relaxed">
                {t(pandal.historical_info_bn, pandal.historical_info_en)}
              </p>
              <p className="text-xs text-[#30201C]/65">
                {t("২০২৬ মণ্ডপ খোলার সময়সূচি: ", "2026 Opening Hours: ")}
                {pandal.visiting_hours_bn
                  ? t(pandal.visiting_hours_bn, pandal.visiting_hours_en)
                  : t("নির্দিষ্ট কমিটির ২০২৬ সময়সূচি এখনও যাচাই করা হয়নি।", "Committee-specific 2026 hours not verified.")}
              </p>
            </div>
          )}

          {pandal.source_title && (
            <div className="text-xs text-[#30201C]/70 pt-2 border-t border-[#D7A441]/30">
              <span>{t("তথ্যসূত্র: ", "Source Reference: ")}</span>
              {pandal.source_url ? (
                <a
                  href={pandal.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#781525] underline inline-flex items-center gap-1"
                >
                  {pandal.source_title}
                  <ExternalLink className="w-3 h-3" />
                </a>
              ) : (
                pandal.source_title
              )}
            </div>
          )}
        </div>

        {/* Right Side Directions & Embedded Map */}
        <div className="lg:col-span-5 space-y-5">
          <div className="alpana-card rounded-3xl p-5 space-y-4">
            <h3 className="font-editorial text-lg font-bold text-[#781525]">
              {t("ঠিকানা ও বর্ধমান স্টেশন থেকে রুট", "Location & Burdwan Station Route")}
            </h3>
            <p className="text-sm text-[#30201C]/90 flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#C8102E] shrink-0 mt-0.5" />
              <span>{t(pandal.address_bn, pandal.address_en)}</span>
            </p>
            {pandal.route_from_station_bn && (
              <p className="text-xs text-[#30201C]/80 leading-relaxed bg-white/70 p-3 rounded-xl border border-[#D7A441]/30">
                {t(pandal.route_from_station_bn, pandal.route_from_station_en)}
              </p>
            )}

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-white border border-[#D7A441]/40">
                <span className="text-[#30201C]/65 block">{t("স্টেশন থেকে দূরত্ব", "Distance from BWN")}</span>
                <span className="font-bold text-[#781525] text-sm">
                  {pandal.estimated_distance_km !== null ? `${pandal.estimated_distance_km} km` : t("দেখুন ম্যাপে", "Check Map")}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white border border-[#D7A441]/40">
                <span className="text-[#30201C]/65 block">{t("আনুমানিক সময়", "Est. Travel Time")}</span>
                <span className="font-bold text-[#781525] text-sm inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {pandal.estimated_travel_min !== null ? `~${pandal.estimated_travel_min} min` : "—"}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 text-xs">
              <span className="px-3 py-1 rounded-full bg-white border border-[#D7A441]/40 inline-flex items-center gap-1">
                <Footprints className="w-3.5 h-3.5 text-[#781525]" />
                {pandal.walking_available ? t("হাঁটাপথে উপযোগী", "Walkable from Hub") : t("টোটো/গাড়ি শ্রেয়", "Toto / Vehicle Recommended")}
              </span>
              {pandal.toto_available && (
                <span className="px-3 py-1 rounded-full bg-white border border-[#D7A441]/40">
                  {t("টোটো / ই-রিকশা সহজলভ্য", "Toto / E-rickshaw Available")}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <Link
                href={`/routes?pandal=${pandal.slug}`}
                className="py-2.5 px-3 rounded-xl bg-[#C8102E] hover:bg-[#781525] text-white text-xs font-bold text-center transition-colors"
              >
                {t("রুট প্ল্যানারে যোগ করুন", "Add to Route Planner")}
              </Link>
              <a
                href={`https://www.google.com/maps/dir/?api=1&origin=23.2499126,87.8698352&destination=${pandal.latitude},${pandal.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 rounded-xl border border-[#781525] text-[#781525] hover:bg-[#781525] hover:text-white text-xs font-bold text-center inline-flex items-center justify-center gap-1 transition-colors"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Google Maps</span>
              </a>
            </div>
          </div>

          <InteractiveMap pandals={[pandal]} selectedSlug={pandal.slug} heightClass="h-[280px]" showUserLocationBtn={false} />
        </div>
      </div>

      {/* Nearby Food */}
      {pandal.nearby_restaurants.length > 0 && (
        <section className="space-y-4 pt-4">
          <h2 className="font-editorial text-2xl font-bold text-[#781525] flex items-center gap-2">
            <Utensils className="w-5 h-5 text-[#C8102E]" />
            <span>{t("নিকটবর্তী খাবার ও মিষ্টির ঠিকানা", "Nearby Food & Sweet Stops")}</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {pandal.nearby_restaurants.map((r) => (
              <div key={r.slug} className="alpana-card rounded-2xl p-4 space-y-1.5">
                <span className="text-[11px] font-bold text-[#C8102E]">{t(r.category_bn, r.category_en)}</span>
                <h3 className="font-bold text-sm text-[#781525]">{t(r.name_bn, r.name_en)}</h3>
                <p className="text-xs text-[#30201C]/75 line-clamp-2">{t(r.address_bn, r.address_en)}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Nearby Pandals */}
      {pandal.nearby_pandals.length > 0 && (
        <section className="space-y-4 pt-4">
          <h2 className="font-editorial text-2xl font-bold text-[#781525]">
            {t("আশপাশের আরও প্যান্ডেল", "Nearby Pandals to Combine")}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {pandal.nearby_pandals.map((np) => (
              <PandalCard key={np.slug} pandal={np} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
