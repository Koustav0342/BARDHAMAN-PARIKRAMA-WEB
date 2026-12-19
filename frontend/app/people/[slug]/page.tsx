"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock, ExternalLink, Info, MapPin, Navigation, Phone } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import peopleBundled from "@/data/people/people_directory.json";

interface ProfileDetail {
  slug: string;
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

export default function PersonProfilePage() {
  const params = useParams();
  const slug = String(params?.slug || "");
  const { t } = useAppState();
  const initialProfile = (peopleBundled.profiles as ProfileDetail[]).find((p) => p.slug === slug) || null;
  const [profile, setProfile] = useState<ProfileDetail | null>(initialProfile);

  useEffect(() => {
    if (!slug) return;
    apiFetch<{ profile: ProfileDetail }>(`/api/v1/people/${slug}`)
      .then((res) => {
        if (res.profile) setProfile(res.profile);
      })
      .catch(() => {});
  }, [slug]);

  if (!profile) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-lg font-bold text-[#781525]">{t("প্রোফাইল খুঁজে পাওয়া যায়নি।", "Profile not found.")}</p>
        <Link href="/people" className="text-sm font-semibold text-[#B81D24] underline">
          {t("← বর্ধমানের মানুষ ও প্রশাসনে ফিরুন", "← Back to People of Bardhaman")}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <Link href="/people" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#781525] hover:text-[#B81D24]">
        <ArrowLeft className="w-4 h-4" />
        <span>{t("বর্ধমানের মানুষ ও প্রশাসন তালিকায় ফিরুন", "Back to People of Bardhaman")}</span>
      </Link>

      <div className="royal-plaque rounded-2xl p-4 flex items-start gap-3 text-xs text-[#2B1B17]/80">
        <Info className="w-4 h-4 text-[#B81D24] shrink-0 mt-0.5" />
        <p>{t(peopleBundled.disclaimer_bn, peopleBundled.disclaimer_en)}</p>
      </div>

      <div className="rounded-[32px] bg-gradient-to-br from-[#220309] via-[#4A0A17] to-[#781525] text-[#FFF7E8] border-2 border-[#C9983A]/70 p-6 sm:p-10 shadow-2xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="px-3 py-1 rounded-full bg-[#C9983A] text-[#220309] text-xs font-bold">
            {t(profile.category_bn, profile.category_en)}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-[#E9C878] font-semibold">
            {profile.verification_status === "officially_verified" ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <Clock className="w-4 h-4" />
            )}
            <span>
              {t("সর্বশেষ যাচাই:", "Last Verified:")} {profile.last_verified}
            </span>
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          {profile.portrait_url && (
            <div className="w-28 h-32 sm:w-32 sm:h-36 rounded-2xl overflow-hidden border-2 border-[#C9983A] shrink-0 shadow-xl bg-[#1E0308]">
              <img
                src={profile.portrait_url}
                alt={profile.name_en}
                className="w-full h-full object-cover object-top"
              />
            </div>
          )}
          <div className="space-y-2">
            <h1 className="font-editorial text-3xl sm:text-4xl font-bold">{t(profile.name_bn, profile.name_en)}</h1>
            <p className="text-base font-semibold text-[#E9C878]">{t(profile.designation_bn, profile.designation_en)}</p>
            {profile.party && <p className="text-xs text-[#FFF1D9]/80">Party: {profile.party} • Term: {profile.term_start || "Current"}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-black/25 rounded-2xl p-5 border border-[#C9983A]/35 text-sm">
          <div className="space-y-2">
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#E9C878] shrink-0 mt-0.5" />
              <span>
                <strong>{t("এলাকা / আসন:", "Jurisdiction:")}</strong> {t(profile.jurisdiction_bn, profile.jurisdiction_en)}
              </span>
            </p>
            {profile.office_address && (
              <p className="text-xs text-[#FFF1D9]/85">
                <strong>{t("কার্যালয়:", "Office:")}</strong> {profile.office_address}
              </p>
            )}
            {profile.contact && (
              <p className="flex items-start gap-2 text-xs text-[#E9C878]">
                <Phone className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{profile.contact}</span>
              </p>
            )}
          </div>
          <div className="space-y-2 text-xs sm:text-sm text-[#FFF1D9]/90">
            {profile.bio_bn && <p>{t(profile.bio_bn, profile.bio_en || profile.bio_bn)}</p>}
            {profile.responsibilities_bn && (
              <p className="text-[#E9C878]/90">
                <strong>{t("দায়িত্ব:", "Responsibilities:")}</strong>{" "}
                {t(profile.responsibilities_bn, profile.responsibilities_en || profile.responsibilities_bn)}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <a
            href={profile.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-xl bg-[#C9983A] text-[#220309] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 hover:bg-[#E9C878]"
          >
            <span>{profile.source_title}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${profile.latitude},${profile.longitude}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-xl bg-white/10 border border-[#C9983A]/55 text-[#FFF7E8] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-white/20"
          >
            <Navigation className="w-4 h-4 text-[#E9C878]" />
            <span>{t("মানচিত্রে অবস্থান", "Open Office Location")}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
