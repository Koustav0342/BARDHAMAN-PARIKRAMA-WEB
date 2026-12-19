"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { Lang } from "@/types";
import { apiFetch } from "@/lib/api";

interface AppStateContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
  t: (bn: string | null | undefined, en?: string | null | undefined) => string;
  sessionToken: string;
  favouritePandalIds: number[];
  favouriteRestaurantIds: number[];
  toggleFavourite: (type: "pandal" | "restaurant", id: number) => Promise<void>;
  visitedPandalIds: number[];
  toggleVisitedPandal: (id: number) => void;
  routeFoodSlugs: string[];
  addFoodToRoute: (slug: string) => void;
  removeFoodFromRoute: (slug: string) => void;
  isSearchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
  isFavDrawerOpen: boolean;
  setFavDrawerOpen: (v: boolean) => void;
  festivalMode: boolean;
  toggleFestivalMode: () => void;
  isCompanionOpen: boolean;
  setCompanionOpen: (v: boolean) => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

function ensureSessionToken(): string {
  if (typeof window === "undefined") return "ssr";
  let tok = localStorage.getItem("bdp_session_token");
  if (!tok) {
    tok = "guest-" + Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem("bdp_session_token", tok);
  }
  return tok;
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("bn");
  const [sessionToken, setSessionToken] = useState<string>("");
  const [favouritePandalIds, setFavouritePandalIds] = useState<number[]>([]);
  const [favouriteRestaurantIds, setFavouriteRestaurantIds] = useState<number[]>([]);
  const [visitedPandalIds, setVisitedPandalIds] = useState<number[]>([]);
  const [routeFoodSlugs, setRouteFoodSlugs] = useState<string[]>([]);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [isFavDrawerOpen, setFavDrawerOpen] = useState(false);
  const [festivalMode, setFestivalMode] = useState(false);
  const [isCompanionOpen, setCompanionOpen] = useState(false);

  useEffect(() => {
    const savedFest = localStorage.getItem("bdp_festival_mode") === "1";
    setFestivalMode(savedFest);
    if (savedFest) document.documentElement.classList.add("festival-mode");
  }, []);

  const toggleFestivalMode = () => {
    setFestivalMode((prev) => {
      const next = !prev;
      localStorage.setItem("bdp_festival_mode", next ? "1" : "0");
      document.documentElement.classList.toggle("festival-mode", next);
      return next;
    });
  };

  useEffect(() => {
    const savedLang = (localStorage.getItem("bdp_lang") as Lang | null) || "bn";
    setLangState(savedLang);
    const tok = ensureSessionToken();
    setSessionToken(tok);

    const savedFood = localStorage.getItem("bdp_route_foods");
    if (savedFood) {
      try {
        setRouteFoodSlugs(JSON.parse(savedFood));
      } catch {
        // ignore
      }
    }

    const localPandals = localStorage.getItem("bdp_fav_pandals");
    const localRests = localStorage.getItem("bdp_fav_restaurants");
    const localVisited = localStorage.getItem("bdp_visited_pandals");
    if (localPandals) {
      try {
        setFavouritePandalIds(JSON.parse(localPandals));
      } catch {}
    }
    if (localRests) {
      try {
        setFavouriteRestaurantIds(JSON.parse(localRests));
      } catch {}
    }
    if (localVisited) {
      try {
        setVisitedPandalIds(JSON.parse(localVisited));
      } catch {}
    }

    apiFetch<{ pandals: number[]; restaurants: number[] }>(`/api/v1/favourites?session_token=${encodeURIComponent(tok)}`)
      .then((res) => {
        if (res.pandals.length > 0 || res.restaurants.length > 0) {
          setFavouritePandalIds(res.pandals);
          setFavouriteRestaurantIds(res.restaurants);
          localStorage.setItem("bdp_fav_pandals", JSON.stringify(res.pandals));
          localStorage.setItem("bdp_fav_restaurants", JSON.stringify(res.restaurants));
        }
      })
      .catch(() => {
        // Offline / local fallback already loaded
      });
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem("bdp_lang", l);
  };

  const toggleLang = () => setLang(lang === "bn" ? "en" : "bn");

  const t = (bn: string | null | undefined, en?: string | null | undefined) => {
    if (lang === "en" && en) return en;
    return bn || en || "";
  };

  const toggleFavourite = async (type: "pandal" | "restaurant", id: number) => {
    const isPandal = type === "pandal";
    const list = isPandal ? favouritePandalIds : favouriteRestaurantIds;
    const exists = list.includes(id);
    const updated = exists ? list.filter((x) => x !== id) : [...list, id];

    if (isPandal) {
      setFavouritePandalIds(updated);
      localStorage.setItem("bdp_fav_pandals", JSON.stringify(updated));
    } else {
      setFavouriteRestaurantIds(updated);
      localStorage.setItem("bdp_fav_restaurants", JSON.stringify(updated));
    }

    if (!sessionToken) return;
    try {
      if (exists) {
        await apiFetch(
          `/api/v1/favourites?session_token=${encodeURIComponent(sessionToken)}&item_type=${type}&item_id=${id}`,
          { method: "DELETE" }
        );
      } else {
        await apiFetch("/api/v1/favourites", {
          method: "POST",
          body: JSON.stringify({ session_token: sessionToken, item_type: type, item_id: id }),
        });
      }
    } catch {
      // LocalStorage still retains preference
    }
  };

  const addFoodToRoute = (slug: string) => {
    setRouteFoodSlugs((prev) => {
      if (prev.includes(slug)) return prev;
      const next = [...prev, slug];
      localStorage.setItem("bdp_route_foods", JSON.stringify(next));
      return next;
    });
  };

  const removeFoodFromRoute = (slug: string) => {
    setRouteFoodSlugs((prev) => {
      const next = prev.filter((s) => s !== slug);
      localStorage.setItem("bdp_route_foods", JSON.stringify(next));
      return next;
    });
  };

  const toggleVisitedPandal = (id: number) => {
    setVisitedPandalIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      localStorage.setItem("bdp_visited_pandals", JSON.stringify(next));
      return next;
    });
  };

  return (
    <AppStateContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        t,
        sessionToken,
        favouritePandalIds,
        favouriteRestaurantIds,
        toggleFavourite,
        visitedPandalIds,
        toggleVisitedPandal,
        routeFoodSlugs,
        addFoodToRoute,
        removeFoodFromRoute,
        isSearchOpen,
        setSearchOpen,
        isFavDrawerOpen,
        setFavDrawerOpen,
        festivalMode,
        toggleFestivalMode,
        isCompanionOpen,
        setCompanionOpen,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error("useAppState must be used inside AppStateProvider");
  return ctx;
}
