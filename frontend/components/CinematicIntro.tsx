"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { MaaDurgaEmblem, AlponaMandalaWatermark } from "@/components/Motifs";
import { useAppState } from "@/lib/i18n";

export function CinematicIntro() {
  const { t } = useAppState();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;
    if (sessionStorage.getItem("bdp_intro_seen") === "1") return;

    setVisible(true);
    const timer = setTimeout(() => {
      sessionStorage.setItem("bdp_intro_seen", "1");
      setVisible(false);
    }, 2400);
    return () => clearTimeout(timer);
  }, []);

  const dismiss = () => {
    if (typeof window !== "undefined") sessionStorage.setItem("bdp_intro_seen", "1");
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: "easeOut" } }}
          className="fixed inset-0 z-[100] bg-[#1E0308] text-[#FFF7E8] flex items-center justify-center p-6 overflow-hidden"
          role="dialog"
          aria-label="Bardhaman Parikrama Welcome"
        >
          <AlponaMandalaWatermark className="w-[520px] h-[520px] absolute inset-0 m-auto text-[#E9C878] opacity-15 pointer-events-none animate-mandala-slow" />
          <div className="relative z-10 text-center max-w-xl space-y-5">
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.55 }}
              className="flex justify-center"
            >
              <MaaDurgaEmblem className="w-16 h-16" />
            </motion.div>

            <motion.p
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="text-xs sm:text-sm uppercase tracking-[0.25em] text-[#E9C878]"
            >
              {t("শরতের আকাশে, উৎসবের আলোয়...", "Under Autumn Skies, In Festival Light...")}
            </motion.p>

            <motion.h2
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="font-editorial text-3xl sm:text-5xl font-bold gold-shimmer-text tracking-wide"
            >
              BARDHAMAN PARIKRAMA
            </motion.h2>

            <motion.p
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.45 }}
              className="text-base sm:text-lg text-[#FFF1D9]/90"
            >
              {t("এক শহর, ত্রিশটি পুজো, অগণিত গল্প।", "One Town, Thirty Pujas, Countless Stories.")}
            </motion.p>

            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.65 }}
              type="button"
              onClick={dismiss}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C9983A]/20 hover:bg-[#C9983A]/35 border border-[#E9C878]/60 text-xs font-semibold text-[#E9C878] transition-colors"
            >
              <span>{t("প্রবেশ করুন", "Skip Intro")}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
