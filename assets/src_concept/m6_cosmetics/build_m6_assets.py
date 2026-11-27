import os
import subprocess
import numpy as np
import soundfile as sf
from PIL import Image, ImageDraw

ROOT = r"C:\laragon\www\Aritmatika-LaukHitam"
OUT_CHARS = os.path.join(ROOT, "assets", "img", "chars")
OUT_UI = os.path.join(ROOT, "assets", "img", "ui")
OUT_AUDIO = os.path.join(ROOT, "assets", "audio")
SCRATCH = r"C:\Users\sakti\.gemini\antigravity\brain\6d8653c8-d627-450e-a46c-85fb0d6ae5f8\scratch"
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
UDD = os.path.join(SCRATCH, "edge_profile_m6")


def render_svg_sheet(svg_text, out_png, w, h):
    html_p = os.path.join(SCRATCH, "m6_art.html")
    raw_p = os.path.join(SCRATCH, "m6_art_raw.png")
    with open(html_p, "w", encoding="utf-8") as f:
        f.write(
            f"<!DOCTYPE html><html><head><style>html,body{{margin:0;padding:0;background:transparent;overflow:hidden;}}svg{{position:fixed;left:0;top:0;width:{w}px;height:{h}px;display:block;}}</style></head><body>{svg_text}</body></html>"
        )
    args = [
        EDGE, "--headless=new", "--disable-gpu", "--no-sandbox",
        "--default-background-color=00000000", "--force-device-scale-factor=1",
        f"--user-data-dir={UDD}",
        f"--window-size={max(w + 100, 800)},{max(h + 100, 800)}",
        f"--screenshot={raw_p}", "file:///" + html_p.replace("\\", "/"),
    ]
    res = subprocess.run(args, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(res.stderr)
    with Image.open(raw_p) as im:
        im.crop((0, 0, w, h)).convert("RGBA").save(out_png, optimize=True)


def build_skin_variants():
    """
    Derive Coral, Ember, and Archmage Adventurer spritesheets directly from
    approved char_skin_apprentice.png (1024x512, 4x2 of 256x256) so proportions,
    contours, feet anchoring (y=228), and all 8 animation frames match seamlessly.
    """
    base = Image.open(os.path.join(OUT_CHARS, "char_skin_apprentice.png")).convert("RGBA")
    arr_base = np.array(base, dtype=np.float32)

    # Identify indigo cloak/tunic pixels via hue/ratio (B noticeably > R, non-dark outline, non-skin)
    r, g, b, a = arr_base[:, :, 0], arr_base[:, :, 1], arr_base[:, :, 2], arr_base[:, :, 3]
    is_cloak = (a > 120) & (b > r + 14) & (b > 58) & ~((r > 180) & (g > 150))

    themes = [
        # (filename, cloak_mul_rgb, ornament_type)
        ("char_skin_coral.png", (0.35, 1.38, 1.28), "coral"),
        ("char_skin_ember.png", (1.95, 0.72, 0.42), "ember"),
        ("char_skin_archmage.png", (0.88, 0.72, 1.48), "archmage"),
    ]

    for fname, mul_rgb, orb_type in themes:
        out_arr = arr_base.copy()
        for ch, m in enumerate(mul_rgb):
            ch_data = out_arr[:, :, ch]
            ch_data[is_cloak] = np.clip(ch_data[is_cloak] * m, 0, 255)
            out_arr[:, :, ch] = ch_data

        im = Image.fromarray(out_arr.astype(np.uint8), "RGBA")
        # Add subtle theme emblem / aura accent per frame cell without touching cell edges
        d = ImageDraw.Draw(im)
        for f in range(8):
            ox = (f % 4) * 256
            oy = (f // 4) * 256
            if orb_type == "coral":
                # Pearl clasp accent & sea-prism spark near staff
                d.ellipse([ox + 118, oy + 142, ox + 128, oy + 152], fill=(248, 250, 252, 255), outline=(30, 27, 46, 255), width=2)
            elif orb_type == "ember":
                # Glowing lantern ember diamond on collar
                d.polygon([(ox + 123, oy + 138), (ox + 130, oy + 145), (ox + 123, oy + 152), (ox + 116, oy + 145)],
                          fill=(253, 224, 71, 255), outline=(30, 27, 46, 255))
            elif orb_type == "archmage":
                # Orbiting golden numeral halo ring behind head
                d.arc([ox + 92, oy + 46, ox + 162, oy + 96], start=165, end=375, fill=(255, 216, 107, 220), width=3)
                d.ellipse([ox + 154, oy + 58, ox + 162, oy + 66], fill=(90, 200, 250, 255), outline=(30, 27, 46, 255))

        out_p = os.path.join(OUT_CHARS, fname)
        im.save(out_p, optimize=True)
        print("Saved skin:", fname, f"{os.path.getsize(out_p)/1024:.1f}KB")


def companion_svg(kind, f):
    # 128x128 cell, facing Right, floating centered pivot
    bob = [0, -5, -8, -3, -10, -14, -8, -4][f]
    tilt = [0, 2, 0, -2, -8, 6, -5, 0][f]
    is_cheer = f >= 4
    eye_s = 'rx="4" ry="2.2"' if is_cheer else 'rx="4" ry="5"'

    if kind == "lumi":
        # Lumi the Crystal Fox (arctic teal + translucent prism tail)
        art = f"""
        <path d="M 38 78 Q 16 62 24 44 Q 44 48 52 72 Z" fill="#A5F3FC" stroke="#1E1B2E" stroke-width="2.5"/>
        <ellipse cx="64" cy="74" rx="22" ry="18" fill="#38BDF8" stroke="#1E1B2E" stroke-width="2.5"/>
        <circle cx="72" cy="54" r="19" fill="#7DD3FC" stroke="#1E1B2E" stroke-width="2.5"/>
        <polygon points="56,42 52,20 68,36" fill="#0EA5E9" stroke="#1E1B2E" stroke-width="2.4"/>
        <polygon points="74,38 86,18 88,42" fill="#0EA5E9" stroke="#1E1B2E" stroke-width="2.4"/>
        <ellipse cx="78" cy="54" {eye_s} fill="#1E1B2E"/>
        <circle cx="88" cy="60" r="3.5" fill="#1E1B2E"/>
        """
    elif kind == "pip":
        # Pip the Emberling (tiny friendly amber flame-drake)
        art = f"""
        <path d="M 42 74 Q 18 68 24 48 Q 38 56 48 68 Z" fill="#FDE047" stroke="#1E1B2E" stroke-width="2.5"/>
        <path d="M 52 58 Q 30 34 46 30 Q 62 38 62 56 Z" fill="#FB923C" stroke="#1E1B2E" stroke-width="2.3"/>
        <ellipse cx="66" cy="74" rx="22" ry="18" fill="#F59E0B" stroke="#1E1B2E" stroke-width="2.5"/>
        <circle cx="74" cy="54" r="18" fill="#FBBF24" stroke="#1E1B2E" stroke-width="2.5"/>
        <polygon points="62,38 58,24 70,36" fill="#EF4444" stroke="#1E1B2E" stroke-width="2.2"/>
        <ellipse cx="80" cy="53" {eye_s} fill="#1E1B2E"/>
        """
    else:
        # Astrel the Star Owl (indigo starry owl + brass spectacles)
        art = f"""
        <ellipse cx="64" cy="70" rx="24" ry="26" fill="#3730A3" stroke="#1E1B2E" stroke-width="2.5"/>
        <ellipse cx="66" cy="74" rx="16" ry="18" fill="#6366F1" stroke="#1E1B2E" stroke-width="2"/>
        <path d="M 42 66 Q 28 74 44 82 M 86 66 Q 100 74 84 82" fill="#4338CA" stroke="#1E1B2E" stroke-width="2.4"/>
        <circle cx="57" cy="58" r="8" fill="#E0E7FF" stroke="#F4B942" stroke-width="2.4"/>
        <circle cx="75" cy="58" r="8" fill="#E0E7FF" stroke="#F4B942" stroke-width="2.4"/>
        <line x1="65" y1="58" x2="67" y2="58" stroke="#F4B942" stroke-width="2.4"/>
        <circle cx="58" cy="58" r="3" fill="#1E1B2E"/>
        <circle cx="76" cy="58" r="3" fill="#1E1B2E"/>
        <polygon points="64,62 67,70 70,62" fill="#F4B942" stroke="#1E1B2E" stroke-width="1.8"/>
        """

    sparkle = '<polygon points="96,24 98,30 104,32 98,34 96,40 94,34 88,32 94,30" fill="#FFD86B"/>' if is_cheer else ""
    return f'<g transform="translate(0, {bob}) rotate({tilt} 64 64)">{art}</g>{sparkle}'


def build_companions():
    for fname, kind in [("comp_lumi.png", "lumi"), ("comp_pip.png", "pip"), ("comp_astrel.png", "astrel")]:
        cells = [f'<g transform="translate({(f % 4) * 128}, {(f // 4) * 128})">{companion_svg(kind, f)}</g>' for f in range(8)]
        svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 256" width="512" height="256">{"".join(cells)}</svg>'
        out_p = os.path.join(OUT_CHARS, fname)
        render_svg_sheet(svg, out_p, 512, 256)
        print("Saved companion:", fname, f"{os.path.getsize(out_p)/1024:.1f}KB")


def build_achievement_art():
    # 1. ach_badge_locked.png (192x192 @2x)
    locked_svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">
      <polygon points="32,12 64,12 84,32 84,64 64,84 32,84 12,64 12,32" fill="#3E3B54" stroke="#1E1B2E" stroke-width="3"/>
      <polygon points="35,18 61,18 78,35 78,61 61,78 35,78 18,61 18,35" fill="#2A273D" stroke="#6B6882" stroke-width="2"/>
      <text x="48" y="61" text-anchor="middle" font-family="Trebuchet MS, sans-serif" font-weight="900" font-size="38" fill="#8580A3">?</text>
    </svg>"""
    render_svg_sheet(locked_svg, os.path.join(OUT_UI, "ach_badge_locked.png"), 192, 192)

    # 2. ach_icons_sheet.png (384x288 = 4 cols x 3 rows of 96x96)
    badges = [
        ("#38C172", "I"), ("#F4B942", "★"), ("#5AC8FA", "5x"), ("#A855F7", "15x"),
        ("#FFD86B", "3★"), ("#F59E0B", "5"), ("#38BDF8", "10"), ("#FBBF24", "45"),
        ("#F4B942", "90"), ("#EC4899", "⚡"), ("#10B981", "50"), ("#60A5FA", "✓"),
    ]
    cells = []
    for i, (col, sym) in enumerate(badges):
        cx = (i % 4) * 96 + 48
        cy = (i // 4) * 96 + 48
        cells.append(
            f'<polygon points="{cx-16},{cy-34} {cx+16},{cy-34} {cx+34},{cy-16} {cx+34},{cy+16} {cx+16},{cy+34} {cx-16},{cy+34} {cx-34},{cy+16} {cx-34},{cy-16}" fill="{col}" stroke="#1E1B2E" stroke-width="3"/>'
            f'<circle cx="{cx}" cy="{cy}" r="25" fill="#23203A" stroke="#FFD86B" stroke-width="2.5"/>'
            f'<text x="{cx}" y="{cy+8}" text-anchor="middle" font-family="Trebuchet MS, sans-serif" font-weight="900" font-size="22" fill="#FFFDF7">{sym}</text>'
        )
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 288" width="384" height="288">{"".join(cells)}</svg>'
    render_svg_sheet(svg, os.path.join(OUT_UI, "ach_icons_sheet.png"), 384, 288)
    print("Saved achievement badges!")


def build_unlock_sfx():
    sr = 44100
    dur = 1.15
    t_total = int(dur * sr)
    buf = np.zeros((t_total, 2), dtype=np.float64)

    def add_chime(start_s, freq, d_s, pan):
        n = int(d_s * sr)
        t = np.arange(n, dtype=np.float64) / sr
        y = (np.sin(2 * np.pi * freq * t) * np.exp(-3.6 * t) + 0.4 * np.sin(4 * np.pi * freq * t) * np.exp(-6 * t))
        y *= np.minimum(1.0, t / 0.003)
        i0 = int(start_s * sr)
        end = min(t_total, i0 + n)
        seg = y[: end - i0]
        buf[i0:end, 0] += seg * np.cos((pan + 1) * 0.25 * np.pi)
        buf[i0:end, 1] += seg * np.sin((pan + 1) * 0.25 * np.pi)

    notes = [(0.0, 523.25, -0.3), (0.09, 659.25, -0.1), (0.18, 783.99, 0.1), (0.27, 1046.5, 0.3), (0.38, 1318.5, 0.0)]
    for st, hz, pan in notes:
        add_chime(st, hz, 0.72, pan)

    pk = max(1e-6, np.max(np.abs(buf)))
    out = (buf * (0.85 / pk)).astype(np.float32)
    out_p = os.path.join(OUT_AUDIO, "audio_sfx_unlock.mp3")
    sf.write(out_p, out, sr, format="MP3", subtype="MPEG_LAYER_III", compression_level=0.45)
    print("Saved audio_sfx_unlock.mp3:", f"{os.path.getsize(out_p)/1024:.1f}KB")


if __name__ == "__main__":
    build_skin_variants()
    build_companions()
    build_achievement_art()
    build_unlock_sfx()

