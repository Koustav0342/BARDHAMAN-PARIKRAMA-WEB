"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, CreditCard, Megaphone, Send, ShieldCheck } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import ecoBundled from "@/data/ecosystem/bardhaman_one.json";

export default function AdvertisePage() {
  const { t, lang } = useAppState();
  const [packages, setPackages] = useState(ecoBundled.advertising_packages);
  const [gatewayConfigured, setGatewayConfigured] = useState(false);

  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [pkgId, setPkgId] = useState("pkg-featured-business");
  const [budget, setBudget] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [resultMsg, setResultMsg] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ advertising_packages: typeof ecoBundled.advertising_packages; payment_gateway?: { configured: boolean } }>(
      "/api/v1/ecosystem"
    )
      .then((res) => {
        if (res.advertising_packages) setPackages(res.advertising_packages);
        if (res.payment_gateway) setGatewayConfigured(res.payment_gateway.configured);
      })
      .catch(() => {});
  }, []);

  const submitCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setResultMsg(null);
    try {
      const res = await apiFetch<{ message_bn: string; message_en: string }>("/api/v1/enquiries", {
        method: "POST",
        body: JSON.stringify({
          name,
          contact,
          target: pkgId,
          enquiry_type: "advertising",
          budget: budget || "Custom Quote",
          message,
          consent_privacy: consent,
        }),
      });
      setResultMsg(lang === "en" ? res.message_en : res.message_bn);
      setName("");
      setContact("");
      setBudget("");
      setMessage("");
      setConsent(false);
    } catch (err) {
      setResultMsg(err instanceof Error ? err.message : "Failed to submit campaign request.");
    }
  };

  return (
    <div className="space-y-12 pb-14">
      <section className="hero-velvet text-[#FFF7E8] border-b-2 border-[#C9983A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-4">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#C9983A]/20 border border-[#C9983A]/55 text-[#E9C878] text-xs font-semibold">
            <Megaphone className="w-3.5 h-3.5" />
            <span>BARDHAMAN ONE COMMERCIAL & SPONSORSHIP</span>
          </span>
          <h1 className="font-editorial text-3xl sm:text-5xl font-bold leading-tight">
            {t("বর্ধমান ওয়ান-এ আপনার ব্যবসার বিজ্ঞাপন দিন", "Grow Your Brand With Bardhaman One")}
          </h1>
          <p className="text-base text-[#FFF1D9]/90 max-w-3xl leading-relaxed">
            {t(
              "দুর্গাপুজো, উৎসব ক্যালেন্ডার এবং সারা বছরের শহর গাইডে স্বচ্ছ ‘Sponsored’ লেবেলিং সহ স্থানীয় ক্রেতা ও পর্যটকদের কাছে পৌঁছে যান।",
              "Reach Bardhaman residents, students, and festival visitors year-round through clearly disclosed sponsored placements."
            )}
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Transparent Gateway Status */}
        <div className="royal-plaque rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex items-center gap-2 text-[#781525] font-semibold">
            <CreditCard className="w-4 h-4 text-[#B81D24]" />
            <span>
              {gatewayConfigured
                ? t("Razorpay পেমেন্ট গেটওয়ে সক্রিয়।", "Razorpay payment gateway configured.")
                : t(
                    "Razorpay গেটওয়ে কী (.env) কনফিগার না থাকায় ক্যাম্পেইন আবেদন CRM ইনভয়েস হিসেবে নথিভুক্ত হয় (কোনো ভুয়া পেমেন্ট দেখানো হয় না)।",
                    "Razorpay keys not configured on server; enquiries save cleanly as CRM Invoice Requests (no simulated checkouts)."
                  )}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0F766E]">
            <ShieldCheck className="w-4 h-4" />
            {t("জরুরি পাতায় বিজ্ঞাপন সম্পূর্ণ নিষিদ্ধ", "Ad-Free Safety Guarantee")}
          </span>
        </div>

        {/* Packages */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {packages.map((pk) => (
            <div
              key={pk.id}
              className="alpana-card rounded-3xl p-6 flex flex-col justify-between gap-4 border-t-4 border-t-[#C9983A]"
            >
              <div className="space-y-3">
                <span className="inline-block px-3 py-1 rounded-full bg-[#781525] text-[#E9C878] text-[11px] font-bold">
                  {t(pk.badge_bn, pk.badge_en)}
                </span>
                <h2 className="font-editorial text-xl font-bold text-[#781525]">{t(pk.name_bn, pk.name_en)}</h2>
                <p className="text-sm text-[#2B1B17]/85 leading-relaxed">{t(pk.scope_bn, pk.scope_en)}</p>
              </div>
              <div className="pt-3 border-t border-[#C9983A]/30 space-y-3">
                <p className="text-xs font-bold text-[#B81D24]">{t(pk.pricing_note_bn, pk.pricing_note_en)}</p>
                <a
                  href="#campaign-crm"
                  onClick={() => setPkgId(pk.id)}
                  className="w-full py-2.5 rounded-xl bg-[#781525] hover:bg-[#220309] text-[#FFF7E8] text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{t("প্যাকেজ নির্বাচন করুন", "Request Package Quote")}</span>
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Advertiser Campaign CRM Form */}
        <form id="campaign-crm" onSubmit={submitCampaign} className="royal-plaque rounded-3xl p-6 sm:p-10 max-w-3xl mx-auto space-y-4">
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#781525]">
            {t("বিজ্ঞাপন ও ক্যাম্পেইন এনকোয়ারি (CRM)", "Launch Advertiser Enquiry")}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder={t("ব্যবসা / প্রতিষ্ঠানের নাম", "Business / Brand Name")} className="px-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm" />
            <input required value={contact} onChange={(e) => setContact(e.target.value)} placeholder={t("ফোন নম্বর বা ইমেইল", "Phone or Email")} className="px-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm" />
            <select value={pkgId} onChange={(e) => setPkgId(e.target.value)} className="px-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm">
              {packages.map((p) => (
                <option key={p.id} value={p.id}>{t(p.name_bn, p.name_en)}</option>
              ))}
            </select>
            <input value={budget} onChange={(e) => setBudget(e.target.value)} placeholder={t("সম্ভাব্য বাজেট ও সময়কাল (ঐচ্ছিক)", "Estimated Budget / Duration")} className="px-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm" />
          </div>
          <textarea required rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={t("আপনার বিজ্ঞাপন বা স্পনসরশিপ সংক্রান্ত বিবরণ...", "Campaign goals, preferred dates & landing link...")} className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm" />
          <label className="flex items-start gap-2 text-xs text-[#2B1B17]/85">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5" />
            <span>{t("সমস্ত স্পনসরশিপে স্পষ্ট ‘Sponsored’ ব্যাজ থাকবে এবং প্রাইভেসি নীতিতে সম্মত আছি।", "I agree to clear Sponsored disclosure and CRM review.")}</span>
          </label>
          <button type="submit" className="px-6 py-3 rounded-xl bg-[#B81D24] hover:bg-[#781525] text-white font-bold text-sm inline-flex items-center gap-2">
            <Send className="w-4 h-4" />
            <span>{t("ক্যাম্পেইন আবেদন পাঠান", "Submit Campaign Request")}</span>
          </button>
          {resultMsg && <p className="text-sm font-bold text-[#0F766E]">{resultMsg}</p>}
        </form>
      </section>
    </div>
  );
}
