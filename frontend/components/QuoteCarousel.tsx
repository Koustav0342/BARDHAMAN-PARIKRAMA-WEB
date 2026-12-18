"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Quote as QuoteIcon, Copy, Check, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { apiFetch } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import { CornerAlpona, SectionOrnament } from "@/components/Motifs";
import type { QuoteItem } from "@/types";

export function QuoteCarousel() {
  const { t } = useAppState();
  const [quotes, setQuotes] = useState<QuoteItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    apiFetch<QuoteItem[]>("/api/v1/quotes")
      .then((data) => {
        if (data.length > 0) setQuotes(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (quotes.length <= 1) return;
    const timer = setInterval(() => {
      setIdx((i) => (i + 1) % quotes.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [quotes.length]);

  if (quotes.length === 0) return null;
  const current = quotes[idx];

  const copyQuote = async () => {
    try {
      await navigator.clipboard?.writeText(`“${t(current.text_bn, current.text_en)}” — ${current.attribution_bn}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="royal-plaque rounded-[32px] p-6 sm:p-10 relative overflow-hidden">
      <CornerAlpona className="hidden sm:block w-14 h-14 absolute top-1.5 left-1.5 pointer-events-none opacity-80" />
      <CornerAlpona className="hidden sm:block w-14 h-14 absolute bottom-1.5 right-1.5 rotate-180 pointer-events-none opacity-80" />

      <div className="relative space-y-5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#781525] text-[#E9C878] text-[11px] font-bold">
            <Sparkles className="w-3 h-3" />
            <span>
              {t(`শারদ বার্তা • ${idx + 1}/${quotes.length}`, `Sharad Quote • ${idx + 1}/${quotes.length}`)}
            </span>
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={copyQuote}
              className="px-3 py-1.5 rounded-full bg-white/90 border border-[#D7A441]/60 text-[#781525] hover:bg-[#781525] hover:text-[#FFF7E8] text-[11px] font-bold inline-flex items-center gap-1 transition-colors"
            >
              {copied ? <Check className="w-3 h-3 text-green-700" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? t("কপি হয়েছে!", "Copied!") : t("পঙক্তি কপি", "Copy Quote")}</span>
            </button>

            <button
              type="button"
              onClick={() => setIdx((i) => (i - 1 + quotes.length) % quotes.length)}
              aria-label="Previous quote"
              className="p-2 rounded-full bg-white/90 border border-[#D7A441]/60 text-[#781525] hover:bg-[#781525] hover:text-[#FFF7E8] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setIdx((i) => (i + 1) % quotes.length)}
              aria-label="Next quote"
              className="p-2 rounded-full bg-white/90 border border-[#D7A441]/60 text-[#781525] hover:bg-[#781525] hover:text-[#FFF7E8] transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-col items-center text-center px-2 sm:px-8 min-h-[112px] justify-center">
          <QuoteIcon className="w-8 h-8 text-[#D7A441] mb-2 opacity-80" />
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
              className="space-y-3"
            >
              <p className="font-editorial text-xl sm:text-2xl lg:text-[26px] font-bold text-[#781525] leading-relaxed">
                “{t(current.text_bn, current.text_en)}”
              </p>
              <div className="flex flex-col items-center gap-2">
                <SectionOrnament className="w-36 h-3" />
                <p className="text-xs font-bold text-[#C8102E] uppercase tracking-widest">
                  — {current.attribution_bn}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Dot Indicators */}
        <div className="flex items-center justify-center gap-1.5 flex-wrap pt-1">
          {quotes.map((q, qIdx) => (
            <button
              key={q.id}
              type="button"
              onClick={() => setIdx(qIdx)}
              aria-label={`Quote ${qIdx + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                qIdx === idx ? "w-6 bg-[#C8102E]" : "w-1.5 bg-[#D7A441]/60 hover:bg-[#781525]/60"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
