"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Quote as QuoteIcon } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import type { QuoteItem } from "@/types";

export function QuoteCarousel() {
  const { t } = useAppState();
  const [quotes, setQuotes] = useState<QuoteItem[]>([]);
  const [idx, setIdx] = useState(0);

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
    }, 6500);
    return () => clearInterval(timer);
  }, [quotes.length]);

  if (quotes.length === 0) return null;
  const current = quotes[idx];

  return (
    <div className="alpana-card rounded-3xl p-6 sm:p-8 relative overflow-hidden">
      <div className="flex items-start justify-between gap-4">
        <QuoteIcon className="w-8 h-8 text-[#D7A441] shrink-0 mt-1" />
        <div className="flex-1 text-center px-2">
          <p className="font-editorial text-lg sm:text-2xl font-bold text-[#781525] leading-relaxed">
            “{t(current.text_bn, current.text_en)}”
          </p>
          <p className="text-xs font-semibold text-[#30201C]/70 mt-3 uppercase tracking-widest">
            — {current.attribution_bn}
          </p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setIdx((i) => (i - 1 + quotes.length) % quotes.length)}
            aria-label="Previous quote"
            className="p-2 rounded-full border border-[#D7A441]/50 text-[#781525] hover:bg-[#781525] hover:text-[#FFF7E8] transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIdx((i) => (i + 1) % quotes.length)}
            aria-label="Next quote"
            className="p-2 rounded-full border border-[#D7A441]/50 text-[#781525] hover:bg-[#781525] hover:text-[#FFF7E8] transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
