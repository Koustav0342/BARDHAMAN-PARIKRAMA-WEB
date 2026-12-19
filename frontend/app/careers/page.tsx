"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, Briefcase, ExternalLink, GraduationCap, Send } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import ecoBundled from "@/data/ecosystem/bardhaman_one.json";

export default function CareersPage() {
  const { t, lang } = useAppState();
  const [careers, setCareers] = useState(ecoBundled.careers);
  const [communityJobs, setCommunityJobs] = useState<
    Array<{ id: string; title: string; organization: string; category: string; deadline: string; source_url: string }>
  >([]);

  const [title, setTitle] = useState("");
  const [org, setOrg] = useState("");
  const [cat, setCat] = useState("Internship / Local Hiring");
  const [deadline, setDeadline] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ careers: typeof ecoBundled.careers; community_jobs?: typeof communityJobs }>("/api/v1/ecosystem")
      .then((res) => {
        if (res.careers) setCareers(res.careers);
        if (res.community_jobs) setCommunityJobs(res.community_jobs);
      })
      .catch(() => {});
  }, []);

  const submitJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      const res = await apiFetch<{ message_bn: string; message_en: string }>("/api/v1/careers/submit", {
        method: "POST",
        body: JSON.stringify({ title, organization: org, category: cat, deadline, source_url: sourceUrl }),
      });
      setMsg(lang === "en" ? res.message_en : res.message_bn);
      setTitle("");
      setOrg("");
      setDeadline("");
      setSourceUrl("");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed to submit listing.");
    }
  };

  return (
    <div className="space-y-10 pb-14">
      <section className="hero-velvet text-[#FFF7E8] border-b-2 border-[#C9983A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-3">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#C9983A]/20 border border-[#C9983A]/55 text-[#E9C878] text-xs font-semibold">
            <Briefcase className="w-3.5 h-3.5" />
            <span>BARDHAMAN ONE • {t("কেরিয়ার ও শিক্ষার্থী হাব", "Career, Education & Scholarship Hub")}</span>
          </span>
          <h1 className="font-editorial text-3xl sm:text-5xl font-bold leading-tight">
            {t("বর্ধমান কেরিয়ার, কলেজ ও স্কলারশিপ", "Careers, Colleges & Student Opportunities")}
          </h1>
          <p className="text-base text-[#FFF1D9]/90 max-w-3xl">
            {t(
              "সরকারি নিয়োগের অফিসিয়াল পোর্টাল, বর্ধমানের প্রধান বিশ্ববিদ্যালয়-কলেজসমূহ এবং শিক্ষার্থীদের বৃত্তির নির্ভরযোগ্য সূচি।",
              "Verified government recruitment portals, colleges, universities, and scholarship links in Purba Bardhaman."
            )}
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-5">
        <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-950">
          <AlertTriangle className="w-5 h-5 text-[#B81D24] shrink-0 mt-0.5" />
          <p>{t(careers.anti_fraud_bn, careers.anti_fraud_en)}</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="royal-plaque rounded-3xl p-6 space-y-4">
          <h2 className="font-editorial text-2xl font-bold text-[#781525]">
            {t("অফিসিয়াল নিয়োগ ও স্কলারশিপ পোর্টাল", "Official Recruitment & Scholarship Portals")}
          </h2>
          <div className="space-y-3">
            {careers.official_portals.map((op) => (
              <a
                key={op.url}
                href={op.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-2xl bg-white border border-[#C9983A]/45 flex items-center justify-between hover:border-[#781525] transition-colors"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#B81D24]">{op.category}</span>
                  <h3 className="font-bold text-sm text-[#781525]">{t(op.name_bn, op.name_en)}</h3>
                </div>
                <ExternalLink className="w-4 h-4 text-[#781525]" />
              </a>
            ))}
          </div>
        </div>

        <div className="alpana-card rounded-3xl p-6 space-y-4">
          <h2 className="font-editorial text-2xl font-bold text-[#781525] flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-[#B81D24]" />
            <span>{t("বর্ধমানের প্রধান উচ্চশিক্ষা প্রতিষ্ঠান", "Universities & Colleges")}</span>
          </h2>
          <div className="space-y-3">
            {careers.institutions.map((ins) => (
              <a
                key={ins.url}
                href={ins.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-2xl bg-white border border-[#C9983A]/40 flex items-center justify-between hover:border-[#781525] transition-colors"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#781525]/70">
                    {ins.type} • Est. {ins.est}
                  </span>
                  <h3 className="font-bold text-sm text-[#781525]">{t(ins.name_bn, ins.name_en)}</h3>
                </div>
                <ExternalLink className="w-4 h-4 text-[#B81D24]" />
              </a>
            ))}
          </div>
        </div>
      </section>

      {communityJobs.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
          <h2 className="font-editorial text-2xl font-bold text-[#781525]">
            {t("যাচাইকৃত স্থানীয় চাকরির বিজ্ঞপ্তি", "Verified Local Opportunities")}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {communityJobs.map((j) => (
              <a key={j.id} href={j.source_url} target="_blank" rel="noopener noreferrer" className="alpana-card rounded-2xl p-5 space-y-1">
                <span className="text-[10px] font-bold text-[#B81D24]">{j.category} • {j.deadline}</span>
                <h3 className="font-bold text-base text-[#781525]">{j.title}</h3>
                <p className="text-xs text-[#2B1B17]/75">{j.organization}</p>
              </a>
            ))}
          </div>
        </section>
      )}

      <section className="max-w-4xl mx-auto px-4 sm:px-6">
        <form onSubmit={submitJob} className="royal-plaque rounded-3xl p-6 sm:p-8 space-y-4">
          <h3 className="font-editorial text-xl font-bold text-[#781525]">
            {t("স্থানীয় চাকরি বা ইন্টার্নশিপ বিজ্ঞপ্তি জমা দিন (যাচাই সাপেক্ষ)", "Submit Verified Job / Internship Listing")}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("পদের নাম", "Role / Opportunity Title")} className="px-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm" />
            <input required value={org} onChange={(e) => setOrg(e.target.value)} placeholder={t("সংস্থা বা প্রতিষ্ঠানের নাম", "Organization Name")} className="px-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm" />
            <input value={cat} onChange={(e) => setCat(e.target.value)} placeholder="Category" className="px-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm" />
            <input value={deadline} onChange={(e) => setDeadline(e.target.value)} placeholder={t("শেষ তারিখ", "Deadline")} className="px-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm" />
            <input required type="url" value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} placeholder={t("অফিসিয়াল বিজ্ঞপ্তি লিংক (https://...)", "Verifiable Official Source URL")} className="sm:col-span-2 px-4 py-2.5 rounded-xl bg-white border border-[#C9983A]/50 text-sm" />
          </div>
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#781525] text-[#FFF7E8] text-sm font-bold inline-flex items-center gap-2">
            <Send className="w-4 h-4" />
            <span>{t("যাচাইয়ের জন্য পাঠান", "Submit for Anti-Fraud Verification")}</span>
          </button>
          {msg && <p className="text-xs font-bold text-[#0F766E]">{msg}</p>}
        </form>
      </section>
    </div>
  );
}
