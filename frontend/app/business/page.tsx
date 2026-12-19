"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Building2, CheckCircle2, ExternalLink, MapPin, Megaphone, Search, Send } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import { AlponaMandalaWatermark } from "@/components/Motifs";
import ecoBundled from "@/data/ecosystem/bardhaman_one.json";

interface BizItem {
  slug: string;
  category: string;
  category_bn: string;
  category_en: string;
  name_bn: string;
  name_en: string;
  locality_bn: string;
  locality_en: string;
  description_bn: string;
  description_en: string;
  image_url?: string;
  image_attribution?: string;
  latitude?: number;
  longitude?: number;
  listing_tier: string;
  disclosure_bn?: string;
  disclosure_en?: string;
  verification_status: string;
  source_url?: string;
}

export default function BusinessPage() {
  const { t, lang } = useAppState();
  const [businesses, setBusinesses] = useState<BizItem[]>(ecoBundled.businesses as BizItem[]);
  const [cat, setCat] = useState("all");
  const [query, setQuery] = useState("");

  // CRM Enquiry state
  const [enqTarget, setEnqTarget] = useState<string>("General Business Enquiry");
  const [enqName, setEnqName] = useState("");
  const [enqContact, setEnqContact] = useState("");
  const [enqMsg, setEnqMsg] = useState("");
  const [enqConsent, setEnqConsent] = useState(false);
  const [enqResult, setEnqResult] = useState<string | null>(null);

  // Business Onboarding state
  const [bNameEn, setBNameEn] = useState("");
  const [bNameBn, setBNameBn] = useState("");
  const [bCat, setBCat] = useState("restaurants");
  const [bLoc, setBLoc] = useState("");
  const [bContact, setBContact] = useState("");
  const [bDesc, setBDesc] = useState("");
  const [bConsent, setBConsent] = useState(false);
  const [bResult, setBResult] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    if (q) setQuery(q);
    apiFetch<{ businesses: BizItem[] }>("/api/v1/ecosystem")
      .then((res) => {
        if (res.businesses?.length) setBusinesses(res.businesses);
      })
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return businesses.filter((b) => {
      if (cat !== "all" && b.category !== cat) return false;
      if (q) {
        const hay = `${b.slug} ${b.name_bn} ${b.name_en} ${b.category_bn} ${b.category_en} ${b.locality_bn} ${b.locality_en}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [businesses, cat, query]);

  const sendEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnqResult(null);
    try {
      const res = await apiFetch<{ message_bn: string; message_en: string }>("/api/v1/enquiries", {
        method: "POST",
        body: JSON.stringify({
          name: enqName,
          contact: enqContact,
          target: enqTarget,
          enquiry_type: "business",
          message: enqMsg,
          consent_privacy: enqConsent,
        }),
      });
      setEnqResult(lang === "en" ? res.message_en : res.message_bn);
      setEnqName("");
      setEnqContact("");
      setEnqMsg("");
      setEnqConsent(false);
    } catch (err) {
      setEnqResult(err instanceof Error ? err.message : "Failed to log enquiry.");
    }
  };

  const submitBiz = async (e: React.FormEvent) => {
    e.preventDefault();
    setBResult(null);
    try {
      const res = await apiFetch<{ message_bn: string; message_en: string }>("/api/v1/businesses/submit", {
        method: "POST",
        body: JSON.stringify({
          name_en: bNameEn,
          name_bn: bNameBn || bNameEn,
          category: bCat,
          locality_en: bLoc,
          contact: bContact,
          description: bDesc,
          consent_accurate: bConsent,
        }),
      });
      setBResult(lang === "en" ? res.message_en : res.message_bn);
      setBNameEn("");
      setBNameBn("");
      setBLoc("");
      setBContact("");
      setBDesc("");
      setBConsent(false);
    } catch (err) {
      setBResult(err instanceof Error ? err.message : "Submission failed.");
    }
  };

  return (
    <div className="space-y-12 pb-14">
      {/* Header */}
      <section className="hero-velvet text-[#FFF7E8] relative overflow-hidden border-b-2 border-[#C9983A]">
        <AlponaMandalaWatermark className="w-[420px] h-[420px] absolute -right-20 -top-20 text-[#E9C878] opacity-15 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#C9983A]/20 border border-[#C9983A]/55 text-[#E9C878] text-xs font-semibold">
              <Building2 className="w-3.5 h-3.5" />
              <span>BARDHAMAN ONE • {t("স্থানীয় ব্যবসা ও প্রতিষ্ঠান ডিরেক্টরি", "Local Business & Enterprise Ecosystem")}</span>
            </span>
            <h1 className="font-editorial text-3xl sm:text-5xl font-bold leading-tight">
              {t("বর্ধমান বিজনেস ইউনিভার্স", "Bardhaman Business Universe")}
            </h1>
            <p className="text-base text-[#FFF1D9]/90 leading-relaxed">
              {t(
                "ঐতিহ্যবাহী মিষ্টান্ন ভাণ্ডার, হাসপাতাল, শিক্ষাপ্রতিষ্ঠান ও স্থানীয় ব্যবসার যাচাইকৃত ঠিকানা, সরাসরি এনকোয়ারি এবং ব্যবসার নিবন্ধন।",
                "Verified heritage confectioners, institutions, hospitality spots, direct customer enquiry CRM, and owner onboarding."
              )}
            </p>
          </div>
          <Link
            href="/advertise"
            className="shrink-0 px-5 py-3.5 rounded-2xl bg-[#C9983A] hover:bg-[#E9C878] text-[#220309] font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-xl"
          >
            <Megaphone className="w-4 h-4" />
            <span>{t("বিজ্ঞাপন ও পার্টনারশিপ প্যাক", "Advertise With Bardhaman One →")}</span>
          </Link>
        </div>
      </section>

      {/* Search & Category Tabs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="royal-plaque rounded-2xl p-4 flex flex-col md:flex-row gap-3 justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#781525] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("ব্যবসা, মিষ্টির দোকান বা প্রতিষ্ঠান খুঁজুন...", "Search businesses, sweets, hospitals or colleges...")}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm focus:outline-none focus:border-[#781525]"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ecoBundled.business_categories.map((c) => (
              <button
                key={c.slug}
                type="button"
                onClick={() => setCat(c.slug)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  cat === c.slug ? "bg-[#781525] text-[#FFF7E8]" : "bg-[#FFF7E8] text-[#781525] border border-[#C9983A]/45"
                }`}
              >
                {t(c.bn, c.en)}
              </button>
            ))}
          </div>
        </div>

        {/* Listings */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((b) => (
            <article key={b.slug} className="alpana-card rounded-3xl overflow-hidden flex flex-col justify-between">
              <div>
                <div className="relative h-44 bg-[#220309]">
                  {b.image_url ? (
                    <img src={b.image_url} alt={t(b.name_bn, b.name_en)} className="w-full h-full object-cover" loading="lazy" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#E9C878]">
                      <Building2 className="w-10 h-10" />
                    </div>
                  )}
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#FFF7E8]/92 text-[#781525] text-[10px] font-bold">
                    {t(b.category_bn, b.category_en)}
                  </span>
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#0F766E] text-white text-[10px] font-bold inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    {t("যাচাইকৃত", "Verified")}
                  </span>
                </div>
                <div className="p-5 space-y-2">
                  <h3 className="font-editorial text-xl font-bold text-[#781525]">{t(b.name_bn, b.name_en)}</h3>
                  <p className="text-xs text-[#2B1B17]/75 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#B81D24]" />
                    <span>{t(b.locality_bn, b.locality_en)}</span>
                  </p>
                  <p className="text-sm text-[#2B1B17]/85 leading-relaxed">{t(b.description_bn, b.description_en)}</p>
                  {b.disclosure_bn && (
                    <p className="text-[10px] font-semibold text-[#781525]/70">
                      {t(b.disclosure_bn, b.disclosure_en)}
                    </p>
                  )}
                </div>
              </div>
              <div className="px-5 pb-4 pt-2 border-t border-[#C9983A]/25 flex items-center justify-between gap-2">
                <a
                  href="#crm-enquiry"
                  onClick={() => setEnqTarget(b.name_en)}
                  className="px-3 py-1.5 rounded-xl bg-[#781525] text-[#FFF7E8] text-xs font-semibold hover:bg-[#220309]"
                >
                  {t("এনকোয়ারি পাঠান", "Enquire")}
                </a>
                {b.source_url && (
                  <a
                    href={b.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-[#B81D24] hover:underline inline-flex items-center gap-1"
                  >
                    <span>{t("সূত্র / ওয়েব", "Source")}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* CRM Enquiry + Business Onboarding Forms */}
      <section id="crm-enquiry" className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={sendEnquiry} className="royal-plaque rounded-3xl p-6 sm:p-8 space-y-4">
          <h2 className="font-editorial text-2xl font-bold text-[#781525]">
            {t("সরাসরি ব্যবসা / পরিষেবা এনকোয়ারি (CRM)", "Send Business Enquiry")}
          </h2>
          <p className="text-xs text-[#2B1B17]/80">
            {t("আপনার তথ্য শুধুমাত্র নির্দিষ্ট ব্যবসা বা অ্যাডমিন CRM-এ নথিভুক্ত থাকে; কখনোই তৃতীয় পক্ষের কাছে বিক্রি করা হয় না।", "Private CRM routing — never exposed or sold publicly.")}
          </p>
          <input
            value={enqTarget}
            onChange={(e) => setEnqTarget(e.target.value)}
            placeholder="Target Business"
            className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm font-semibold text-[#781525]"
          />
          <input
            required
            value={enqName}
            onChange={(e) => setEnqName(e.target.value)}
            placeholder={t("আপনার নাম", "Your Name")}
            className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm"
          />
          <input
            required
            value={enqContact}
            onChange={(e) => setEnqContact(e.target.value)}
            placeholder={t("ফোন নম্বর বা ইমেইল", "Phone or Email")}
            className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm"
          />
          <textarea
            required
            rows={3}
            value={enqMsg}
            onChange={(e) => setEnqMsg(e.target.value)}
            placeholder={t("কী পরিষেবা বা তথ্য প্রয়োজন লিখুন...", "Your enquiry message...")}
            className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm"
          />
          <label className="flex items-start gap-2 text-xs text-[#2B1B17]/80">
            <input type="checkbox" checked={enqConsent} onChange={(e) => setEnqConsent(e.target.checked)} className="mt-0.5" />
            <span>{t("এনকোয়ারির উত্তরের জন্য যোগাযোগ করার সম্মতি দিচ্ছি।", "I consent to receive a response to this enquiry.")}</span>
          </label>
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#B81D24] text-white text-sm font-bold inline-flex items-center gap-2">
            <Send className="w-4 h-4" />
            <span>{t("এনকোয়ারি পাঠান", "Submit Enquiry")}</span>
          </button>
          {enqResult && <p className="text-xs font-bold text-[#0F766E]">{enqResult}</p>}
        </form>

        <form onSubmit={submitBiz} className="alpana-card rounded-3xl p-6 sm:p-8 space-y-4">
          <h2 className="font-editorial text-2xl font-bold text-[#781525]">
            {t("আপনার ব্যবসা / দোকান বিনামূল্যে নথিভুক্ত করুন", "Register Your Bardhaman Business")}
          </h2>
          <p className="text-xs text-[#2B1B17]/80">
            {t("যাচাইকরণের পর আপনার ব্যবসা বর্ধমান ওয়ান ডিরেক্টরিতে যুক্ত হবে।", "Submissions undergo verification before appearing publicly.")}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required value={bNameEn} onChange={(e) => setBNameEn(e.target.value)} placeholder="Business Name (English)" className="px-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm" />
            <input value={bNameBn} onChange={(e) => setBNameBn(e.target.value)} placeholder="ব্যবসার নাম (বাংলা)" className="px-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm" />
            <select value={bCat} onChange={(e) => setBCat(e.target.value)} className="px-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm">
              {ecoBundled.business_categories.filter((c) => c.slug !== "all").map((c) => (
                <option key={c.slug} value={c.slug}>{t(c.bn, c.en)}</option>
              ))}
            </select>
            <input required value={bLoc} onChange={(e) => setBLoc(e.target.value)} placeholder={t("এলাকা (যেমন: বি.সি. রোড)", "Locality (e.g. B.C. Road)")} className="px-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm" />
          </div>
          <input value={bContact} onChange={(e) => setBContact(e.target.value)} placeholder={t("অফিসিয়াল ফোন / ওয়েবসাইট", "Public Office Phone / Website")} className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm" />
          <textarea rows={2} value={bDesc} onChange={(e) => setBDesc(e.target.value)} placeholder={t("পরিষেবা ও পণ্যের সংক্ষিপ্ত বিবরণ", "Short description of your business")} className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm" />
          <label className="flex items-start gap-2 text-xs text-[#2B1B17]/80">
            <input type="checkbox" checked={bConsent} onChange={(e) => setBConsent(e.target.checked)} className="mt-0.5" />
            <span>{t("প্রদত্ত সমস্ত তথ্য ও ছবি ব্যবহারের অধিকার নির্ভুল।", "I confirm all submitted business details are authentic.")}</span>
          </label>
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#781525] text-[#FFF7E8] text-sm font-bold">
            {t("যাচাইকরণের জন্য জমা দিন", "Submit Listing for Verification")}
          </button>
          {bResult && <p className="text-xs font-bold text-[#0F766E]">{bResult}</p>}
        </form>
      </section>
    </div>
  );
}
