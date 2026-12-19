"use client";

import React, { useState } from "react";
import { AppStateProvider } from "@/lib/i18n";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SearchModal } from "@/components/SearchModal";
import { FavouritesDrawer } from "@/components/FavouritesDrawer";
import { FloatingAudioPlayer } from "@/components/AudioPlayer";
import { CinematicIntro } from "@/components/CinematicIntro";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { PujaCompanion } from "@/components/PujaCompanion";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [audioOpen, setAudioOpen] = useState(false);

  return (
    <AppStateProvider>
      <div className="min-h-screen flex flex-col pb-16 md:pb-0">
        <CinematicIntro />
        <Navbar onToggleAudioDrawer={() => setAudioOpen((v) => !v)} />
        <main className="flex-1">{children}</main>
        <Footer />
        <SearchModal />
        <FavouritesDrawer />
        <PujaCompanion />
        <FloatingAudioPlayer open={audioOpen} onOpenChange={setAudioOpen} />
        <MobileBottomNav />
      </div>
    </AppStateProvider>
  );
}
