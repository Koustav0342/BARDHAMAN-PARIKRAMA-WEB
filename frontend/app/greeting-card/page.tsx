"use client";

import React, { useEffect, useRef, useState } from "react";
import { Download, Sparkles, Palette, RefreshCw } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import { AlponaMandalaWatermark } from "@/components/Motifs";
import type { QuoteItem } from "@/types";

type CardTheme = "velvet" | "ivory" | "sindoor" | "heritage_poster" | "i_love_bdn";

const THEMES: Record<
  CardTheme,
  { name_bn: string; name_en: string; bg1: string; bg2: string; border: string; title: string; body: string; accent: string }
> = {
  velvet: {
    name_bn: "রয়্যাল বারগান্ডি ও স্বর্ণ",
    name_en: "Royal Burgundy & Gold",
    bg1: "#4A0A17",
    bg2: "#220309",
    border: "#D7A441",
    title: "#F4D88C",
    body: "#FFF7E8",
    accent: "#E9C878",
  },
  ivory: {
    name_bn: "লাল-পাড় সাদা আলপনা",
    name_en: "Traditional Lal-Paar Ivory",
    bg1: "#FFF9EE",
    bg2: "#F6E2BC",
    border: "#C8102E",
    title: "#781525",
    body: "#30201C",
    accent: "#C8102E",
  },
  sindoor: {
    name_bn: "সিঁদুর লাল ও শারদ গোল্ড",
    name_en: "Festive Sindoor Crimson",
    bg1: "#A80E27",
    bg2: "#580716",
    border: "#F3D786",
    title: "#FFF7E8",
    body: "#FFF1D9",
    accent: "#F3D786",
  },
  heritage_poster: {
    name_bn: "কার্জন গেট ঐতিহ্য পোস্টার",
    name_en: "Heritage Explorer — Curzon Gate",
    bg1: "#1E1B18",
    bg2: "#3B1C12",
    border: "#E9C878",
    title: "#E9C878",
    body: "#FFF7E8",
    accent: "#D7A441",
  },
  i_love_bdn: {
    name_bn: "I ♥ Bardhaman পোস্টার",
    name_en: "I ♥ Bardhaman",
    bg1: "#0F3D3E",
    bg2: "#082024",
    border: "#F3D786",
    title: "#FFE082",
    body: "#F7F3E9",
    accent: "#FF6B6B",
  },
};

