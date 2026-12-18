"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Train, Footprints, Navigation, Compass, AlertCircle, PhoneCall, CheckSquare, Square } from "lucide-react";
import { useAppState } from "@/lib/i18n";

const PACKING_ITEMS = [
  { id: "powerbank", bn: "পাওয়ার ব্যাংক ও চার্জিং কেবল", en: "Power bank & charging cable" },
  { id: "water", bn: "পানীয় জলের বোতল ও হালকা খাবার", en: "Water bottle & light snacks" },
  { id: "umbrella", bn: "ছাতা (আশ্বিনের হঠাৎ বৃষ্টির জন্য)", en: "Umbrella (for autumn showers)" },
  { id: "shoes", bn: "হাঁটার জন্য আরামদায়ক জুতো", en: "Comfortable walking footwear" },
  { id: "cash", bn: "খুচরো টাকা (টোটো ও রাস্তার দোকানের জন্য)", en: "Small cash & UPI ready for totos/stalls" },
  { id: "print", bn: "সেভ করা / প্রিন্ট করা পরিক্রমা রুট", en: "Saved / printed parikrama route" },
];

export default function TravelGuidePage() {
  const { t } = useAppState();
  const [checkedItems, setCheckedItems] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("bdp_packing_checklist");
      if (saved) setCheckedItems(JSON.parse(saved));
    } catch {}
  }, []);

  const toggleItem = (id: string) => {
    setCheckedItems((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      localStorage.setItem("bdp_packing_checklist", JSON.stringify(next));
      return next;
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="rounded-3xl burgundy-modal-surface text-[#FFF7E8] p-8 sm:p-10 space-y-4">
        <span className="text-xs font-bold uppercase tracking-widest text-[#E9C878]">
          {t("স্টেশন ও যাতায়াত নির্দেশিকা", "Station & Transit Guide")}
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold">
          {t(
            "বর্ধমান স্টেশনে নামলেন? এবার শুরু হোক পুজো পরিক্রমা!",
            "Arrived at Burdwan Railway Station? Let’s Start Your Parikrama!"
          )}
        </h1>
        <p className="text-sm sm:text-base text-[#FFF1D9]/90 leading-relaxed">
          {t(
            "হাওড়া, শিয়ালদহ, আসানসোল বা দুর্গাপুর থেকে ট্রেনে বর্ধমান জংশন (BWN)-এ নেমেই আপনি শহরের পুজোর প্রাণকেন্দ্রে পৌঁছে যাবেন।",
            "Burdwan Junction (BWN) connects directly to Howrah, Sealdah, Asansol, and Durgapur, putting you steps away from central Bardhaman's Puja hubs."
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="alpana-card rounded-3xl p-6 space-y-3">
          <Train className="w-7 h-7 text-[#C8102E]" />
          <h2 className="font-editorial text-xl font-bold text-[#781525]">
            {t("স্টেশন থেকে বেরোনোর দিক", "Station Exit & Pickup Zones")}
          </h2>
          <p className="text-sm text-[#30201C]/85 leading-relaxed">
            {t(
              "দক্ষিণ দিকের প্রধান গেট দিয়ে বেরোলে জি.টি. রোড, তিনকোনিয়া, কার্জন গেট ও খোসবাগান অভিমুখে টোটো ও অটো পাওয়া যায়। পূর্ব-উত্তর অংশ দিয়ে বাজেপ্রতাপপুর ট্রাফিক কলোনি ও লোকো কলোনি অতি কাছে।",
              "Exiting toward the main G.T. Road side connects directly to Tinkonia, Curzon Gate, and Khosbagan. The eastern/northern side leads immediately to Loco Colony and Bajepratappur Traffic Colony."
            )}
          </p>
        </div>

        <div className="alpana-card rounded-3xl p-6 space-y-3">
          <Footprints className="w-7 h-7 text-[#C8102E]" />
          <h2 className="font-editorial text-xl font-bold text-[#781525]">
            {t("হাঁটাপথ বনাম টোটো/ই-রিকশা", "Walking Loops vs. Toto / E-Rickshaw")}
          </h2>
          <p className="text-sm text-[#30201C]/85 leading-relaxed">
            {t(
              "তিনকোনিয়া, বাদামতলা, পাড়াপুকুর, খোসবাগান, বুড়ির বাগান ও রানীসায়র এলাকার মধ্যে হেঁটেই পরিক্রমা উপভোগ করা যায় (বিশেষত সন্ধ্যার ভিড়ে হাঁটাপথ সবচেয়ে দ্রুত)। ইছলাবাদ, নীলপুর, তেলিপুকুর, আলমগঞ্জ বা সদরঘাটের জন্য টোটো বা অটো ব্যবহার সুবিধাজনক।",
              "Central stops (Tinkonia, Badamtala, Parapukur, Khosbagan, Burir Bagan, Ranisayar) are best explored on foot during evening crowds. For Ichlabad, Nilpur, Telipukur, Alamganj, or Sadarghat, local e-rickshaws (totos) or autos are practical."
            )}
          </p>
        </div>
      </div>

      <div className="rounded-2xl bg-[#FFF1D9] border border-[#D7A441]/60 p-5 flex items-start gap-3 text-xs sm:text-sm text-[#30201C]/85">
        <AlertCircle className="w-5 h-5 text-[#781525] shrink-0 mt-0.5" />
        <p>
          {t(
            "স্বচ্ছতা নোট: পুজোর দিনগুলিতে শহরের ট্রাফিক নিয়ন্ত্রণ (No-Entry) ও স্থানীয় টোটো-অটো ভাড়া পরিস্থিতি অনুযায়ী পরিবর্তিত হয়, তাই আমরা কোনো অনুমাননির্ভর ভাড়া বা নির্দিষ্ট প্ল্যাটফর্ম নম্বর উল্লেখ করছি না। রিয়েল-টাইম নেভিগেশনের জন্য Google Maps ও আমাদের স্মার্ট রুট প্ল্যানার ব্যবহার করুন।",
            "Transparency Note: Local puja traffic diversions and toto/auto fares vary dynamically during festival evenings, so no fares or specific platform numbers are fabricated here. Use Google Maps and our Smart Route Planner for live navigation."
          )}
        </p>
      </div>

      {/* Emergency Helplines + Interactive Packing Checklist */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="royal-plaque rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-[#781525]">
            <PhoneCall className="w-6 h-6 text-[#C8102E]" />
            <h2 className="font-editorial text-xl font-bold">
              {t("জরুরি হেল্পলাইন (সরকারি ও রেলওয়ে)", "Official Emergency Helplines")}
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            {[
              { num: "112", bn: "জাতীয় জরুরি সহায়তা", en: "National Emergency" },
              { num: "100", bn: "পুলিশ সহায়তা", en: "Police Control" },
              { num: "108", bn: "অ্যাম্বুলেন্স / স্বাস্থ্য", en: "Medical / Ambulance" },
              { num: "139", bn: "ভারতীয় রেল সহায়তা", en: "Indian Railways Helpline" },
            ].map((h) => (
              <a
                key={h.num}
                href={`tel:${h.num}`}
                className="p-3 rounded-2xl bg-white border border-[#D7A441]/55 hover:border-[#C8102E] transition-colors block"
              >
                <p className="font-editorial text-xl font-bold text-[#C8102E]">{h.num}</p>
                <p className="font-semibold text-[#30201C] mt-0.5">{t(h.bn, h.en)}</p>
              </a>
            ))}
          </div>
        </div>

        <div className="alpana-card rounded-3xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-xl font-bold text-[#781525]">
              {t("পরিক্রমা প্রস্তুতি চেকলিস্ট", "Pandal-Hopping Packing Checklist")}
            </h2>
            <span className="text-xs font-bold text-[#0F766E]">
              {checkedItems.length}/{PACKING_ITEMS.length}
            </span>
          </div>
          <div className="space-y-2">
            {PACKING_ITEMS.map((item) => {
              const done = checkedItems.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  className={`w-full text-left px-3 py-2 rounded-xl border text-xs flex items-center gap-2.5 transition-colors ${
                    done
                      ? "bg-[#CCFBF1]/60 border-[#0F766E]/50 text-[#0F766E] line-through"
                      : "bg-white/85 border-[#D7A441]/40 text-[#30201C]"
                  }`}
                >
                  {done ? <CheckSquare className="w-4 h-4 shrink-0" /> : <Square className="w-4 h-4 shrink-0 text-[#781525]" />}
                  <span className="font-medium">{t(item.bn, item.en)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-4">
        <Link
          href="/routes"
          className="px-6 py-3 rounded-2xl bg-[#C8102E] hover:bg-[#781525] text-white font-bold text-sm inline-flex items-center gap-2 transition-colors"
        >
          <Compass className="w-4 h-4" />
          <span>{t("স্টেশন থেকে রুট তৈরি করুন", "Build Route from Station")}</span>
        </Link>
        <a
          href="https://www.google.com/maps/search/?api=1&query=Barddhaman+Junction+railway+station"
          target="_blank"
          rel="noopener noreferrer"
          className="px-6 py-3 rounded-2xl border border-[#781525] text-[#781525] font-bold text-sm inline-flex items-center gap-2 hover:bg-[#FFF1D9]"
        >
          <Navigation className="w-4 h-4" />
          <span>{t("Google Maps-এ স্টেশন দেখুন", "Open Station in Google Maps")}</span>
        </a>
      </div>
    </div>
  );
}
