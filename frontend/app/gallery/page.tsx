"use client";

import React, { useEffect, useMemo, useState } from "react";
import { X, ChevronLeft, ChevronRight, Download, ExternalLink } from "lucide-react";
import { apiFetch, resolveMediaUrl } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import type { GalleryItem } from "@/types";

export default function GalleryPage() {
  const { t } = useAppState();
  const [images, setImages] = useState<GalleryItem[]>([]);
  const [activeCat, setActiveCat] = useState<string>("all");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    apiFetch<GalleryItem[]>("/api/v1/gallery").then(setImages).catch(() => {});
  }, []);

  const categories = useMemo(() => {
    const uniq = new Map<string, { bn: string; en: string }>();
    images.forEach((img) => uniq.set(img.category, { bn: img.category, en: img.category_en }));
    return Array.from(uniq.values());
  }, [images]);

  const filtered = useMemo(() => {
    if (activeCat === "all") return images;
    return images.filter((i) => i.category === activeCat);
  }, [images, activeCat]);

  const activeImg = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-widest text-[#C8102E]">
          {t("বর্ধমান ও বাংলার শারদ চিত্রমালা", "Verified CC-Licensed Visual Archive")}
        </span>
        <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[#781525]">
          {t("পুজোর গ্যালারি", "Durga Puja Gallery")}
        </h1>
        <p className="text-sm text-[#30201C]/80">
          {t(
            "প্রতিটি ছবি ক্রিয়েটিভ কমন্স (CC BY / CC BY-SA) লাইসেন্স ও আলোকচিত্রীর স্বীকৃতিসহ প্রদর্শিত।",
            "Every photograph includes verified Creative Commons licensing and photographer attribution."
          )}
        </p>
      </div>

      {/* Category Chips */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveCat("all")}
          className={`px-4 py-2 rounded-full text-xs font-semibold ${
            activeCat === "all"
              ? "bg-[#781525] text-[#FFF7E8]"
              : "bg-[#FFF1D9] text-[#781525] border border-[#D7A441]/50"
          }`}
        >
          {t("সব ছবি", "All Photos")}
        </button>
        {categories.map((c) => (
          <button
            key={c.bn}
            type="button"
            onClick={() => setActiveCat(c.bn)}
            className={`px-4 py-2 rounded-full text-xs font-semibold ${
              activeCat === c.bn
                ? "bg-[#781525] text-[#FFF7E8]"
                : "bg-[#FFF1D9] text-[#781525] border border-[#D7A441]/50"
            }`}
          >
            {t(c.bn, c.en)}
          </button>
        ))}
      </div>

      {/* Masonry-like Responsive Grid */}
      <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
        {filtered.map((img, idx) => (
          <div
            key={img.id}
            onClick={() => setLightboxIdx(idx)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter") setLightboxIdx(idx);
            }}
            className="break-inside-avoid alpana-card rounded-3xl overflow-hidden cursor-pointer group hover:shadow-xl transition-all"
          >
            <div className="overflow-hidden">
              <img
                src={resolveMediaUrl(img.image_url) || ""}
                alt={t(img.title_bn, img.title_en)}
                loading="lazy"
                className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-4 space-y-1">
              <span className="text-[11px] font-bold text-[#C8102E]">{t(img.category, img.category_en)}</span>
              <h3 className="font-editorial font-bold text-base text-[#781525]">{t(img.title_bn, img.title_en)}</h3>
              <p className="text-[11px] text-[#30201C]/70">
                {img.photographer} • {img.license}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Fullscreen Lightbox */}
      {activeImg && lightboxIdx !== null && (
        <div className="fixed inset-0 z-50 bg-black/90 flex flex-col justify-between p-4 sm:p-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-editorial text-lg sm:text-xl font-bold text-[#E9C878]">
                {t(activeImg.title_bn, activeImg.title_en)}
              </h3>
              <p className="text-xs text-white/75">
                {activeImg.photographer} • {activeImg.license} ({activeImg.year})
              </p>
            </div>
            <div className="flex items-center gap-2">
              {activeImg.download_allowed && (
                <a
                  href={activeImg.image_url}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs inline-flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t("ডাউনলোড", "Download")}</span>
                </a>
              )}
              <a
                href={activeImg.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs inline-flex items-center gap-1"
              >
                <span>{t("মূল সূত্র", "Source")}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                className="p-2 rounded-full bg-white/15 hover:bg-white/25"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex-1 flex items-center justify-center relative my-4">
            <button
              type="button"
              onClick={() => setLightboxIdx((lightboxIdx - 1 + filtered.length) % filtered.length)}
              className="absolute left-2 p-3 rounded-full bg-black/50 hover:bg-black/80 text-white"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <img
              src={resolveMediaUrl(activeImg.image_url) || ""}
              alt={t(activeImg.title_bn, activeImg.title_en)}
              className="max-h-[75vh] max-w-full rounded-2xl object-contain"
            />
            <button
              type="button"
              onClick={() => setLightboxIdx((lightboxIdx + 1) % filtered.length)}
              className="absolute right-2 p-3 rounded-full bg-black/50 hover:bg-black/80 text-white"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