export default function GreetingCardPage() {
  const { t, lang } = useAppState();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [quotes, setQuotes] = useState<QuoteItem[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [senderName, setSenderName] = useState("কৌস্তভ ও পরিবার");
  const [recipientName, setRecipientName] = useState("সকল প্রিয়জন");
  const [theme, setTheme] = useState<CardTheme>("velvet");

  useEffect(() => {
    apiFetch<QuoteItem[]>("/api/v1/quotes").then(setQuotes).catch(() => {});
  }, []);

  const currentQuote = quotes[selectedIdx];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 900;
    const H = 1120;
    const th = THEMES[theme];

    // Background radial gradient
    const grad = ctx.createRadialGradient(W * 0.5, H * 0.3, 60, W * 0.5, H * 0.5, H * 0.75);
    grad.addColorStop(0, th.bg1);
    grad.addColorStop(1, th.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Outer double museum border
    ctx.strokeStyle = th.border;
    ctx.lineWidth = 6;
    ctx.strokeRect(28, 28, W - 56, H - 56);
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 42, W - 84, H - 84);

    // Subtle Mandala rings at center top
    ctx.save();
    ctx.translate(W / 2, 235);
    ctx.strokeStyle = th.accent;
    ctx.globalAlpha = 0.25;
    for (let r = 65; r <= 135; r += 28) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Header Crest Badge
    ctx.fillStyle = th.accent;
    ctx.font = "bold 22px sans-serif";
    ctx.textAlign = "center";
    const crestText =
      theme === "heritage_poster"
        ? lang === "en"
          ? "BARDHAMAN ONE • ROYAL HERITAGE ARCHIVE"
          : "বর্ধমান ওয়ান • ঐতিহ্যবাহী বিজয় তোরণ"
        : theme === "i_love_bdn"
        ? lang === "en"
          ? "BARDHAMAN ONE • THE DIGITAL SOUL OF BENGAL"
          : "বর্ধমান ওয়ান • প্রিয় শহর, প্রিয় স্মৃতি"
        : lang === "en"
        ? "SHUBHO SHARADIYA 1433 • 2026"
        : "শুভ শারদীয়া ১৪৩৩ বঙ্গাব্দ • ২০২৬";
    ctx.fillText(crestText, W / 2, 130);

    // Main Headline
    ctx.fillStyle = th.title;
    ctx.font = "bold 54px serif";
    const mainHeadline =
      theme === "heritage_poster"
        ? lang === "en"
          ? "Heritage of Bardhaman"
          : "ঐতিহ্যের বর্ধমান পরিক্রমা"
        : theme === "i_love_bdn"
        ? "I ♥ Bardhaman"
        : lang === "en"
        ? "Shubho Sharadiya!"
        : "শারদীয়ার প্রীতি ও শুভেচ্ছা";
    ctx.fillText(mainHeadline, W / 2, 230);

    // Decorative Divider Line
    ctx.strokeStyle = th.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(220, 275);
    ctx.lineTo(W - 220, 275);
    ctx.stroke();

    // Recipient
    if (recipientName.trim()) {
      ctx.fillStyle = th.accent;
      ctx.font = "bold 28px sans-serif";
      ctx.fillText(
        lang === "en" ? `Dear ${recipientName},` : `প্রিয় ${recipientName},`,
        W / 2,
        365
      );
    }

    // Wrapped Quote Text
    const qText = currentQuote
      ? `“${lang === "en" ? currentQuote.text_en : currentQuote.text_bn}”`
      : "“শহরের অলিগলি, আলোর মেলা, ঢাকের তালে মায়ের আগমনী।”";

    ctx.fillStyle = th.body;
    ctx.font = "bold 38px serif";
    const words = qText.split(" ");
    const lines: string[] = [];
    let line = "";
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > W - 180) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);

    let y = 470;
    for (const ln of lines.slice(0, 6)) {
      ctx.fillText(ln, W / 2, y);
      y += 62;
    }

    // Footer Signature
    ctx.fillStyle = th.title;
    ctx.font = "bold 32px sans-serif";
    ctx.fillText(
      lang === "en" ? `Warm Wishes, ${senderName}` : `বিনীত শুভেচ্ছায় — ${senderName}`,
      W / 2,
      H - 210
    );

    ctx.fillStyle = th.accent;
    ctx.font = "600 20px sans-serif";
    ctx.fillText("বর্ধমানের পুজো পরিক্রমা ২০২৬ • Purba Bardhaman", W / 2, H - 105);
  }, [currentQuote, senderName, recipientName, theme, lang]);

  const downloadCard = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `sharadiya-2026-card-${theme}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="hero-velvet rounded-[30px] p-6 sm:p-10 text-[#FFF7E8] border border-[#D7A441]/60 shadow-2xl relative overflow-hidden">
        <AlponaMandalaWatermark className="w-64 h-64 absolute -top-12 -right-10 pointer-events-none opacity-75 animate-mandala-slow" />
        <div className="relative space-y-2.5 max-w-3xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-[#D7A441]/55 text-[11px] font-bold uppercase tracking-widest text-[#E9C878]">
            <Sparkles className="w-3.5 h-3.5" />
            {t("ডিজিটাল শারদ শুভেচ্ছা স্টুডিও", "Sharadiya Greeting E-Card Studio")}
          </span>
          <h1 className="font-editorial text-3xl sm:text-5xl font-bold leading-tight">
            {t("পুজোর শুভেচ্ছা কার্ড বানান", "Create Your Own Puja Greeting Card")}
          </h1>
          <p className="text-sm sm:text-base text-[#FFF1D9]/88">
            {t(
              "নিজের নাম ও পছন্দের শারদীয়া পঙক্তি দিয়ে প্রিয়জনদের জন্য সুন্দর ডিজিটাল শুভেচ্ছা কার্ড তৈরি করে ১ ক্লিকে PNG ডাউনলোড করুন।",
              "Pick a heritage Bengali quote, add your name, choose a royal palette, and download an instant PNG e-card for WhatsApp or Instagram."
            )}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Controls */}
        <div className="lg:col-span-5 alpana-card rounded-3xl p-6 space-y-5">
          <div>
            <label className="block text-xs font-bold text-[#781525] mb-1.5">
              {t("প্রাপকের নাম (যাকে পাঠাবেন)", "Recipient Name")}
            </label>
            <input
              type="text"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D7A441]/60 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#781525] mb-1.5">
              {t("আপনার নাম / পরিবারের নাম", "Your Name / Family")}
            </label>
            <input
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D7A441]/60 text-sm"
            />
          </div>

          <div>
            <p className="text-xs font-bold text-[#781525] mb-2 inline-flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-[#C8102E]" />
              <span>{t("কার্ডের রঙ ও থিম", "Card Palette")}</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(Object.keys(THEMES) as CardTheme[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setTheme(k)}
                  className={`p-2.5 rounded-xl text-xs font-bold border text-center transition-colors ${
                    theme === k
                      ? "bg-[#781525] text-[#FFF7E8] border-[#781525]"
                      : "bg-white text-[#781525] border-[#D7A441]/55 hover:bg-[#FFF1D9]"
                  }`}
                >
                  {t(THEMES[k].name_bn, THEMES[k].name_en)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[#781525]">
                {t("পঙক্তি বেছে নিন", "Select Sharad Quote")}
              </label>
              {quotes.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedIdx((i) => (i + 1) % quotes.length)}
                  className="text-xs font-bold text-[#C8102E] inline-flex items-center gap-1 hover:underline"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>{t("পরের পঙক্তি", "Next Quote")}</span>
                </button>
              )}
            </div>
            <select
              value={selectedIdx}
              onChange={(e) => setSelectedIdx(Number(e.target.value))}
              className="w-full p-2.5 rounded-xl bg-white border border-[#D7A441]/60 text-xs"
            >
              {quotes.map((q, i) => (
                <option key={q.id} value={i}>
                  {i + 1}. {t(q.text_bn, q.text_en).slice(0, 64)}...
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={downloadCard}
            className="w-full py-3.5 px-5 rounded-2xl bg-[#C8102E] hover:bg-[#781525] text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>{t("হাই-কোয়ালিটি কার্ড ডাউনলোড করুন (PNG)", "Download Greeting Card (PNG)")}</span>
          </button>
        </div>

        {/* Live Canvas Preview */}
        <div className="lg:col-span-7 flex justify-center">
          <div className="royal-plaque rounded-[32px] p-4 max-w-md w-full">
            <canvas
              ref={canvasRef}
              width={900}
              height={1120}
              className="w-full h-auto rounded-2xl shadow-xl"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
