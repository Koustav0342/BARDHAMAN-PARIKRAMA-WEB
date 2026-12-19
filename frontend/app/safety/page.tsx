"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ExternalLink,
  HeartHandshake,
  Hospital,
  LocateFixed,
  LogOut,
  MapPin,
  Phone,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import ecoBundled from "@/data/ecosystem/bardhaman_one.json";

export default function SafetyPage() {
  const { t } = useAppState();
  const [safety, setSafety] = useState(ecoBundled.safety);
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [locError, setLocError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ safety: typeof ecoBundled.safety }>("/api/v1/ecosystem")
      .then((res) => {
        if (res.safety) setSafety(res.safety);
      })
      .catch(() => {});
  }, []);

  const quickExit = () => {
    window.location.replace("https://www.google.com");
  };

  const shareMyLocation = () => {
    setLocError(null);
    if (!navigator.geolocation) {
      setLocError(t("আপনার ব্রাউজারে GPS সুবিধা নেই।", "Geolocation is not supported in this browser."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => setLocError(t("অবস্থান জানার অনুমতি মেলেনি।", "Location permission declined."))
    );
  };

  return (
    <div className="space-y-10 pb-14 bg-[#F7FAF8]">
      {/* Ad-Free Calm High-Contrast Header */}
      <section className="bg-gradient-to-br from-[#0F2C23] via-[#133A2E] to-[#1D4E3F] text-[#FFFDF9] border-b-4 border-[#C9983A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/25 text-xs font-bold text-[#E9C878]">
              <ShieldCheck className="w-3.5 h-3.5" />
              {t("বিজ্ঞাপন-মুক্ত জনস্বার্থ পরিষেবা • ২৪×৭ হেল্পলাইন", "Ad-Free Independent Citizen Safety Portal")}
            </span>
            <h1 className="font-editorial text-3xl sm:text-5xl font-bold leading-tight">
              {t("জরুরি সহায়তা, পুলিশ ও নারী সুরক্ষা", "Emergency Services & Nari Suraksha")}
            </h1>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed">
              {t(
                "পূর্ব বর্ধমানের সরকারি জরুরি নম্বর, পুলিশ স্টেশন, বর্ধমান মেডিক্যাল কলেজ এবং মহিলা সুরক্ষা সহায়তা — কোনো লগইন ছাড়াই সরাসরি কল করুন।",
                "Verified Purba Bardhaman emergency numbers, police stations, hospitals, and women's safety resources—free, fast, and independent of ads."
              )}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href="tel:112"
              className="px-5 py-3 rounded-2xl bg-[#B81D24] hover:bg-[#99151B] text-white font-bold text-sm inline-flex items-center gap-2 shadow-lg"
            >
              <Phone className="w-4 h-4" />
              <span>{t("জরুরি কল: ১১২", "Emergency Call: 112")}</span>
            </a>
            <button
              type="button"
              onClick={quickExit}
              className="px-4 py-3 rounded-2xl bg-white text-[#0F2C23] font-bold text-xs sm:text-sm inline-flex items-center gap-2 hover:bg-[#E9C878] transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>{t("দ্রুত প্রস্থান (Quick Exit)", "Quick Exit")}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Honest Safety Disclaimer */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-5">
        <div className="rounded-2xl bg-white border border-[#0F2C23]/25 p-4 flex items-start gap-3 text-xs sm:text-sm text-[#1F2937] shadow-sm">
          <AlertTriangle className="w-5 h-5 text-[#B81D24] shrink-0 mt-0.5" />
          <p>{t(safety.disclaimer_bn, safety.disclaimer_en)}</p>
        </div>
      </section>

      {/* One-Tap Emergency Helplines */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0F2C23]">
            {t("সরাসরি জরুরি হেল্পলাইন ডিরেক্টরি", "Verified One-Tap Helplines")}
          </h2>
          <button
            type="button"
            onClick={shareMyLocation}
            className="px-4 py-2 rounded-xl bg-[#0F2C23] text-white text-xs font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto"
          >
            <LocateFixed className="w-3.5 h-3.5 text-[#E9C878]" />
            <span>{t("আমার GPS স্থানাঙ্ক দেখুন", "Show My GPS Coordinates")}</span>
          </button>
        </div>

        {coords && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-300 p-4 text-xs sm:text-sm text-emerald-950 flex flex-wrap items-center justify-between gap-3">
            <span>
              <strong>{t("আপনার বর্তমান স্থানাঙ্ক:", "Your Coordinates:")}</strong>{" "}
              {coords.lat.toFixed(5)}, {coords.lon.toFixed(5)}
            </span>
            <a
              href={`https://www.google.com/maps?q=${coords.lat},${coords.lon}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold underline text-emerald-900 inline-flex items-center gap-1"
            >
              <span>{t("Google Maps লিংক খুলুন", "Open Map Pin")}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        )}
        {locError && <p className="text-xs text-[#B81D24] font-semibold">{locError}</p>}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {safety.helplines.map((h) => (
            <a
              key={h.slug}
              href={`tel:${h.number}`}
              className="rounded-2xl bg-white border border-slate-200 hover:border-[#0F2C23] p-5 flex items-center justify-between gap-4 shadow-xs hover:shadow-md transition-all group"
            >
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                  {h.verified_source}
                </span>
                <h3 className="font-bold text-sm text-[#1F2937]">{t(h.title_bn, h.title_en)}</h3>
                <p className="font-editorial text-2xl font-bold text-[#B81D24]">{h.number}</p>
              </div>
              <span className="w-11 h-11 rounded-full bg-[#0F2C23] text-white group-hover:bg-[#B81D24] flex items-center justify-center shrink-0 transition-colors">
                <Phone className="w-4 h-4" />
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* NARI SURAKSHA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
        <div className="rounded-3xl bg-[#220309] text-[#FFF7E8] p-6 sm:p-8 border border-[#C9983A]/50 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <HeartHandshake className="w-7 h-7 text-[#E9C878]" />
              <div>
                <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#E9C878]">
                  {t("নারী সুরক্ষা (Nari Suraksha)", "Nari Suraksha — Women's Safety & Support")}
                </h2>
                <p className="text-xs text-[#FFF1D9]/80">
                  {t(
                    "গোপনীয়তা-সম্মত সহায়তা ও সরকারি আইনি নির্দেশিকা",
                    "Privacy-conscious safety resources, One Stop Centre info & free legal aid"
                  )}
                </p>
              </div>
            </div>
            <a
              href="tel:1091"
              className="px-4 py-2 rounded-xl bg-[#B81D24] text-white text-xs font-bold inline-flex items-center gap-1.5 self-start sm:self-auto"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>{t("মহিলা হেল্পলাইন: ১০৯১", "Women Helpline: 1091")}</span>
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {safety.nari_suraksha.map((item, idx) => (
              <div key={idx} className="rounded-2xl bg-black/30 border border-[#C9983A]/40 p-5 space-y-2">
                <h3 className="font-bold text-base text-[#E9C878]">{t(item.title_bn, item.title_en)}</h3>
                <p className="text-xs sm:text-sm text-[#FFF1D9]/85 leading-relaxed">{t(item.detail_bn, item.detail_en)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOSPITALS & POLICE STATIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-4">
          <h3 className="font-editorial text-xl font-bold text-[#0F2C23] flex items-center gap-2">
            <Hospital className="w-5 h-5 text-[#B81D24]" />
            <span>{t("সরকারি হাসপাতালসমূহ (পূর্ব বর্ধমান)", "Government Hospitals")}</span>
          </h3>
          <div className="space-y-3">
            {safety.hospitals.map((hp) => (
              <div key={hp.name_en} className="p-4 rounded-2xl bg-[#F7FAF8] border border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-sm text-[#1F2937]">{t(hp.name_bn, hp.name_en)}</p>
                  <p className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3" />
                    <span>{t(hp.locality_bn, hp.locality_en)} • {hp.type}</span>
                  </p>
                </div>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${hp.latitude},${hp.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 px-3 py-1.5 rounded-xl bg-[#0F2C23] text-white text-xs font-semibold"
                >
                  {t("রুট", "Directions")}
                </a>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-xl font-bold text-[#0F2C23] flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-[#B81D24]" />
              <span>{t("পূর্ব বর্ধমান পুলিশ স্টেশনসমূহ", "Purba Bardhaman Police Stations")}</span>
            </h3>
            <Link href="/people" className="text-xs font-bold text-[#0F2C23] hover:underline">
              {t("সব প্রশাসনিক তথ্য →", "All Officials →")}
            </Link>
          </div>
          <div className="space-y-3">
            {safety.police_stations.map((ps) => (
              <div key={ps.name_en} className="p-4 rounded-2xl bg-[#F7FAF8] border border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-sm text-[#1F2937]">{t(ps.name_bn, ps.name_en)}</p>
                  <p className="text-xs text-slate-600">{ps.jurisdiction}</p>
                </div>
                <a
                  href={ps.portal}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 text-xs font-bold text-[#0F2C23] hover:underline inline-flex items-center gap-1"
                >
                  <span>{t("অফিসিয়াল সাইট", "Portal")}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
