"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Play, Pause, Volume2, VolumeX, Repeat, Music, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import type { AudioItem } from "@/types";

export function FloatingAudioPlayer({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { t } = useAppState();
  const [tracks, setTracks] = useState<AudioItem[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [loop, setLoop] = useState(true);
  const [waitingUnlock, setWaitingUnlock] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthStopRef = useRef<(() => void) | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const startedOnceRef = useRef(false);

  const stopSynth = useCallback(() => {
    if (synthStopRef.current) {
      synthStopRef.current();
      synthStopRef.current = null;
    }
    masterGainRef.current = null;
  }, []);

  const stopAll = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    stopSynth();
    setIsPlaying(false);
  }, [stopSynth]);

  const startSynth = useCallback(
    (kind: string, vol: number, muted: boolean) => {
      stopSynth();
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;
      const ctx = new AudioCtx();
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      const master = ctx.createGain();
      master.gain.value = muted ? 0 : vol * 0.4;
      master.connect(ctx.destination);
      masterGainRef.current = master;

      let timer: ReturnType<typeof setInterval> | null = null;
      if (kind === "dhak" || kind === "dhak_dhol") {
        const pattern = [
          { freq: 125, end: 56, gain: 0.95, kansor: true },
          { freq: 185, end: 108, gain: 0.52, kansor: false },
          { freq: 112, end: 54, gain: 0.78, kansor: false },
          { freq: 195, end: 115, gain: 0.48, kansor: true },
          { freq: 132, end: 58, gain: 0.90, kansor: false },
          { freq: 180, end: 106, gain: 0.55, kansor: false },
          { freq: 122, end: 55, gain: 0.82, kansor: true },
          { freq: 205, end: 120, gain: 0.52, kansor: false },
        ];
        let step = 0;
        const playBeat = () => {
          if (ctx.state === "suspended") return;
          const b = pattern[step % pattern.length];
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(b.freq, now);
          osc.frequency.exponentialRampToValueAtTime(b.end, now + 0.14);
          g.gain.setValueAtTime(b.gain, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
          osc.connect(g);
          g.connect(master);
          osc.start(now);
          osc.stop(now + 0.23);

          if (b.kansor) {
            const kOsc = ctx.createOscillator();
            const kG = ctx.createGain();
            kOsc.type = "sine";
            kOsc.frequency.setValueAtTime(1318.5, now);
            kG.gain.setValueAtTime(0.11, now);
            kG.gain.exponentialRampToValueAtTime(0.0005, now + 0.14);
            kOsc.connect(kG);
            kG.connect(master);
            kOsc.start(now);
            kOsc.stop(now + 0.15);
          }
          step++;
        };
        playBeat();
        timer = setInterval(playBeat, 240);
      } else {
        const osc = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        osc.type = kind === "shankha" ? "sawtooth" : "sine";
        osc.frequency.value = kind === "shankha" ? 293.66 : 620;
        lfo.frequency.value = kind === "ululation" ? 9.5 : 3.2;
        lfoGain.gain.value = kind === "ululation" ? 65 : 6;
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 1100;
        osc.connect(filter);
        filter.connect(master);
        osc.start();
        lfo.start();
        synthStopRef.current = () => {
          try {
            osc.stop();
            lfo.stop();
            ctx.close();
          } catch {}
        };
        return true;
      }

      synthStopRef.current = () => {
        if (timer) clearInterval(timer);
        try {
          ctx.close();
        } catch {}
      };
      return true;
    },
    [stopSynth]
  );

  const playTrack = useCallback(
    async (idx: number, trackList = tracks) => {
      const track = trackList[idx];
      if (!track) return;
      stopAll();
      setActiveIdx(idx);
      setIsMuted(false);
      localStorage.removeItem("bdp_dhak_user_paused");

      if (track.audio_url && audioRef.current) {
        try {
          audioRef.current.src = track.audio_url;
          audioRef.current.volume = volume;
          audioRef.current.muted = false;
          audioRef.current.loop = loop;
          await audioRef.current.play();
          setIsPlaying(true);
          setWaitingUnlock(false);
          return;
        } catch {
          // Fallback to local Web Audio synthesis
        }
      }
      const ok = startSynth(track.fallback_synth || "dhak", volume, false);
      if (ok) {
        setIsPlaying(true);
        setWaitingUnlock(false);
      }
    },
    [loop, startSynth, stopAll, tracks, volume]
  );

  useEffect(() => {
    apiFetch<AudioItem[]>("/api/v1/audio").then(setTracks).catch(() => {});
    return () => {
      stopAll();
    };
  }, [stopAll]);

  useEffect(() => {
    if (tracks.length === 0) return;

    const handleExternalStart = () => {
      startedOnceRef.current = true;
      playTrack(0, tracks);
    };
    window.addEventListener("bdp:start-dhak", handleExternalStart);

    if (!startedOnceRef.current && localStorage.getItem("bdp_dhak_user_paused") !== "1") {
      setWaitingUnlock(true);
      const onFirstGesture = () => {
        if (startedOnceRef.current) return;
        if (localStorage.getItem("bdp_dhak_user_paused") === "1") return;
        startedOnceRef.current = true;
        playTrack(0, tracks);
      };
      window.addEventListener("pointerdown", onFirstGesture, { once: true });
      window.addEventListener("keydown", onFirstGesture, { once: true });
      return () => {
        window.removeEventListener("bdp:start-dhak", handleExternalStart);
        window.removeEventListener("pointerdown", onFirstGesture);
        window.removeEventListener("keydown", onFirstGesture);
      };
    }

    return () => {
      window.removeEventListener("bdp:start-dhak", handleExternalStart);
    };
  }, [tracks, playTrack]);

  const togglePlay = () => {
    if (isPlaying) {
      localStorage.setItem("bdp_dhak_user_paused", "1");
      stopAll();
    } else {
      playTrack(activeIdx);
    }
  };

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (audioRef.current) audioRef.current.muted = nextMuted;
    if (masterGainRef.current) masterGainRef.current.gain.value = nextMuted ? 0 : volume * 0.4;
  };

  const handleVolume = (val: number) => {
    setVolume(val);
    if (val > 0 && isMuted) setIsMuted(false);
    if (audioRef.current) {
      audioRef.current.volume = val;
      if (val > 0) audioRef.current.muted = false;
    }
    if (masterGainRef.current) masterGainRef.current.gain.value = val * 0.4;
  };

  const activeTrack = tracks[activeIdx];

  return (
    <>
      <audio
        ref={audioRef}
        loop={loop}
        onEnded={() => {
          if (!loop) setIsPlaying(false);
        }}
      />

      {!open && (
        <button
          type="button"
          onClick={() => {
            if (!isPlaying && waitingUnlock) playTrack(activeIdx);
            onOpenChange(true);
          }}
          className="fixed bottom-5 right-5 z-40 no-print flex items-center gap-3 px-4 py-2.5 rounded-full burgundy-modal-surface text-[#FFF7E8] shadow-2xl hover:scale-[1.03] transition-all"
        >
          {/* Animated 3-bar Equalizer when playing */}
          {isPlaying ? (
            <span className="flex items-end gap-0.5 h-3.5" aria-hidden="true">
              <span className="w-1 bg-[#E9C878] rounded-full animate-bounce h-3" style={{ animationDelay: "0ms" }} />
              <span className="w-1 bg-[#D7A441] rounded-full animate-bounce h-2" style={{ animationDelay: "150ms" }} />
              <span className="w-1 bg-[#E9C878] rounded-full animate-bounce h-3.5" style={{ animationDelay: "300ms" }} />
            </span>
          ) : (
            <Music className="w-4 h-4 text-[#E9C878]" />
          )}
          <span className="text-xs sm:text-sm font-semibold">
            {isPlaying
              ? t("পুজোর ঢাক বাজছে • সুর পাল্টান", "Dhak Playing • Festival Audio")
              : t("ঢাক ও আগমনী সুর বাজান", "Play Puja Dhak Music")}
          </span>
        </button>
      )}

      {open && (
        <div className="fixed bottom-5 right-5 z-50 no-print w-[335px] sm:w-[370px] rounded-3xl burgundy-modal-surface text-[#FFF7E8] shadow-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Music className="w-4 h-4 text-[#E9C878]" />
              <h4 className="font-editorial font-bold text-sm text-[#E9C878]">
                {t("সারাক্ষণ ঢাকের বাদ্য ও পুজোর আবহ", "Continuous Puja Dhak & Music")}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Close audio player"
              className="p-1 rounded-full hover:bg-white/10 text-[#E9C878]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1 mb-3">
            {tracks.map((tr, i) => {
              const selected = i === activeIdx;
              return (
                <button
                  key={tr.slug}
                  type="button"
                  onClick={() => playTrack(i)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-2xl text-xs transition-all border ${
                    selected
                      ? "bg-[#781525] border-[#D7A441] text-[#FFF7E8] shadow-md"
                      : "bg-white/5 border-white/10 text-[#FFF1D9]/85 hover:bg-white/10"
                  }`}
                >
                  <div className="font-semibold flex items-center justify-between">
                    <span>{t(tr.title_bn, tr.title_en)}</span>
                    {selected && isPlaying && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#D7A441]/25 text-[#E9C878]">
                        {t("চলছে", "Playing")}
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-[#E9C878]/70 mt-0.5">
                    {tr.attribution} • {tr.license}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#D7A441]/30">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="px-4 py-2 rounded-full bg-[#C8102E] hover:bg-[#e11435] text-white text-xs font-bold flex items-center gap-1.5 shadow-md transition-colors"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? t("থামান", "Pause") : t("চালু করুন", "Play")}</span>
            </button>

            <div className="flex items-center gap-2 flex-1">
              <button type="button" onClick={toggleMute} aria-label="Mute/Unmute" className="text-[#E9C878]">
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={(e) => handleVolume(parseFloat(e.target.value))}
                aria-label="Volume"
                className="w-full accent-[#D7A441]"
              />
            </div>

            <button
              type="button"
              onClick={() => setLoop((v) => !v)}
              title={t("লুপ", "Loop")}
              className={`p-1.5 rounded-full border ${
                loop ? "border-[#D7A441] text-[#E9C878] bg-[#781525]" : "border-white/20 text-white/50"
              }`}
            >
              <Repeat className="w-3.5 h-3.5" />
            </button>
          </div>
          {activeTrack && (
            <p className="text-[10px] text-[#FFF1D9]/65 mt-2 truncate">
              {t("সূত্র:", "Source:")} {activeTrack.attribution}
            </p>
          )}
        </div>
      )}
    </>
  );
}
