"use client";

import React, { useState } from "react";
import { AppStateProvider } from "@/lib/i18n";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SearchModal } from "@/components/SearchModal";
import { FavouritesDrawer } from "@/components/FavouritesDrawer";
import { FloatingAudioPlayer } from "@/components/AudioPlayer";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [audioOpen, setAudioOpen] = useState(false);

  return (
    <AppStateProvider>
      <div className="min-h-screen flex flex-col">
        <Navbar onToggleAudioDrawer={() => setAudioOpen((v) => !v)} />
        <main className="flex-1">{children}</main>
        <Footer />
        <SearchModal />
        <FavouritesDrawer />
        <FloatingAudioPlayer open={audioOpen} onOpenChange={setAudioOpen} />
      </div>
    </AppStateProvider>
  );
}
