import os
import numpy as np
import soundfile as sf
from scipy.signal import butter, lfilter

ROOT = r"C:\laragon\www\Aritmatika-LaukHitam"
AUDIO_DIR = os.path.join(ROOT, "assets", "audio")
os.makedirs(AUDIO_DIR, exist_ok=True)

SR = 44100


def midi_to_hz(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def butter_lp(sig, cutoff_hz, order=2):
    nyq = 0.5 * SR
    wn = min(0.95, max(0.002, cutoff_hz / nyq))
    b, a = butter(order, wn, btype="low")
    return lfilter(b, a, sig)


def butter_bp(sig, lo_hz, hi_hz, order=2):
    nyq = 0.5 * SR
    lo = min(0.92, max(0.001, lo_hz / nyq))
    hi = min(0.96, max(lo + 0.01, hi_hz / nyq))
    b, a = butter(order, [lo, hi], btype="band")
    return lfilter(b, a, sig)


def add_stereo_note(buf, start_sec, note_mono, pan=0.0, gain=1.0):
    n = len(note_mono)
    idx0 = int(round(start_sec * SR))
    # Wrap cleanly around buffer length for seamless loop tails
    total = len(buf)
    pan_l = np.cos((pan + 1.0) * 0.25 * np.pi) * gain
    pan_r = np.sin((pan + 1.0) * 0.25 * np.pi) * gain
    idx = (np.arange(n) + idx0) % total
    np.add.at(buf[:, 0], idx, note_mono * pan_l)
    np.add.at(buf[:, 1], idx, note_mono * pan_r)


def add_mono_note(buf, start_sec, note_mono, gain=1.0):
    n = len(note_mono)
    idx0 = int(round(start_sec * SR))
    end = min(len(buf), idx0 + n)
    if end > idx0:
        buf[idx0:end] += note_mono[: end - idx0] * gain


def synth_harp(midi, dur=1.6, amp=0.5, bright=0.65):
    f = midi_to_hz(midi)
    n = max(64, int(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    # Expressive multi-harmonic plucked string with natural body resonance
    y = np.zeros(n, dtype=np.float64)
    for k, w in [(1, 1.0), (2, 0.55 * bright), (3, 0.28 * bright), (4, 0.14 * bright), (5, 0.06 * bright)]:
        if f * k < 12000:
            decay = (1.5 + 0.85 * k) / max(0.35, dur)
            y += w * np.sin(2.0 * np.pi * f * k * t) * np.exp(-decay * t)
    # Soft pluck finger transient
    pluck_env = np.minimum(1.0, t / 0.004)
    y *= pluck_env * np.exp(-1.15 * t)
    # Smooth tail fade-out last 15ms
    tail = min(n, int(0.015 * SR))
    y[-tail:] *= np.linspace(1.0, 0.0, tail)
    return (y * amp / max(1.0, np.max(np.abs(y))) * amp).astype(np.float64)


def synth_lute(midi, dur=0.75, amp=0.45):
    f = midi_to_hz(midi)
    n = max(64, int(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    y = (
        1.0 * np.sin(2.0 * np.pi * f * t) * np.exp(-2.8 * t)
        + 0.62 * np.sin(2.0 * np.pi * 2.0 * f * t) * np.exp(-4.6 * t)
        + 0.34 * np.sin(2.0 * np.pi * 3.0 * f * t) * np.exp(-6.8 * t)
        + 0.16 * np.sin(2.0 * np.pi * 4.0 * f * t) * np.exp(-9.0 * t)
    )
    y *= np.minimum(1.0, t / 0.003)
    tail = min(n, int(0.012 * SR))
    y[-tail:] *= np.linspace(1.0, 0.0, tail)
    return (y * (amp / max(0.1, np.max(np.abs(y))))).astype(np.float64)


def synth_flute(midi, dur=0.9, amp=0.35, vib_rate=5.1):
    f = midi_to_hz(midi)
    n = max(64, int(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    vib_depth = 0.0055 * np.minimum(1.0, np.maximum(0.0, (t - 0.12) / 0.20))
    phase = 2.0 * np.pi * np.cumsum(f * (1.0 + vib_depth * np.sin(2.0 * np.pi * vib_rate * t))) / SR
    tone = 1.0 * np.sin(phase) + 0.24 * np.sin(2.0 * phase) + 0.06 * np.sin(3.0 * phase)
    rng = np.random.default_rng(int(midi * 97 + dur * 100))
    breath = butter_bp(rng.standard_normal(n), max(250, f * 0.7), min(5000, f * 2.5))
    y = tone + 0.10 * breath
    att = min(n // 3, int(0.045 * SR))
    rel = min(n // 2, int(0.08 * SR))
    env = np.ones(n, dtype=np.float64)
    if att > 0:
        env[:att] = np.linspace(0.0, 1.0, att) ** 1.3
    if rel > 0:
        env[-rel:] = np.linspace(1.0, 0.0, rel) ** 1.5
    y *= env
    pk = max(1e-6, np.max(np.abs(y)))
    return (y * (amp / pk)).astype(np.float64)


def synth_strings(midi, dur=2.2, amp=0.22):
    f = midi_to_hz(midi)
    n = max(64, int(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    y = np.zeros(n, dtype=np.float64)
    for det in (-0.003, 0.0, 0.0032):
        fk = f * (1.0 + det)
        for k in range(1, 7):
            if fk * k < 8000:
                y += (1.0 / (k ** 1.25)) * np.sin(2.0 * np.pi * fk * k * t)
    y = butter_lp(y, 2400)
    att = min(n // 2, int(0.22 * SR))
    rel = min(n // 2, int(0.28 * SR))
    env = np.ones(n, dtype=np.float64)
    if att > 0:
        env[:att] = np.sin(np.linspace(0.0, np.pi * 0.5, att))
    if rel > 0:
        env[-rel:] = np.cos(np.linspace(0.0, np.pi * 0.5, rel))
    y *= env
    pk = max(1e-6, np.max(np.abs(y)))
    return (y * (amp / pk)).astype(np.float64)


def synth_marimba(midi, dur=0.45, amp=0.40):
    f = midi_to_hz(midi)
    n = max(64, int(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    y = (
        1.0 * np.sin(2.0 * np.pi * f * t) * np.exp(-7.5 * t)
        + 0.30 * np.sin(2.0 * np.pi * 3.98 * f * t) * np.exp(-24.0 * t)
    )
    y *= np.minimum(1.0, t / 0.0025)
    tail = min(n, int(0.015 * SR))
    y[-tail:] *= np.linspace(1.0, 0.0, tail)
    return (y * (amp / max(1e-6, np.max(np.abs(y))))).astype(np.float64)


def synth_bell(midi, dur=0.85, amp=0.32):
    f = midi_to_hz(midi)
    n = max(64, int(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    y = (
        1.0 * np.sin(2.0 * np.pi * f * t) * np.exp(-3.4 * t)
        + 0.45 * np.sin(2.0 * np.pi * 2.0 * f * t) * np.exp(-5.0 * t)
        + 0.22 * np.sin(2.0 * np.pi * 3.0 * f * t) * np.exp(-7.5 * t)
        + 0.12 * np.sin(2.0 * np.pi * 4.02 * f * t) * np.exp(-11.0 * t)
    )
    y *= np.minimum(1.0, t / 0.002)
    tail = min(n, int(0.015 * SR))
    y[-tail:] *= np.linspace(1.0, 0.0, tail)
    return (y * (amp / max(1e-6, np.max(np.abs(y))))).astype(np.float64)


def synth_brass(midi, dur=0.55, amp=0.38):
    f = midi_to_hz(midi)
    n = max(64, int(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    raw = np.zeros(n, dtype=np.float64)
    for k in range(1, 9):
        if f * k < 7000:
            raw += (1.0 / (k ** 0.92)) * np.sin(2.0 * np.pi * f * k * t)
    y = butter_lp(raw, min(3600, f * 5.2))
    att = min(n // 3, int(0.055 * SR))
    rel = min(n // 2, int(0.065 * SR))
    env = np.ones(n, dtype=np.float64)
    if att > 0:
        env[:att] = np.linspace(0.0, 1.0, att) ** 0.85
    if rel > 0:
        env[-rel:] = np.linspace(1.0, 0.0, rel)
    y *= env
    return (y * (amp / max(1e-6, np.max(np.abs(y))))).astype(np.float64)


def synth_pizz(midi, dur=0.35, amp=0.45):
    f = midi_to_hz(midi)
    n = max(64, int(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    y = 1.0 * np.sin(2.0 * np.pi * f * t) + 0.42 * np.sin(2.0 * np.pi * 2.0 * f * t)
    y = butter_lp(y, max(450, f * 3.0))
    y *= np.minimum(1.0, t / 0.004) * np.exp(-7.5 * t)
    tail = min(n, int(0.010 * SR))
    y[-tail:] *= np.linspace(1.0, 0.0, tail)
    return (y * (amp / max(1e-6, np.max(np.abs(y))))).astype(np.float64)


def synth_timpani(midi=38, dur=0.55, amp=0.48):
    f0 = midi_to_hz(midi)
    n = max(64, int(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    inst_f = f0 * (1.0 + 0.48 * np.exp(-38.0 * t))
    phase = 2.0 * np.pi * np.cumsum(inst_f) / SR
    y = (np.sin(phase) + 0.35 * np.sin(1.51 * phase)) * np.exp(-4.6 * t)
    y *= np.minimum(1.0, t / 0.004)
    tail = min(n, int(0.015 * SR))
    y[-tail:] *= np.linspace(1.0, 0.0, tail)
    return (y * (amp / max(1e-6, np.max(np.abs(y))))).astype(np.float64)


def synth_shaker(seed=1, amp=0.14):
    n = int(0.065 * SR)
    t = np.arange(n, dtype=np.float64) / SR
    rng = np.random.default_rng(seed)
    noise = butter_bp(rng.standard_normal(n), 3800, 9500)
    y = noise * np.minimum(1.0, t / 0.004) * np.exp(-55.0 * t)
    return (y * (amp / max(1e-6, np.max(np.abs(y))))).astype(np.float64)


def apply_loop_reverb(stereo, wet=0.22):
    # Circular stereo early reflections + smooth tail so loop boundary remains 100% seamless
    out = stereo.copy()
    taps = [(0.023, 0.38, -0.4), (0.037, 0.30, 0.45), (0.061, 0.22, -0.25), (0.089, 0.16, 0.30), (0.131, 0.10, 0.0)]
    for d_s, g, p in taps:
        shift = int(round(d_s * SR))
        rolled_l = np.roll(stereo[:, 0], shift)
        rolled_r = np.roll(stereo[:, 1], shift)
        # Swap slightly across channels for stereo space
        out[:, 0] += wet * g * (0.7 * rolled_l + 0.3 * rolled_r) * (1.0 - max(0.0, p) * 0.3)
        out[:, 1] += wet * g * (0.7 * rolled_r + 0.3 * rolled_l) * (1.0 + min(0.0, p) * 0.3)
    # Soft limiting & normalization to -1.5 dBFS headroom
    pk = max(1e-6, np.max(np.abs(out)))
    if pk > 0.86:
        out = np.tanh(out * (0.85 / pk)) * 0.88
    else:
        out *= 0.84 / pk
    return out.astype(np.float32)


def write_mp3_within_budget(samples, out_path, max_kb, levels=(0.45, 0.55, 0.65, 0.75, 0.85, 0.92)):
    for lvl in levels:
        sf.write(out_path, samples, SR, format="MP3", subtype="MPEG_LAYER_III", compression_level=lvl)
        sz_kb = os.path.getsize(out_path) / 1024.0
        if sz_kb <= max_kb:
            return sz_kb, lvl
    return os.path.getsize(out_path) / 1024.0, levels[-1]


# =============================================================================
# 1. BGM MENU: "Kingdom of Numeria Theme" (3/4 Waltz, 88 BPM, 32 bars = 65.45s)
# =============================================================================
def build_bgm_menu():
    beat = 60.0 / 88.0
    bar = 3.0 * beat
    n_bars = 32
    dur = n_bars * bar
    buf = np.zeros((int(round(dur * SR)), 2), dtype=np.float64)

    # C Lydian / G Major magical progression (root, chord tones)
    prog = [
        (48, [60, 64, 67, 71, 74]),  # Cmaj9
        (50, [62, 66, 69, 72, 76]),  # D/C shimmer -> D9
        (52, [59, 64, 67, 71, 74]),  # Em7
        (47, [59, 62, 66, 71, 74]),  # Bm7
        (45, [57, 60, 64, 67, 72]),  # Am7
        (43, [55, 59, 62, 66, 69]),  # Gmaj7
        (41, [53, 57, 60, 64, 69]),  # Fmaj7#11
        (43, [55, 59, 62, 67, 71]),  # G6 -> home
    ]

    mel_a = [
        [(0, 76, 2.0), (2, 74, 1.0)],
        [(0, 72, 1.5), (1.5, 74, 0.5), (2, 76, 1.0)],
        [(0, 79, 2.5), (2.5, 78, 0.5)],
        [(0, 74, 3.0)],
        [(0, 72, 1.5), (1.5, 74, 0.5), (2, 76, 1.0)],
        [(0, 71, 2.0), (2, 74, 1.0)],
        [(0, 69, 2.0), (2, 72, 1.0)],
        [(0, 71, 2.5)],
    ]
    mel_b = [
        [(0, 79, 1.5), (1.5, 81, 0.5), (2, 83, 1.0)],
        [(0, 81, 2.0), (2, 78, 1.0)],
        [(0, 79, 2.0), (2, 76, 1.0)],
        [(0, 78, 2.5), (2.5, 76, 0.5)],
        [(0, 76, 1.5), (1.5, 79, 0.5), (2, 81, 1.0)],
        [(0, 79, 2.0), (2, 74, 1.0)],
        [(0, 76, 2.0), (2, 79, 1.0)],
        [(0, 74, 2.8)],
    ]

    for b in range(n_bars):
        t0 = b * bar
        root, notes = prog[b % 8]
        # Warm string pad every 2 bars
        if b % 2 == 0:
            add_stereo_note(buf, t0, synth_strings(root + 12, bar * 2.0, 0.16), pan=-0.25)
            add_stereo_note(buf, t0, synth_strings(notes[1], bar * 2.0, 0.14), pan=0.25)
        # Rolling 6-eighth harp arpeggio
        arp_seq = [root + 12, notes[0], notes[1], notes[2], notes[3], notes[1]]
        for step, m in enumerate(arp_seq):
            add_stereo_note(buf, t0 + step * 0.5 * beat, synth_harp(m, 1.4, 0.28), pan=-0.3 + 0.12 * step)
        # Celesta sparkle on high beat 3 in alternate bars
        if b % 2 == 1:
            add_stereo_note(buf, t0 + 2.0 * beat, synth_bell(notes[-1] + 12, 1.1, 0.13), pan=0.38)
        # Melody (bars 4-31 so first 4 bars breathe warmly)
        if b >= 4:
            phrases = mel_b if (16 <= b < 24) else mel_a
            for bt, mn, dl in phrases[b % 8]:
                add_stereo_note(buf, t0 + bt * beat, synth_flute(mn, dl * beat * 1.05, 0.28), pan=0.06)
                if b >= 16:
                    add_stereo_note(buf, t0 + bt * beat, synth_harp(mn - 12, 1.1, 0.16), pan=-0.15)

    final = apply_loop_reverb(buf, wet=0.26)
    kb, lvl = write_mp3_within_budget(final, os.path.join(AUDIO_DIR, "audio_bgm_menu.mp3"), 1150)
    print(f"audio_bgm_menu.mp3 | {dur:.2f}s | {kb:.1f}KB (lvl={lvl})")


# =============================================================================
# 2. BGM ADVENTURE: "Roads of Discovery" (4/4 Upbeat, 112 BPM, 36 bars = 77.14s)
# =============================================================================
def build_bgm_adventure():
    beat = 60.0 / 112.0
    bar = 4.0 * beat
    n_bars = 36
    dur = n_bars * bar
    buf = np.zeros((int(round(dur * SR)), 2), dtype=np.float64)

    # D Major bright pastoral chords
    prog = [
        (50, [62, 66, 69, 74]),  # D
        (45, [64, 69, 73, 76]),  # A
        (47, [62, 66, 71, 74]),  # Bm
        (43, [62, 67, 71, 74]),  # G
        (50, [62, 66, 69, 74]),  # D
        (43, [62, 67, 71, 74]),  # G
        (45, [64, 69, 73, 76]),  # A
        (50, [62, 66, 69, 74]),  # D
    ]

    mel_a = [
        [(0, 74, 0.9), (1, 78, 0.9), (2, 81, 0.9), (3, 78, 0.8)],
        [(0, 76, 1.4), (1.5, 74, 0.5), (2, 73, 1.5)],
        [(0, 71, 0.9), (1, 74, 0.9), (2, 78, 1.4), (3.5, 76, 0.5)],
        [(0, 74, 1.5), (2, 71, 1.5)],
        [(0, 74, 0.9), (1, 78, 0.9), (2, 81, 0.9), (3, 83, 0.9)],
        [(0, 81, 1.4), (1.5, 79, 0.5), (2, 78, 1.4)],
        [(0, 76, 0.9), (1, 74, 0.9), (2, 76, 1.4), (3.5, 73, 0.5)],
        [(0, 74, 2.8)],
    ]

    for b in range(n_bars):
        t0 = b * bar
        root, ch = prog[(b % 8) if b >= 4 else 0]
        # Bouncy pizzicato bass on beats 1 & 3
        add_stereo_note(buf, t0, synth_pizz(root - 12, 0.42, 0.36), pan=0.0)
        add_stereo_note(buf, t0 + 2.0 * beat, synth_pizz(root - 5, 0.38, 0.30), pan=0.0)
        # Light brush shaker on offbeats (and eighths in B section)
        for st in (0.5, 1.5, 2.5, 3.5):
            add_stereo_note(buf, t0 + st * beat, synth_shaker(int(b * 10 + st * 2), 0.11), pan=0.25 if st in (0.5, 2.5) else -0.25)
        # Marimba bouncy rhythm
        mar_pat = [ch[0], ch[1], ch[2], ch[1], ch[0], ch[2], ch[1], ch[3]]
        for idx, mn in enumerate(mar_pat):
            add_stereo_note(buf, t0 + idx * 0.5 * beat, synth_marimba(mn, 0.42, 0.24), pan=-0.35 + (idx % 4) * 0.18)
        # Plucked Lute chord accents
        add_stereo_note(buf, t0 + 1.0 * beat, synth_lute(ch[1], 0.6, 0.20), pan=-0.32)
        add_stereo_note(buf, t0 + 3.0 * beat, synth_lute(ch[2], 0.6, 0.20), pan=0.32)

        # Melody from bar 4 onward
        if b >= 4:
            phrases = mel_a[(b - 4) % 8]
            use_flute = (12 <= b < 20) or (b >= 28)
            for bt, mn, dl in phrases:
                add_stereo_note(buf, t0 + bt * beat, synth_lute(mn, dl * beat * 1.15, 0.28), pan=-0.10)
                if use_flute:
                    add_stereo_note(buf, t0 + bt * beat, synth_flute(mn, dl * beat, 0.20), pan=0.14)

    final = apply_loop_reverb(buf, wet=0.20)
    kb, lvl = write_mp3_within_budget(final, os.path.join(AUDIO_DIR, "audio_bgm_adventure.mp3"), 1150)
    print(f"audio_bgm_adventure.mp3 | {dur:.2f}s | {kb:.1f}KB (lvl={lvl})")


# =============================================================================
# 3. BGM BOSS: "Clash of the Seals" (4/4 Heroic, 128 BPM, 32 bars = 60.00s)
# =============================================================================
def build_bgm_boss():
    beat = 60.0 / 128.0
    bar = 4.0 * beat
    n_bars = 32
    dur = n_bars * bar
    buf = np.zeros((int(round(dur * SR)), 2), dtype=np.float64)

    # D Dorian / Heroic Minor progression
    prog = [50, 50, 48, 46, 48, 50, 53, 52]  # D, D, C, Bb, C, D, F, E
    mel_hero = [
        [(0, 62, 0.7), (0.75, 62, 0.4), (1.5, 69, 1.1), (3, 67, 0.8)],
        [(0, 65, 1.2), (1.5, 67, 0.5), (2, 69, 1.5)],
        [(0, 72, 1.2), (1.5, 70, 0.5), (2, 69, 1.2), (3.25, 67, 0.6)],
        [(0, 69, 2.2), (2.5, 67, 0.6), (3.25, 65, 0.6)],
        [(0, 67, 1.2), (1.5, 69, 0.5), (2, 72, 1.5)],
        [(0, 74, 1.5), (2, 72, 1.0), (3, 69, 0.8)],
        [(0, 65, 1.0), (1, 67, 1.0), (2, 69, 1.5)],
        [(0, 69, 2.5), (3, 64, 0.7)],
    ]

    for b in range(n_bars):
        t0 = b * bar
        root = prog[b % 8]
        # Energetic timpani pulse
        add_stereo_note(buf, t0, synth_timpani(root - 12, 0.5, 0.40), pan=-0.12)
        add_stereo_note(buf, t0 + 1.5 * beat, synth_timpani(root - 12, 0.35, 0.26), pan=0.12)
        add_stereo_note(buf, t0 + 2.0 * beat, synth_timpani(root - 5, 0.45, 0.34), pan=-0.12)
        # Crisp offbeat rhythmic shakers
        for st in range(8):
            add_stereo_note(buf, t0 + st * 0.5 * beat, synth_shaker(100 + b * 8 + st, 0.13 if st % 2 == 1 else 0.08), pan=0.3 if st % 2 else -0.3)
        # Staccato string chugs
        for st in range(8):
            note = root + 12 + (7 if st % 2 else 0)
            add_stereo_note(buf, t0 + st * 0.5 * beat, synth_pizz(note, 0.25, 0.20), pan=-0.28)
        # Heroic string pad + Brass fifths
        if b % 2 == 0:
            add_stereo_note(buf, t0, synth_strings(root + 12, bar * 1.9, 0.16), pan=0.25)
        for bt, mn, dl in mel_hero[b % 8]:
            add_stereo_note(buf, t0 + bt * beat, synth_brass(mn, dl * beat, 0.30), pan=0.05)
            if b >= 16:
                add_stereo_note(buf, t0 + bt * beat, synth_bell(mn + 12, 0.45, 0.14), pan=0.35)

    final = apply_loop_reverb(buf, wet=0.20)
    kb, lvl = write_mp3_within_budget(final, os.path.join(AUDIO_DIR, "audio_bgm_boss.mp3"), 1150)
    print(f"audio_bgm_boss.mp3 | {dur:.2f}s | {kb:.1f}KB (lvl={lvl})")


# =============================================================================
# 4. CORE SFX SET (Trimmed < 10ms onset, normalized, mono for short UI/gameplay)
# =============================================================================
def finalize_sfx(arr):
    pk = max(1e-6, np.max(np.abs(arr)))
    out = arr * (0.86 / pk)
    # 8ms smooth tail fade-out to prevent end click
    tail = min(len(out), int(0.008 * SR))
    out[-tail:] *= np.linspace(1.0, 0.0, tail)
    return out.astype(np.float32)


def build_sfx_all():
    # 1) audio_sfx_click.mp3 (< 0.3s, < 30 KB, mono)
    click_dur = 0.14
    t = np.arange(int(click_dur * SR), dtype=np.float64) / SR
    wood = np.sin(2.0 * np.pi * (680 + 340 * np.exp(-90 * t)) * t) * np.exp(-42 * t)
    crystal = 0.55 * np.sin(2.0 * np.pi * 1850 * t) * np.exp(-32 * t)
    click = finalize_sfx((wood + crystal) * np.minimum(1.0, t / 0.0015))
    kb, _ = write_mp3_within_budget(click, os.path.join(AUDIO_DIR, "audio_sfx_click.mp3"), 28)
    print(f"audio_sfx_click.mp3 | {click_dur:.2f}s | {kb:.1f}KB")

    # 2) audio_sfx_correct.mp3 (< 0.6s, < 50 KB, mono)
    corr_dur = 0.50
    buf = np.zeros(int(corr_dur * SR), dtype=np.float64)
    for i, m in enumerate([72, 76, 79, 84]):  # C5 E5 G5 C6
        add_mono_note(buf, i * 0.065, synth_harp(m, 0.32, 0.45) + synth_bell(m, 0.32, 0.30))
    kb, _ = write_mp3_within_budget(finalize_sfx(buf), os.path.join(AUDIO_DIR, "audio_sfx_correct.mp3"), 48)
    print(f"audio_sfx_correct.mp3 | {corr_dur:.2f}s | {kb:.1f}KB")

    # 3) audio_sfx_wrong.mp3 (< 0.5s, < 50 KB, mono)
    wr_dur = 0.42
    buf = np.zeros(int(wr_dur * SR), dtype=np.float64)
    add_mono_note(buf, 0.0, butter_lp(synth_brass(52, 0.22, 0.45), 950))
    add_mono_note(buf, 0.12, butter_lp(synth_brass(48, 0.28, 0.40), 750))
    kb, _ = write_mp3_within_budget(finalize_sfx(buf), os.path.join(AUDIO_DIR, "audio_sfx_wrong.mp3"), 48)
    print(f"audio_sfx_wrong.mp3 | {wr_dur:.2f}s | {kb:.1f}KB")

    # 4) audio_sfx_star.mp3 (< 0.6s, < 50 KB, mono)
    st_dur = 0.52
    buf = np.zeros(int(st_dur * SR), dtype=np.float64)
    add_mono_note(buf, 0.0, synth_bell(79, 0.36, 0.45))   # G5
    add_mono_note(buf, 0.075, synth_bell(86, 0.42, 0.50))  # D6
    kb, _ = write_mp3_within_budget(finalize_sfx(buf), os.path.join(AUDIO_DIR, "audio_sfx_star.mp3"), 48)
    print(f"audio_sfx_star.mp3 | {st_dur:.2f}s | {kb:.1f}KB")

    # 5) audio_sfx_win.mp3 (~2.5s, < 150 KB, stereo)
    win_dur = 2.45
    buf = np.zeros((int(win_dur * SR), 2), dtype=np.float64)
    fanfare = [(0.0, 67, 0.20), (0.16, 72, 0.20), (0.32, 76, 0.20), (0.48, 79, 0.34), (0.78, 76, 0.22), (0.96, 84, 1.35)]
    for t_s, m, d_s in fanfare:
        add_stereo_note(buf, t_s, synth_brass(m, d_s, 0.36), pan=0.08)
        add_stereo_note(buf, t_s, synth_bell(m + 12, d_s + 0.15, 0.26), pan=-0.18)
    add_stereo_note(buf, 0.0, synth_timpani(36, 0.45, 0.42), pan=0.0)
    add_stereo_note(buf, 0.96, synth_timpani(36, 0.75, 0.50), pan=0.0)
    add_stereo_note(buf, 0.96, synth_strings(60, 1.35, 0.24), pan=-0.3)
    add_stereo_note(buf, 0.96, synth_strings(64, 1.35, 0.22), pan=0.3)
    add_stereo_note(buf, 0.96, synth_harp(72, 1.25, 0.28), pan=-0.2)
    add_stereo_note(buf, 1.06, synth_harp(76, 1.15, 0.26), pan=0.2)
    add_stereo_note(buf, 1.16, synth_harp(79, 1.10, 0.26), pan=0.0)
    kb, _ = write_mp3_within_budget(apply_loop_reverb(buf, wet=0.24), os.path.join(AUDIO_DIR, "audio_sfx_win.mp3"), 145)
    print(f"audio_sfx_win.mp3 | {win_dur:.2f}s | {kb:.1f}KB")

    # 6) audio_sfx_lose.mp3 (~1.8s, < 120 KB, stereo)
    ls_dur = 1.75
    buf = np.zeros((int(ls_dur * SR), 2), dtype=np.float64)
    regroup = [(0.0, 79, 0.35), (0.28, 77, 0.35), (0.56, 76, 0.35), (0.84, 74, 0.35), (1.12, 72, 0.60)]
    for t_s, m, d_s in regroup:
        add_stereo_note(buf, t_s, synth_flute(m, d_s, 0.30), pan=0.10)
    add_stereo_note(buf, 0.0, synth_harp(65, 1.1, 0.25), pan=-0.25)
    add_stereo_note(buf, 1.12, synth_harp(60, 0.60, 0.30), pan=-0.2)
    add_stereo_note(buf, 1.12, synth_harp(64, 0.60, 0.25), pan=0.2)
    add_stereo_note(buf, 1.12, synth_strings(60, 0.60, 0.18), pan=0.0)
    kb, _ = write_mp3_within_budget(apply_loop_reverb(buf, wet=0.22), os.path.join(AUDIO_DIR, "audio_sfx_lose.mp3"), 115)
    print(f"audio_sfx_lose.mp3 | {ls_dur:.2f}s | {kb:.1f}KB")


if __name__ == "__main__":
    build_bgm_menu()
    build_bgm_adventure()
    build_bgm_boss()
    build_sfx_all()
    print("All 9 Batch 4 audio assets synthesized!")

