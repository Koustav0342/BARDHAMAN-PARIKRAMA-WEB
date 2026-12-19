"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, Send, X, ArrowRight, MessageCircle } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAppState } from "@/lib/i18n";

interface SuggestionLink {
  title_bn: string;
  title_en: string;
  url: string;
}

interface ChatMessage {
  role: "assistant" | "user";
  text: string;
  suggestions?: SuggestionLink[];
}

export function PujaCompanion() {
  const { t, lang, isCompanionOpen, setCompanionOpen } = useAppState();
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: t(
        "নমস্কার! আমি ‘আমার পুজো সঙ্গী’। বর্ধমানের ৩০টি পুজো, স্টেশন থেকে শর্ট রুট, সীতাভোগ-মিহিদানা বা ইতিহাস—যেকোনো প্রশ্ন করুন।",
        "Namaskar! I'm your Bardhaman Puja Companion. Ask about 30 pandals, routes from station, Sitabhog–Mihidana, timings, or heritage."
      ),
      suggestions: [
        { title_bn: "স্টেশনের কাছের প্যান্ডেল", title_en: "Pandals near Station", url: "/pandals" },
        { title_bn: "স্মার্ট রুট সাজান", title_en: "Plan a Route", url: "/routes" },
      ],
    },
  ]);

  const ask = async (queryText: string) => {
    const trimmed = queryText.trim();
    if (!trimmed || busy) return;
    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setBusy(true);

    try {
      const res = await apiFetch<{ reply_bn: string; reply_en: string; suggestions?: SuggestionLink[] }>(
        "/api/v1/companion",
        {
          method: "POST",
          body: JSON.stringify({ query: trimmed, lang }),
        }
      );
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: lang === "en" ? res.reply_en : res.reply_bn,
          suggestions: res.suggestions || [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: t(
            "এই মুহূর্তে সংযোগে সাময়িক সমস্যা হয়েছে। নিচের সরাসরি লিংকগুলো ব্যবহার করতে পারেন:",
            "Temporary connection issue. Use the direct guides below:"
          ),
          suggestions: [
            { title_bn: "৩০টি প্যান্ডেল", title_en: "30 Pandals", url: "/pandals" },
            { title_bn: "রুট প্ল্যানার", title_en: "Route Planner", url: "/routes" },
          ],
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  const quickChips = [
    { bn: "স্টেশনের কাছে কোন প্যান্ডেল?", en: "Pandals near Burdwan Station?" },
    { bn: "সীতাভোগ ও ভালো খাবার কোথায়?", en: "Best Sitabhog & food spots?" },
    { bn: "অষ্টমীর সন্ধিপূজা ও তারিখ?", en: "Ashtami & 2026 dates?" },
    { bn: "রাজবাড়ি ও ১০৮ শিব মন্দির ইতিহাস", en: "Rajbari & 108 Shiva heritage" },
  ];

  return (
    <>
      {/* Floating Companion Launcher */}
      <button
        type="button"
        onClick={() => setCompanionOpen(!isCompanionOpen)}
        aria-label={t("আমার পুজো সঙ্গী", "My Puja Companion")}
        className="hidden md:inline-flex fixed bottom-5 left-5 z-40 items-center gap-2 px-4 py-2.5 rounded-full bg-[#220309] text-[#E9C878] border border-[#C9983A]/70 shadow-xl hover:bg-[#781525] transition-all no-print"
      >
        <Sparkles className="w-4 h-4 text-[#E9C878]" />
        <span className="text-xs font-bold">{t("আমার পুজো সঙ্গী", "Puja Companion")}</span>
      </button>

      {isCompanionOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center sm:justify-start sm:p-5 no-print">
          <div className="w-full sm:w-[410px] h-[82vh] sm:h-[560px] bg-[#FFF7E8] border-2 border-[#C9983A] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden">
            {/* Header */}
            <div className="bg-[#220309] text-[#FFF7E8] px-5 py-4 flex items-center justify-between border-b border-[#C9983A]/50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#C9983A]/20 border border-[#E9C878]/60 flex items-center justify-center">
                  <MessageCircle className="w-4 h-4 text-[#E9C878]" />
                </div>
                <div>
                  <h3 className="font-editorial text-base font-bold text-[#E9C878]">
                    {t("আমার পুজো সঙ্গী", "Amar Puja Sangi")}
                  </h3>
                  <p className="text-[10px] text-[#FFF1D9]/75">
                    {t("যাচাইকৃত বর্ধমান পুজো ও রুট সহায়ক", "Data-grounded Bardhaman Assistant")}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCompanionOpen(false)}
                className="p-1.5 rounded-full hover:bg-white/10 text-[#E9C878]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-[#FFF7E8] to-[#FBF0D9]">
              {messages.map((m, idx) => (
                <div key={idx} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                      m.role === "user"
                        ? "bg-[#781525] text-[#FFF7E8] rounded-br-sm"
                        : "bg-white border border-[#C9983A]/45 text-[#2B1B17] rounded-bl-sm shadow-xs"
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.suggestions && m.suggestions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2 max-w-[92%]">
                      {m.suggestions.map((sg) => (
                        <Link
                          key={sg.url + sg.title_en}
                          href={sg.url}
                          onClick={() => setCompanionOpen(false)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF1D9] border border-[#C9983A]/60 text-[11px] font-semibold text-[#781525] hover:bg-[#781525] hover:text-[#FFF7E8] transition-colors"
                        >
                          <span>{t(sg.title_bn, sg.title_en)}</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {busy && (
                <div className="text-xs text-[#781525]/70 italic px-2">
                  {t("তথ্য খোঁজা হচ্ছে...", "Looking up verified Bardhaman records...")}
                </div>
              )}
            </div>

            {/* Quick Prompt Chips */}
            <div className="px-3 py-2 border-t border-[#C9983A]/30 bg-[#FFF1D9]/80 flex gap-1.5 overflow-x-auto">
              {quickChips.map((chip) => (
                <button
                  key={chip.en}
                  type="button"
                  onClick={() => ask(t(chip.bn, chip.en))}
                  className="shrink-0 px-2.5 py-1 rounded-full bg-white border border-[#C9983A]/50 text-[11px] font-medium text-[#781525] hover:bg-[#781525] hover:text-[#FFF7E8] transition-colors"
                >
                  {t(chip.bn, chip.en)}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                ask(input);
              }}
              className="p-3 bg-[#FFF7E8] border-t border-[#C9983A]/45 flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t("এখানে প্রশ্ন লিখুন (যেমন: স্টেশনের কাছে প্যান্ডেল)...", "Ask anything about Bardhaman Puja...")}
                className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-[#C9983A]/50 text-xs sm:text-sm focus:outline-none focus:border-[#781525]"
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                className="px-3.5 py-2 rounded-xl bg-[#B81D24] hover:bg-[#781525] disabled:opacity-50 text-white transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
