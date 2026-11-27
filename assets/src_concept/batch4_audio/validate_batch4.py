import os
import re
import numpy as np
import soundfile as sf

ROOT = r"C:\laragon\www\Aritmatika-LaukHitam"
AUDIO_DIR = os.path.join(ROOT, "assets", "audio")

SPECS = [
    # (asset_id, filename, min_sec, max_sec, max_kb, expected_channels, check_loop)
    ("audio_bgm_menu", "audio_bgm_menu.mp3", 60.0, 90.0, 1228.8, 2, True),
    ("audio_bgm_adventure", "audio_bgm_adventure.mp3", 75.0, 90.0, 1228.8, 2, True),
    ("audio_bgm_boss", "audio_bgm_boss.mp3", 60.0, 75.0, 1228.8, 2, True),
    ("audio_sfx_click", "audio_sfx_click.mp3", 0.05, 0.30, 30.0, 1, False),
    ("audio_sfx_correct", "audio_sfx_correct.mp3", 0.20, 0.60, 50.0, 1, False),
    ("audio_sfx_wrong", "audio_sfx_wrong.mp3", 0.20, 0.50, 50.0, 1, False),
    ("audio_sfx_star", "audio_sfx_star.mp3", 0.20, 0.60, 50.0, 1, False),
    ("audio_sfx_win", "audio_sfx_win.mp3", 2.00, 2.80, 150.0, 2, False),
    ("audio_sfx_lose", "audio_sfx_lose.mp3", 1.40, 2.10, 120.0, 2, False),
]

LEGACY_FILES = ["bgm.mp3", "button.mp3", "correct.mp3", "lose.mp3", "win.mp3", "wrong.mp3"]


def main():
    failures = 0
    total_kb = 0.0
    for aid, fname, min_s, max_s, max_kb, exp_ch, is_loop in SPECS:
        p = os.path.join(AUDIO_DIR, fname)
        if not os.path.exists(p):
            print(f"[FAIL] {aid}: missing {fname}")
            failures += 1
            continue
        kb = os.path.getsize(p) / 1024.0
        total_kb += kb
        data, sr = sf.read(p, always_2d=True)
        dur = len(data) / float(sr)
        ch = data.shape[1]
        peak = float(np.max(np.abs(data)))

        # Measure lead-in latency before signal reaches 5% peak (SFX only)
        lead_ms = 0.0
        if not is_loop:
            mono = np.max(np.abs(data), axis=1)
            nz = np.where(mono >= peak * 0.05)[0]
            lead_ms = (nz[0] / float(sr) * 1000.0) if len(nz) else 999.0

        # Check seamless loop boundary jump amplitude for BGM
        seam_jump = 0.0
        if is_loop:
            seam_jump = float(np.max(np.abs(data[-1] - data[0])))

        ok = (
            (min_s <= dur <= max_s)
            and (kb <= max_kb)
            and (ch == exp_ch)
            and (0.2 <= peak <= 0.99)
            and (is_loop or lead_ms <= 25.0)
            and (not is_loop or seam_jump <= 0.15)
        )
        if not ok:
            failures += 1
        print(
            f"[{'PASS' if ok else 'FAIL'}] {aid}: {dur:.2f}s | {ch}ch | {sr}Hz | {kb:.1f}/{max_kb:.0f}KB | peak={peak:.2f} | "
            + (f"seam_jump={seam_jump:.3f}" if is_loop else f"lead_in={lead_ms:.1f}ms")
        )

    total_mb = total_kb / 1024.0
    print(f"Total Batch 4 audio footprint: {total_mb:.2f} MB / < 4.50 MB budget")
    if total_mb >= 4.5:
        failures += 1

    # Confirm legacy audio assets remain intact
    for lf in LEGACY_FILES:
        if not os.path.exists(os.path.join(AUDIO_DIR, lf)):
            print(f"[FAIL] Missing legacy audio: {lf}")
            failures += 1

    # Confirm ASSET_INVENTORY docs status
    with open(os.path.join(ROOT, "docs", "ASSET_INVENTORY.md"), encoding="utf-8") as fh:
        inv = fh.read()
    ready = [s[0] for s in SPECS if re.search(rf"\|\s*`{s[0]}`[^\n]*Production Ready", inv)]
    print(f"Docs ASSET_INVENTORY Production Ready: {len(ready)}/{len(SPECS)}")

    if failures:
        raise SystemExit(1)


if __name__ == "__main__":
    main()

