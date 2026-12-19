"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Calendar, ExternalLink, MapPin, Navigation, Share2, Utensils } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import utsavBundled from "@/data/utsav/utsav_melas.json";
import type { Restaurant } from "@/types";

interface UtsavEvent {
  slug: string;
  scope: string;
  scope_bn: string;
  scope_en: string;
  name_bn: string;
  name_en: string;
  category_bn: string;
  category_en: string;
  month_bn: string;
  month_en: string;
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

export default function UtsavDetailPage() {
  const params = useParams();
  const slug = String(params?.slug || "");
  const { t } = useAppState();
  const fallbackEv = (utsavBundled.events as UtsavEvent[]).find((e) => e.slug === slug) || null;
  const [ev, setEv] = useState<UtsavEvent | null>(fallbackEv);
  const [nearbyFood, setNearbyFood] = useState<Restaurant[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!slug) return;
    apiFetch<{ event: UtsavEvent; nearby_restaurants: Restaurant[] }>(`/api/v1/utsav/${slug}`)
      .then((res) => {
        if (res.event) setEv(res.event);
        if (res.nearby_restaurants) setNearbyFood(res.nearby_restaurants);
      })
      .catch(() => {});
  }, [slug]);

  if (!ev) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-lg font-bold text-[#781525]">{t("উৎসব বা মেলার তথ্য পাওয়া যায়নি।", "Event not found.")}</p>
        <Link href="/utsav" className="text-sm font-semibold text-[#B81D24] underline">
          {t("← সব উৎসব ও মেলায় ফিরুন", "← Back to Utsav & Mela")}
        </Link>
      </div>
    );
  }

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: t(ev.name_bn, ev.name_en), url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <Link href="/utsav" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#781525] hover:text-[#B81D24]">
        <ArrowLeft className="w-4 h-4" />
        <span>{t("বর্ধমানের উৎসব ও মেলা সূচিতে ফিরুন", "Back to Utsav & Melas")}</span>
      </Link>

      <div className="royal-plaque rounded-[32px] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 relative min-h-[280px] bg-[#220309]">
          <img src={ev.image_url} alt={t(ev.name_bn, ev.name_en)} className="w-full h-full object-cover" />
          <span className="absolute bottom-3 left-3 right-3 text-[11px] bg-black/65 text-[#FFF7E8] px-3 py-1 rounded-lg">
            📷 {ev.image_attribution}
          </span>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap gap-2">
            <span className="px-3 py-1 rounded-full bg-[#781525] text-[#E9C878] text-xs font-bold">
              {t(ev.category_bn, ev.category_en)}
            </span>
            <span className="px-3 py-1 rounded-full bg-[#FFF1D9] border border-[#C9983A]/55 text-[#781525] text-xs font-bold">
              {t(ev.scope_bn, ev.scope_en)}
            </span>
          </div>

          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#781525]">{t(ev.name_bn, ev.name_en)}</h1>

          <div className="space-y-1.5 text-sm text-[#2B1B17]/85">
            <p className="flex items-start gap-2">
              <Calendar className="w-4 h-4 text-[#B81D24] shrink-0 mt-0.5" />
              <span>
                <strong>{t("সময়কাল:", "Season:")}</strong> {t(ev.month_bn, ev.month_en)} —{" "}
                <em className="text-[#781525]">{t(ev.status_label_bn, ev.status_label_en)}</em>
              </span>
            </p>
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#B81D24] shrink-0 mt-0.5" />
              <span>
                <strong>{t("স্থান:", "Venue:")}</strong> {t(ev.venue_bn, ev.venue_en)}
                {ev.distance_from_station_km !== undefined &&
                  ` • ${t(`বর্ধমান স্টেশন থেকে ~${ev.distance_from_station_km} কিমি`, `~${ev.distance_from_station_km} km from BWN`)}`}
              </span>
            </p>
          </div>

          <p className="text-base text-[#2B1B17]/90 leading-relaxed">{t(ev.intro_bn, ev.intro_en)}</p>
          <p className="text-sm text-[#2B1B17]/80 leading-relaxed bg-[#FFF7E8] border-l-4 border-[#C9983A] p-3.5 rounded-r-xl">
            {t(ev.history_bn, ev.history_en)}
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            <a
              href={`https://www.google.com/maps/dir/?api=1&origin=23.2499126,87.8698352&destination=${ev.latitude},${ev.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl bg-[#B81D24] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 hover:bg-[#781525] transition-colors"
            >
              <Navigation className="w-4 h-4" />
              <span>{t("বর্ধমান স্টেশন থেকে দিকনির্দেশ", "Directions from BWN")}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={share}
              className="px-4 py-2.5 rounded-xl border border-[#781525]/35 text-[#781525] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-[#FFF1D9]"
            >
              <Share2 className="w-4 h-4" />
              <span>{copied ? t("লিংক কপি হয়েছে!", "Link Copied!") : t("শেয়ার করুন", "Share Event")}</span>
            </button>
            <a
              href={ev.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl border border-[#C9983A]/50 text-[#781525] text-xs font-semibold inline-flex items-center gap-1 hover:bg-[#FFF1D9]"
            >
              <span>{ev.source_title}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {nearbyFood.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-editorial text-2xl font-bold text-[#781525] flex items-center gap-2">
            <Utensils className="w-5 h-5 text-[#B81D24]" />
            <span>{t("কাছাকাছি খাবার ও মিষ্টির ঠিকানা", "Nearby Food & Sweet Stops")}</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {nearbyFood.map((r) => (
              <Link
                key={r.slug}
                href={`/food?q=${r.slug}`}
                className="alpana-card rounded-2xl p-4 space-y-1 hover:-translate-y-0.5 transition-all"
              >
                <span className="text-[10px] font-bold text-[#B81D24]">{t(r.category_bn, r.category_en)}</span>
                <h3 className="font-bold text-sm text-[#781525]">{t(r.name_bn, r.name_en)}</h3>
                <p className="text-xs text-[#2B1B17]/75">{t(r.locality_bn, r.locality_en)}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
