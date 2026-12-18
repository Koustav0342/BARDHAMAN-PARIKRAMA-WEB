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
  const [volume, setVolume] = useState(0.45);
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

  // Multi-layered Web Audio API Dhak + Kansor synthesis for continuous festival ambience
  const startSynth = useCallback(
    (kind: string, vol: number, muted: boolean) => {
      stopSynth();
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;
      const ctx = new AudioCtx();
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      const master = ctx.createGain();
      master.gain.value = muted ? 0 : vol * 0.35;
      master.connect(ctx.destination);
      masterGainRef.current = master;

      let timer: ReturnType<typeof setInterval> | null = null;

      if (kind === "dhak" || kind === "dhak_dhol") {
        const pattern = [
          { freq: 112, end: 46, gain: 0.95, kansor: true },
          { freq: 155, end: 82, gain: 0.52, kansor: false },
          { freq: 96, end: 48, gain: 0.72, kansor: false },
          { freq: 145, end: 78, gain: 0.45, kansor: true },
          { freq: 118, end: 46, gain: 0.88, kansor: false },
          { freq: 162, end: 85, gain: 0.58, kansor: false },
          { freq: 132, end: 64, gain: 0.65, kansor: true },
          { freq: 92, end: 44, gain: 0.78, kansor: false },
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
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
          osc.connect(g);
          g.connect(master);
          osc.start(now);
          osc.stop(now + 0.22);

          if (b.kansor) {
            const kOsc = ctx.createOscillator();
            const kG = ctx.createGain();
            kOsc.type = "sine";
            kOsc.frequency.setValueAtTime(1480, now);
            kG.gain.setValueAtTime(0.09, now);
            kG.gain.exponentialRampToValueAtTime(0.0005, now + 0.12);
            kOsc.connect(kG);
            kG.connect(master);
            kOsc.start(now);
            kOsc.stop(now + 0.13);
          }
          step++;
        };
        playBeat();
        timer = setInterval(playBeat, 235);
      } else if (kind === "shankha" || kind === "ululation") {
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
      } else {
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        o1.type = "sine";
        o2.type = "triangle";
        o1.frequency.value = 130.81;
        o2.frequency.value = 196.0;
        const g2 = ctx.createGain();
        g2.gain.value = 0.25;
        o1.connect(g2);
        o2.connect(g2);
        g2.connect(master);
        o1.start();
        o2.start();
        timer = setInterval(() => {
          const bell = ctx.createOscillator();
          const bg = ctx.createGain();
          bell.type = "sine";
          bell.frequency.value = 1046.5;
          bg.gain.setValueAtTime(0.2, ctx.currentTime);
          bg.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
          bell.connect(bg);
          bg.connect(master);
          bell.start();
          bell.stop(ctx.currentTime + 1.25);
        }, 3600);
        synthStopRef.current = () => {
          if (timer) clearInterval(timer);
          try {
            o1.stop();
            o2.stop();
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
          // Fallback to continuous Web Audio API Dhak synthesis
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
    apiFetch<AudioItem[]>("/api/v1/audio")
      .then((list) => {
        setTracks(list);
      })
      .catch(() => {});
    return () => {
      stopAll();
    };
  }, [stopAll]);

  // Continuous Dhak ambience: starts immediately on first click/tap anywhere unless paused by user
  useEffect(() => {
    if (tracks.length === 0 || startedOnceRef.current) return;
    if (typeof window !== "undefined" && localStorage.getItem("bdp_dhak_user_paused") === "1") return;

    setWaitingUnlock(true);
    const onFirstGesture = () => {
      if (startedOnceRef.current) return;
      if (localStorage.getItem("bdp_dhak_user_paused") === "1") return;
      startedOnceRef.current = true;
      playTrack(0, tracks);
      window.removeEventListener("pointerdown", onFirstGesture);
      window.removeEventListener("keydown", onFirstGesture);
    };

    window.addEventListener("pointerdown", onFirstGesture, { once: true });
    window.addEventListener("keydown", onFirstGesture, { once: true });

    return () => {
      window.removeEventListener("pointerdown", onFirstGesture);
      window.removeEventListener("keydown", onFirstGesture);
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
    if (audioRef.current) {
      audioRef.current.muted = nextMuted;
    }
    if (masterGainRef.current) {
      masterGainRef.current.gain.value = nextMuted ? 0 : volume * 0.35;
    }
  };

  const handleVolume = (val: number) => {
    setVolume(val);
    if (val > 0 && isMuted) setIsMuted(false);
    if (audioRef.current) {
      audioRef.current.volume = val;
      if (val > 0) audioRef.current.muted = false;
    }
    if (masterGainRef.current) {
      masterGainRef.current.gain.value = val * 0.35;
    }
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
            if (!isPlaying && waitingUnlock) {
              playTrack(activeIdx);
            }
            onOpenChange(true);
          }}
          className="fixed bottom-5 right-5 z-40 no-print flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#420A15] text-[#FFF7E8] border border-[#D7A441] shadow-xl hover:bg-[#781525] transition-all"
        >
          <span className={`w-2.5 h-2.5 rounded-full ${isPlaying ? "bg-[#E9C878] animate-pulse" : "bg-[#D7A441]/70"}`} />
          <Music className="w-4 h-4 text-[#E9C878]" />
          <span className="text-xs sm:text-sm font-semibold">
            {isPlaying
              ? t("ঢাক বাজছে • শুনুন পুজোর সুর", "Dhak Playing • Festival Sound")
              : t("ঢাক বাজান • পুজোর সুর", "Start Dhak Ambience")}
          </span>
        </button>
      )}

      {open && (
        <div className="fixed bottom-5 right-5 z-50 no-print w-[330px] sm:w-[360px] rounded-2xl burgundy-modal-surface text-[#FFF7E8] shadow-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Music className="w-4 h-4 text-[#E9C878]" />
              <h4 className="font-editorial font-bold text-sm text-[#E9C878]">
                {t("সারাক্ষণ ঢাকের বাদ্য ও পুজোর সুর", "Continuous Dhak & Soundscape")}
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

          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 mb-3">
            {tracks.map((tr, i) => {
              const selected = i === activeIdx;
              return (
                <button
                  key={tr.slug}
                  type="button"
                  onClick={() => playTrack(i)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-all border ${
                    selected
                      ? "bg-[#781525] border-[#D7A441] text-[#FFF7E8]"
                      : "bg-white/5 border-white/10 text-[#FFF1D9]/85 hover:bg-white/10"
                  }`}
                >
                  <div className="font-semibold flex items-center justify-between">
                    <span>{t(tr.title_bn, tr.title_en)}</span>
                    {selected && isPlaying && (
                      <span className="text-[10px] text-[#E9C878]">{t("চলছে", "Playing")}</span>
                    )}
                  </div>
                  <div className="text-[10px] text-[#E9C878]/75 mt-0.5">
                    {tr.attribution} • {tr.license}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#D7A441]/30">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="px-3.5 py-2 rounded-full bg-[#C8102E] hover:bg-[#a90d26] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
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
