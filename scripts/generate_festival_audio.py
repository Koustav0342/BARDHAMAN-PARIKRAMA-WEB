"""Generate seamless, warm, browser-universal WAV festival soundscapes (CC0)."""
import math
import random
import struct
import wave
from pathlib import Path

OUT_DIR = Path(__file__).resolve().parents[1] / "frontend" / "public" / "audio"
OUT_DIR.mkdir(parents=True, exist_ok=True)
SR = 22050


def write_wav(path: Path, samples: list[float]) -> None:
    peak = max((abs(s) for s in samples), default=1.0)
    scale = 0.85 / peak if peak > 0 else 1.0
    with wave.open(str(path), "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        frames = bytearray()
        for s in samples:
            val = max(-32767, min(32767, int(s * scale * 32767)))
            frames.extend(struct.pack("<h", val))
        wf.writeframes(bytes(frames))


def add_dhak_hit(buf: list[float], t_sec: float, f0: float, f1: float, dur: float, amp: float, kathi: bool = False) -> None:
    start = int(t_sec * SR)
    n = int(dur * SR)
    phase = 0.0
    rng = random.Random(int(t_sec * 1000))
    for i in range(n):
        idx = (start + i) % len(buf)
        dt = i / SR
        # Membrane pitch drop + warm overtone
        freq = f1 + (f0 - f1) * math.exp(-dt * 26.0)
        phase += 2.0 * math.pi * freq / SR
        env = math.exp(-dt * (7.5 if f0 < 140 else 12.0)) * min(1.0, dt / 0.004)
        body = math.sin(phase) + 0.32 * math.sin(phase * 1.98) + 0.12 * math.sin(phase * 2.95)
        snap = (rng.uniform(-1.0, 1.0) * math.exp(-dt * 85.0) * 0.45) if kathi else 0.0
        buf[idx] += (body * env * amp) + snap * amp


def add_kansor(buf: list[float], t_sec: float, amp: float = 0.16) -> None:
    start = int(t_sec * SR)
    n = int(0.35 * SR)
    for i in range(n):
        idx = (start + i) % len(buf)
        dt = i / SR
        env = math.exp(-dt * 11.0) * min(1.0, dt / 0.002)
        tone = (
            math.sin(2 * math.pi * 1318.5 * dt)
            + 0.6 * math.sin(2 * math.pi * 2093.0 * dt)
            + 0.35 * math.sin(2 * math.pi * 2793.8 * dt)
        )
        buf[idx] += tone * env * amp


def build_dhak_utsav() -> None:
    # 8-bar seamless 12-second Bengali Puja Dhak taal
    dur_sec = 12.0
    buf = [0.0] * int(SR * dur_sec)
    beat = 0.25  # 240 eighth-note ticks/min -> lively Puja taal
    # Classic Bengali Dhak groove (Dha-Dhin-Na-Tin | Dha-Ge-Tin-Na-Ka-Dhin)
    for bar in range(6):
        base = bar * 2.0
        # Bar hits
        add_dhak_hit(buf, base + 0.00, 128, 58, 0.32, 0.95, kathi=True)
        add_kansor(buf, base + 0.00, 0.14)
        add_dhak_hit(buf, base + 0.25, 195, 118, 0.16, 0.50, kathi=True)
        add_dhak_hit(buf, base + 0.50, 118, 56, 0.28, 0.80, kathi=False)
        add_dhak_hit(buf, base + 0.75, 210, 128, 0.15, 0.55, kathi=True)
        add_kansor(buf, base + 0.75, 0.10)
        add_dhak_hit(buf, base + 1.00, 134, 60, 0.30, 0.90, kathi=True)
        add_dhak_hit(buf, base + 1.25, 185, 112, 0.14, 0.45, kathi=True)
        add_dhak_hit(buf, base + 1.375, 225, 135, 0.12, 0.42, kathi=True)
        add_dhak_hit(buf, base + 1.50, 122, 57, 0.28, 0.85, kathi=False)
        add_kansor(buf, base + 1.50, 0.15)
        add_dhak_hit(buf, base + 1.75, 200, 122, 0.16, 0.52, kathi=True)
        if bar % 2 == 1:
            # Tihai flourish
            add_dhak_hit(buf, base + 1.875, 235, 145, 0.12, 0.48, kathi=True)

    write_wav(OUT_DIR / "dhak_utsav.wav", buf)


def build_agomoni_ambience() -> None:
    # 16-second seamless Agomoni melody (Tanpura Sa-Pa + Bansuri notes + soft distant dhak)
    dur_sec = 16.0
    n = int(SR * dur_sec)
    buf = [0.0] * n
    # Warm Tanpura drone (C3=130.81, G3=196.0, C4=261.63)
    for i in range(n):
        t = i / SR
        lfo = 0.85 + 0.15 * math.sin(2 * math.pi * 0.25 * t)
        drone = (
            0.35 * math.sin(2 * math.pi * 130.81 * t)
            + 0.25 * math.sin(2 * math.pi * 196.00 * t)
            + 0.16 * math.sin(2 * math.pi * 261.63 * t)
        ) * lfo
        buf[i] = drone * 0.35

    # Soft Raga Desh / Bhairavi Agomoni Bansuri phrases
    notes = [
        (0.4, 2.2, 261.63), (2.6, 1.8, 293.66), (4.4, 2.4, 349.23), (6.8, 1.4, 392.00),
        (8.4, 2.0, 440.00), (10.4, 1.8, 392.00), (12.2, 1.6, 349.23), (13.8, 2.0, 293.66),
    ]
    for st, d, f in notes:
        s_idx = int(st * SR)
        m = int(d * SR)
        for i in range(m):
            idx = (s_idx + i) % n
            dt = i / SR
            env = math.sin(math.pi * dt / d) ** 1.2
            vib = math.sin(2 * math.pi * 5.2 * dt) * 1.8
            flute = math.sin(2 * math.pi * (f + vib) * dt) + 0.18 * math.sin(2 * math.pi * (f * 2) * dt)
            buf[idx] += flute * env * 0.28

    # Gentle background dhak pulse
    for b in range(16):
        add_dhak_hit(buf, b * 1.0, 118, 56, 0.28, 0.32, kathi=False)
        add_dhak_hit(buf, b * 1.0 + 0.5, 175, 108, 0.15, 0.18, kathi=True)

    write_wav(OUT_DIR / "agomoni_ambience.wav", buf)


def build_shankha_aarti() -> None:
    dur_sec = 10.0
    n = int(SR * dur_sec)
    buf = [0.0] * n
    # Resonant Shankha (conch) blow twice + temple bell
    for start_t in (0.3, 5.1):
        s_idx = int(start_t * SR)
        m = int(3.8 * SR)
        for i in range(m):
            idx = (s_idx + i) % n
            dt = i / SR
            env = math.sin(math.pi * dt / 3.8) ** 0.8
            wobble = 1.0 + 0.012 * math.sin(2 * math.pi * 4.5 * dt)
            f = 311.13 * wobble
            conch = (
                math.sin(2 * math.pi * f * dt)
                + 0.45 * math.sin(2 * math.pi * f * 2 * dt)
                + 0.2 * math.sin(2 * math.pi * f * 3 * dt)
            )
            buf[idx] += conch * env * 0.42
    for bell_t in (0.2, 2.7, 5.0, 7.6):
        add_kansor(buf, bell_t, 0.24)
    write_wav(OUT_DIR / "shankha_aarti.wav", buf)


if __name__ == "__main__":
    build_dhak_utsav()
    build_agomoni_ambience()
    build_shankha_aarti()
    print("Generated festival audio tracks in", OUT_DIR)
