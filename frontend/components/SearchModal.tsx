"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Search, X, MapPin, Utensils, Clock, Trash2, Landmark, Sparkles, Users, Building2, ShieldAlert } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAppState } from "@/lib/i18n";

interface SearchHit {
  type: string;
  slug: string;
  title_bn: string;
  title_en: string;
  subtitle_bn: string;
  subtitle_en: string;
  url: string;
}

interface SearchResult {
  query: string;
  pandals: SearchHit[];
  restaurants: SearchHit[];
  destinations?: SearchHit[];
  utsavs?: SearchHit[];
  people?: SearchHit[];
  businesses?: SearchHit[];
  safety?: SearchHit[];
  localities: SearchHit[];
}

export function SearchModal() {
  const { isSearchOpen, setSearchOpen, t } = useAppState();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("bdp_recent_searches");
    if (saved) {
      try {
        setRecent(JSON.parse(saved));
      } catch {}
    }
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setResults(null);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await apiFetch<SearchResult>(`/api/v1/search?q=${encodeURIComponent(query.trim())}`);
        setResults(res);
      } catch {
        setResults(null);
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  if (!isSearchOpen) return null;

  const recordSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    const next = [clean, ...recent.filter((r) => r !== clean)].slice(0, 6);
    setRecent(next);
    localStorage.setItem("bdp_recent_searches", JSON.stringify(next));
  };

  const clearHistory = () => {
    setRecent([]);
    localStorage.removeItem("bdp_recent_searches");
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#30201C]/65 backdrop-blur-sm flex items-start justify-center pt-16 px-4">
      <div className="w-full max-w-2xl bg-[#FFF7E8] border-2 border-[#D7A441] rounded-3xl shadow-2xl overflow-hidden">
        <div className="p-4 border-b border-[#D7A441]/35 flex items-center gap-3 bg-[#FFF1D9]/60">
          <Search className="w-5 h-5 text-[#781525] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(
              "প্যান্ডেল, এলাকা, থিম বা খাবার খুঁজুন (যেমন: খোসবাগান, সবুজ সংঘ, সীতাভোগ)...",
              "Search pandals, themes, localities, or food (e.g. Khosbagan, Sabuj Sangha, Sitabhog)..."
            )}
            className="w-full bg-transparent text-[#30201C] placeholder:text-[#30201C]/50 focus:outline-none text-sm sm:text-base"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="p-1.5 rounded-full hover:bg-[#781525]/10 text-[#781525]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 max-h-[65vh] overflow-y-auto space-y-5">
          {!query.trim() && recent.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#781525]/75 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {t("সাম্প্রতিক অনুসন্ধান", "Recent Searches")}
                </span>
                <button
                  type="button"
                  onClick={clearHistory}
                  className="text-xs text-[#C8102E] hover:underline flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  {t("মুছে ফেলুন", "Clear")}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {recent.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="px-3 py-1 rounded-full text-xs bg-[#FFF1D9] border border-[#D7A441]/50 text-[#781525] hover:bg-[#781525] hover:text-[#FFF7E8]"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {!query.trim() && (
            <div className="text-xs text-[#30201C]/70">
              <p className="font-semibold text-[#781525] mb-2">{t("দ্রুত অনুসন্ধান", "Popular Searches")}</p>
              <div className="flex flex-wrap gap-2">
                {["খোসবাগান", "Curzon Gate", "সীতাভোগ", "বর্ধমান উৎসব", "Moumita", "সর্বমঙ্গলা", "Burdwan Police"].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setQuery(chip)}
                    className="px-3 py-1 rounded-full bg-white border border-[#D7A441]/40 text-[#30201C] hover:border-[#C8102E]"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          )}

          {loading && <p className="text-sm text-[#781525]">{t("খোঁজা হচ্ছে...", "Searching...")}</p>}

          {results && !loading && (
            <div className="space-y-4">
              {results.pandals.length === 0 &&
                results.restaurants.length === 0 &&
                (results.destinations?.length ?? 0) === 0 &&
                (results.utsavs?.length ?? 0) === 0 &&
                (results.people?.length ?? 0) === 0 &&
                (results.businesses?.length ?? 0) === 0 &&
                (results.safety?.length ?? 0) === 0 &&
                results.localities.length === 0 && (
                <p className="text-sm text-[#30201C]/70 text-center py-6">
                  {t("কোনো ফলাফল পাওয়া যায়নি। অন্য শব্দ দিয়ে চেষ্টা করুন।", "No matching results found.")}
                </p>
              )}

              {[
                { key: "pandals", labelBn: "পুজো প্যান্ডেল", labelEn: "Puja Pandals", items: results.pandals, icon: MapPin, color: "text-[#C8102E]" },
                { key: "destinations", labelBn: "ঐতিহ্য ও দর্শনীয় স্থান", labelEn: "Heritage & Places", items: results.destinations || [], icon: Landmark, color: "text-[#781525]" },
                { key: "restaurants", labelBn: "খাবার, ক্যাফে ও মিষ্টি", labelEn: "Food & Sweets", items: results.restaurants, icon: Utensils, color: "text-[#D7A441]" },
                { key: "utsavs", labelBn: "উৎসব ও মেলা", labelEn: "Festivals & Melas", items: results.utsavs || [], icon: Sparkles, color: "text-[#B81D24]" },
                { key: "people", labelBn: "জনপ্রতিনিধি ও প্রশাসন", labelEn: "People & Administration", items: results.people || [], icon: Users, color: "text-[#781525]" },
                { key: "businesses", labelBn: "ব্যবসা ও পরিষেবা", labelEn: "Local Businesses", items: results.businesses || [], icon: Building2, color: "text-[#0F766E]" },
                { key: "safety", labelBn: "নিরাপত্তা ও জরুরি সহায়তা", labelEn: "Safety & Helplines", items: results.safety || [], icon: ShieldAlert, color: "text-[#C8102E]" },
              ]
                .filter((grp) => grp.items.length > 0)
                .map((grp) => {
                  const Icon = grp.icon;
                  return (
                    <div key={grp.key}>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#781525] mb-2">
                        {t(grp.labelBn, grp.labelEn)}
                      </h4>
                      <div className="space-y-1.5">
                        {grp.items.map((hit, idx) => (
                          <Link
                            key={`${grp.key}-${hit.slug}-${idx}`}
                            href={hit.url}
                            onClick={() => {
                              recordSearch(query);
                              setSearchOpen(false);
                            }}
                            className="flex items-center justify-between p-2.5 rounded-xl bg-white/80 hover:bg-[#FFF1D9] border border-[#D7A441]/30 transition-colors"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <Icon className={`w-4 h-4 shrink-0 ${grp.color}`} />
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-[#30201C] truncate">{t(hit.title_bn, hit.title_en)}</p>
                                <p className="text-xs text-[#30201C]/65 truncate">{t(hit.subtitle_bn, hit.subtitle_en)}</p>
                              </div>
                            </div>
                            <span className="text-xs text-[#781525] font-medium shrink-0 ml-2">{t("দেখুন", "View")} →</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
