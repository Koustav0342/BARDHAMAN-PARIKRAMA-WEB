"use client";

import React from "react";
import Link from "next/link";
import { MaaDurgaEmblem, AlpanaDivider } from "@/components/Motifs";
import { useAppState } from "@/lib/i18n";

export function Footer() {
  const { t } = useAppState();

  return (
    <footer className="bg-[#420A15] text-[#FFF7E8] mt-16 relative overflow-hidden">
      <div className="h-1.5 bengali-par-border w-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 items-start">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <MaaDurgaEmblem className="w-11 h-11" />
              <div>
                <h3 className="font-editorial text-xl font-bold text-[#E9C878]">
                  {t("বর্ধমান ওয়ান • পুজো পরিক্রমা ২০২৬", "BARDHAMAN ONE • Parikrama 2026")}
                </h3>
                <p className="text-xs text-[#FFF1D9]/80">
                  {t("এক জেলা, এক সংস্কৃতি, এক ডিজিটাল অভিজ্ঞতা।", "A District. A Culture. A World of Experiences.")}
                </p>
              </div>
            </div>
            <p className="text-sm text-[#FFF1D9]/85 leading-relaxed">
              {t(
                "বর্ধমান জংশন স্টেশন থেকে শহরের অলিগলি, ঐতিহাসিক রাজবাড়ি ও সর্বমঙ্গলা মন্দির থেকে ইছলাবাদ-আলমগঞ্জের মণ্ডপে পৌঁছানোর তথ্যভিত্তিক ডিজিটাল পরিক্রমা সঙ্গী।",
                "A curated digital guide from Burdwan Railway Station to Bardhaman's historic temples, Barowari pandals, food stops, and cultural stories."
              )}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-2.5">
              <p className="text-[#D7A441] font-semibold uppercase text-xs tracking-wider">
                {t("পরিক্রমা", "Explore")}
              </p>
              <Link href="/" className="block hover:text-[#E9C878] transition-colors">
                {t("প্রচ্ছদ", "Home")}
              </Link>
              <Link href="/pandals" className="block hover:text-[#E9C878] transition-colors">
                {t("প্যান্ডেল (৩০)", "30 Pandals")}
              </Link>
              <Link href="/routes" className="block hover:text-[#E9C878] transition-colors">
                {t("রুট প্ল্যানার", "Route Planner")}
              </Link>
              <Link href="/map" className="block hover:text-[#E9C878] transition-colors">
                {t("লাইভ ম্যাপ", "Live Map")}
              </Link>
              <Link href="/safety" className="block text-[#FFD700] font-semibold hover:underline transition-colors">
                {t("নিরাপত্তা ও জরুরি হেল্পলাইন", "Safety & Nari Suraksha")}
              </Link>
              <Link href="/business" className="block hover:text-[#E9C878] transition-colors">
                {t("ব্যবসা ও স্থানীয় পরিষেবা", "Business Directory")}
              </Link>
              <Link href="/advertise" className="block hover:text-[#E9C878] transition-colors">
                {t("বিজ্ঞাপন ও স্পনসরশিপ", "Advertise With Us")}
              </Link>
              <Link href="/careers" className="block hover:text-[#E9C878] transition-colors">
                {t("চাকরি ও ছাত্র কর্নার", "Careers & Student Hub")}
              </Link>
            </div>
            <div className="space-y-2.5">
              <p className="text-[#D7A441] font-semibold uppercase text-xs tracking-wider">
                {t("সংস্কৃতি ও সহায়তা", "Culture & Guide")}
              </p>
              <Link href="/food" className="block hover:text-[#E9C878] transition-colors">
                {t("খাবার, ক্যাফে ও মিষ্টি", "Food, Cafes & Sweets")}
              </Link>
              <Link href="/tourist-places" className="block hover:text-[#E9C878] transition-colors">
                {t("বর্ধমানের দর্শনীয় স্থান", "Tourist Places")}
              </Link>
              <Link href="/utsav" className="block hover:text-[#E9C878] transition-colors">
                {t("বর্ধমানের উৎসব ও মেলা", "Utsav & Rural Melas")}
              </Link>
              <Link href="/people" className="block hover:text-[#E9C878] transition-colors">
                {t("বর্ধমানের মানুষ ও প্রশাসন", "People & Public Directory")}
              </Link>
              <Link href="/schedule" className="block hover:text-[#E9C878] transition-colors">
                {t("পুজোর সময়সূচি", "Puja Calendar")}
              </Link>
              <Link href="/gallery" className="block hover:text-[#E9C878] transition-colors">
                {t("গ্যালারি", "Gallery")}
              </Link>
              <Link href="/stories" className="block hover:text-[#E9C878] transition-colors">
                {t("পুজোর গল্প", "Puja Stories")}
              </Link>
              <Link href="/history" className="block hover:text-[#E9C878] transition-colors">
                {t("বর্ধমানের ইতিহাস (A–Z)", "Bardhaman History (A–Z)")}
              </Link>
              <Link href="/greeting-card" className="block hover:text-[#E9C878] transition-colors">
                {t("শুভেচ্ছা কার্ড স্টুডিও", "Puja E-Card Studio")}
              </Link>
              <Link href="/travel-guide" className="block hover:text-[#E9C878] transition-colors">
                {t("যাতায়াত ও যোগাযোগ", "Travel Guide")}
              </Link>
              <Link href="/admin" className="block text-[#E9C878] font-semibold hover:underline transition-colors">
                {t("অ্যাডমিন লগইন (সাইট আপডেট)", "Owner Admin Studio")}
              </Link>
            </div>
          </div>

          <div className="bg-[#781525]/50 border border-[#D7A441]/35 rounded-2xl p-5 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#E9C878]">
              {t("তথ্য ও স্বচ্ছতা নীতি", "Verification & Attribution")}
            </p>
            <p className="text-xs leading-relaxed text-[#FFF1D9]/90">
              {t(
                "এই ওয়েবসাইটটি বর্ধমানের দুর্গাপুজো পরিক্রমার তথ্যভিত্তিক ডিজিটাল উদ্যোগ। তথ্যের নির্ভুলতা ও ছবি ব্যবহারের অনুমতি যাচাই সাপেক্ষ।",
                "This platform is a research-backed digital initiative for Bardhaman Durga Puja Parikrama. Theme, timing, and image permissions are strictly tracked by verification status."
              )}
            </p>
            <p className="text-[11px] text-[#E9C878]/85">
              {t(
                "মানচিত্র ও সড়ক দূরত্ব: OpenStreetMap / OSRM ও Google Maps Platform • মিডিয়া: Wikimedia Commons (CC BY / CC BY-SA)",
                "Geo & Routing: OpenStreetMap / OSRM & Google Maps Platform • Media: Wikimedia Commons (CC BY / CC BY-SA)"
              )}
            </p>
          </div>
        </div>

        <div className="my-8 opacity-60">
          <AlpanaDivider className="w-full max-w-sm mx-auto h-6" />
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#FFF1D9]/70">
          <p>
            © ২০২৬ {t("বর্ধমানের পুজো পরিক্রমা", "Bardhaman Durga Puja Parikrama")} • Purba Bardhaman, West Bengal
          </p>
          <p>
            {t("শুরু হোক বর্ধমান জংশন স্টেশন থেকে", "Starting from Burdwan Railway Station (BWN)")}
          </p>
        </div>
      </div>
    </footer>
  );
}
