import os
import subprocess
from PIL import Image

ROOT = r"C:\laragon\www\Aritmatika-LaukHitam"
OUT_ENV = os.path.join(ROOT, "assets", "img", "env")
OUT_UI = os.path.join(ROOT, "assets", "img", "ui")
SCRATCH = r"C:\Users\sakti\.gemini\antigravity\brain\6d8653c8-d627-450e-a46c-85fb0d6ae5f8\scratch"
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
UDD = os.path.join(SCRATCH, "edge_profile_m4")
os.makedirs(OUT_ENV, exist_ok=True)
os.makedirs(OUT_UI, exist_ok=True)

BIOMES = [
    # (id, skyTop, skyBot, hillFar, hillNear, groundTop, groundBot, pathFill, pathStroke, accent1, accent2, kind)
    ("02", "#2989B8", "#9AE6F5", "#2AA6C7", "#1B85A8", "#E6D3A3", "#8F764A", "#F4E7C5", "#9C8456", "#5AC8FA", "#A5F3FC", "crystal"),
    ("03", "#3B2645", "#D97742", "#7C3F2C", "#592B22", "#6E4726", "#2B1A12", "#C9A679", "#6E4D2D", "#FBBF24", "#F59E0B", "emberwood"),
    ("04", "#17274D", "#6CA3DB", "#3E669E", "#2D4B7A", "#BCE0FA", "#2B466E", "#DCEEFF", "#5B7FA8", "#74F2CE", "#E0F2FE", "frostpeak"),
    ("05", "#C46D17", "#FCE39A", "#D98E2B", "#BD721C", "#D49B3E", "#6E4212", "#F5D993", "#8F6326", "#FDE68A", "#38BDF8", "desert"),
    ("06", "#1A1033", "#4F3482", "#34205C", "#241542", "#2C204D", "#120B24", "#6E5A9E", "#3B2D61", "#C4B5FD", "#E879F9", "hollow"),
    ("07", "#1C0D14", "#702424", "#40181D", "#2B1115", "#2E262B", "#140F12", "#594A4E", "#291E21", "#FB923C", "#EF4444", "caldera"),
    ("08", "#1F6EB5", "#B5E8FF", "#9ACDF2", "#E2E8F0", "#D5E3F0", "#4A6E94", "#FFFDF7", "#94A3B8", "#FDE047", "#5AC8FA", "celestial"),
    ("09", "#0D0B26", "#312B75", "#211C59", "#171342", "#262359", "#0E0C26", "#8B84C7", "#433D7A", "#E879F9", "#FFD86B", "moonveil"),
    ("10", "#141136", "#463985", "#2D2566", "#211A4D", "#C7B28B", "#2A2247", "#F4E8CC", "#8A6D3B", "#F4B942", "#5AC8FA", "citadel"),
]


def biome_landmarks(kind, is_portrait):
    cx = 360 if is_portrait else 640
    # Framed neatly on outer sides so central combat arena and Equation Plaque remain uncluttered
    lx = 62 if is_portrait else 110
    rx = 658 if is_portrait else 1170
    gy = 415 if is_portrait else 442

    if kind == "crystal":
        return f"""
        <path d="M 0 {gy-65} Q {cx} {gy-45} {cx*2} {gy-62} L {cx*2} {gy} L 0 {gy} Z" fill="#189AC2" opacity="0.55"/>
        <g stroke="#1E1B2E" stroke-width="2.5" stroke-linejoin="round">
          <polygon points="{lx-24},{gy-12} {lx-8},{gy-112} {lx+12},{gy-10}" fill="#5AC8FA"/>
          <polygon points="{lx+6},{gy-8} {lx+24},{gy-78} {lx+40},{gy-6}" fill="#A5F3FC"/>
          <polygon points="{rx-32},{gy-8} {rx-12},{gy-96} {rx+10},{gy-12}" fill="#5AC8FA"/>
          <polygon points="{rx+2},{gy-10} {rx+20},{gy-68} {rx+34},{gy-8}" fill="#A5F3FC"/>
        </g>"""
    if kind == "emberwood":
        return f"""
        <g stroke="#1E1B2E" stroke-width="2.5">
          <rect x="{lx-12}" y="{gy-120}" width="26" height="120" fill="#4A271D"/>
          <circle cx="{lx}" cy="{gy-145}" r="54" fill="#D97706"/>
          <circle cx="{lx+34}" cy="{gy-118}" r="36" fill="#F59E0B"/>
          <rect x="{rx-14}" y="{gy-126}" width="28" height="126" fill="#4A271D"/>
          <circle cx="{rx}" cy="{gy-152}" r="56" fill="#B45309"/>
          <circle cx="{rx-34}" cy="{gy-122}" r="38" fill="#F59E0B"/>
          <circle cx="{lx+40}" cy="{gy-72}" r="10" fill="#FDE047"/>
          <circle cx="{rx-42}" cy="{gy-76}" r="10" fill="#FDE047"/>
        </g>"""
    if kind == "frostpeak":
        return f"""
        <path d="M 0 {gy-130} Q {cx*0.5} {gy-170} {cx} {gy-125} Q {cx*1.5} {gy-85} {cx*2} {gy-140}" fill="none" stroke="#74F2CE" stroke-width="14" opacity="0.28" stroke-linecap="round"/>
        <g stroke="#1E1B2E" stroke-width="2.5" stroke-linejoin="round">
          <polygon points="{lx-40},{gy} {lx+4},{gy-135} {lx+48},{gy}" fill="#93C5FD"/>
          <polygon points="{lx+4},{gy-135} {lx+48},{gy} {lx+18},{gy}" fill="#E0F2FE"/>
          <polygon points="{rx-48},{gy} {rx-6},{gy-142} {rx+40},{gy}" fill="#93C5FD"/>
          <polygon points="{rx-6},{gy-142} {rx+40},{gy} {rx+10},{gy}" fill="#E0F2FE"/>
        </g>"""
    if kind == "desert":
        return f"""
        <g stroke="#1E1B2E" stroke-width="2.5">
          <polygon points="{lx-18},{gy} {lx-8},{gy-130} {lx+2},{gy-148} {lx+12},{gy-130} {rx*0 + lx+22},{gy}" fill="#E6B24C"/>
          <polygon points="{rx-22},{gy} {rx-12},{gy-116} {rx},{gy-134} {rx+12},{gy-116} {rx+22},{gy}" fill="#E6B24C"/>
          <ellipse cx="{cx + (135 if is_portrait else 290)}" cy="{gy+18}" rx="74" ry="12" fill="#38BDF8" stroke="#1E1B2E" stroke-width="2"/>
        </g>"""
    if kind == "hollow":
        return f"""
        <g stroke="#1E1B2E" stroke-width="2.5">
          <rect x="{lx-8}" y="{gy-88}" width="18" height="88" rx="6" fill="#D8C9E8"/>
          <path d="M {lx-44} {gy-80} Q {lx} {gy-145} {lx+44} {gy-80} Z" fill="#8B5CF6"/>
          <circle cx="{lx-14}" cy="{gy-100}" r="7" fill="#E879F9" stroke="none"/>
          <circle cx="{lx+18}" cy="{gy-92}" r="5" fill="#C4B5FD" stroke="none"/>
          <rect x="{rx-10}" y="{gy-96}" width="20" height="96" rx="6" fill="#D8C9E8"/>
          <path d="M {rx-48} {gy-88} Q {rx} {gy-156} {rx+48} {gy-88} Z" fill="#7C3AED"/>
          <circle cx="{rx-10}" cy="{gy-108}" r="7" fill="#E879F9" stroke="none"/>
        </g>"""
    if kind == "caldera":
        return f"""
        <path d="M 0 {gy-24} Q {cx} {gy-12} {cx*2} {gy-24} L {cx*2} {gy+6} L 0 {gy+6} Z" fill="#EA580C" opacity="0.72"/>
        <g stroke="#1E1B2E" stroke-width="2.5" stroke-linejoin="round">
          <polygon points="{lx-35},{gy} {lx-10},{gy-115} {lx+28},{gy}" fill="#3B2327"/>
          <polygon points="{rx-32},{gy} {rx+8},{gy-122} {rx+38},{gy}" fill="#3B2327"/>
          <circle cx="{cx}" cy="{gy-140}" r="4" fill="#FB923C" stroke="none" opacity="0.8"/>
          <circle cx="{cx-160}" cy="{gy-110}" r="3" fill="#FBBF24" stroke="none" opacity="0.8"/>
        </g>"""
    if kind == "celestial":
        return f"""
        <g fill="#FFFFFF" opacity="0.75">
          <ellipse cx="{lx+50}" cy="{gy-160}" rx="95" ry="24"/>
          <ellipse cx="{rx-50}" cy="{gy-145}" rx="105" ry="26"/>
        </g>
        <g stroke="#1E1B2E" stroke-width="2.5">
          <rect x="{lx-14}" y="{gy-118}" width="24" height="118" fill="#F1F5F9"/>
          <rect x="{lx-20}" y="{gy-126}" width="36" height="12" rx="3" fill="#FDE047"/>
          <rect x="{rx-10}" y="{gy-122}" width="24" height="122" fill="#F1F5F9"/>
          <rect x="{rx-16}" y="{gy-130}" width="36" height="12" rx="3" fill="#FDE047"/>
        </g>"""
    if kind == "moonveil":
        return f"""
        <g fill="#FFFDF7" opacity="0.85">
          <circle cx="{lx+40}" cy="180" r="2.5"/><circle cx="{cx}" cy="110" r="2"/><circle cx="{rx-55}" cy="155" r="2.5"/>
          <circle cx="{lx+120}" cy="240" r="2"/><circle cx="{rx-140}" cy="220" r="2"/>
        </g>
        <g stroke="#1E1B2E" stroke-width="2.5">
          <rect x="{lx-12}" y="{gy-120}" width="26" height="120" rx="5" fill="#4338CA"/>
          <path d="M {lx-6} {gy-142} A 18 18 0 1 0 {lx+16} {gy-124} A 13 13 0 1 1 {lx-6} {gy-142} Z" fill="#FDE047"/>
          <rect x="{rx-14}" y="{gy-124}" width="26" height="124" rx="5" fill="#4338CA"/>
          <path d="M {rx-8} {gy-146} A 18 18 0 1 0 {rx+14} {gy-128} A 13 13 0 1 1 {rx-8} {gy-146} Z" fill="#E879F9"/>
        </g>"""
    # citadel
    return f"""
    <g stroke="#1E1B2E" stroke-width="2.5">
      <circle cx="{lx+20}" cy="{gy-92}" r="42" fill="none" stroke="#F4B942" stroke-width="8" stroke-dasharray="12 8"/>
      <circle cx="{rx-20}" cy="{gy-96}" r="42" fill="none" stroke="#F4B942" stroke-width="8" stroke-dasharray="12 8"/>
      <rect x="{lx-12}" y="{gy-135}" width="28" height="135" fill="#EDE0C2"/>
      <polygon points="{lx-18},{gy-135} {lx+2},{gy-175} {lx+22},{gy-135}" fill="#F4B942"/>
      <rect x="{rx-16}" y="{gy-135}" width="28" height="135" fill="#EDE0C2"/>
      <polygon points="{rx-22},{gy-135} {rx-2},{gy-175} {rx+18},{gy-135}" fill="#F4B942"/>
    </g>"""


def make_biome_svg(spec, is_portrait):
    rid, sky_t, sky_b, hill_f, hill_n, g_top, g_bot, p_fill, p_str, acc1, acc2, kind = spec
    w, h = (720, 1280) if is_portrait else (1280, 720)
    gy = 415 if is_portrait else 442
    path_y0, path_y1 = (424, 486) if is_portrait else (448, 534)

    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="{sky_t}"/>
      <stop offset="100%" stop-color="{sky_b}"/>
    </linearGradient>
    <linearGradient id="gnd" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="{g_top}"/>
      <stop offset="32%" stop-color="{g_bot}"/>
      <stop offset="100%" stop-color="#161426"/>
    </linearGradient>
  </defs>
  <rect width="{w}" height="{gy+60}" fill="url(#sky)"/>
  <path d="M 0 {gy-65} Q {w*0.25} {gy-125} {w*0.52} {gy-70} Q {w*0.78} {gy-120} {w} {gy-68} L {w} {gy+40} L 0 {gy+40} Z" fill="{hill_f}" opacity="0.8"/>
  <path d="M 0 {gy-30} Q {w*0.32} {gy-75} {w*0.64} {gy-32} Q {w*0.86} {gy-62} {w} {gy-34} L {w} {gy+40} L 0 {gy+40} Z" fill="{hill_n}"/>
  {biome_landmarks(kind, is_portrait)}
  <rect x="0" y="{gy}" width="{w}" height="{h-gy}" fill="url(#gnd)"/>
  <line x1="0" y1="{gy}" x2="{w}" y2="{gy}" stroke="{acc1}" stroke-width="3" opacity="0.45"/>
  <path d="M 0 {path_y0+6} Q {w*0.25} {path_y0-6} {w*0.5} {path_y0+4} Q {w*0.75} {path_y0+12} {w} {path_y0-2} L {w} {path_y1} Q {w*0.75} {path_y1+12} {w*0.5} {path_y1+4} Q {w*0.25} {path_y1-6} 0 {path_y1+6} Z" fill="{p_fill}" stroke="{p_str}" stroke-width="2.5"/>
</svg>"""


def make_finale_svg(is_portrait):
    w, h = (720, 1280) if is_portrait else (1280, 720)
    cx = w // 2
    cy = 390 if is_portrait else 355
    sc = 0.85 if is_portrait else 0.90
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">
  <defs>
    <linearGradient id="finSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1D1A4A"/>
      <stop offset="52%" stop-color="#4A74B8"/>
      <stop offset="100%" stop-color="#FFE08A"/>
    </linearGradient>
    <radialGradient id="finGlow" cx="50%" cy="45%" r="50%">
      <stop offset="0%" stop-color="#FFF9D6" stop-opacity="0.95"/>
      <stop offset="45%" stop-color="#FFD86B" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#FFD86B" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="{w}" height="{h}" fill="url(#finSky)"/>
  <circle cx="{cx}" cy="{cy-40}" r="{260 if is_portrait else 310}" fill="url(#finGlow)"/>
  <g transform="translate({cx}, {cy}) scale({sc})">
    <path d="M -165 40 L 165 40 L 95 145 L 0 180 L -95 135 Z" fill="#4C426B" stroke="#1E1B2E" stroke-width="3"/>
    <ellipse cx="0" cy="40" rx="170" ry="22" fill="#58BD5C" stroke="#1E1B2E" stroke-width="3"/>
    <rect x="-112" y="-36" width="224" height="76" rx="8" fill="#FFFDF7" stroke="#1E1B2E" stroke-width="3"/>
    <rect x="-132" y="-82" width="38" height="122" fill="#FFFDF7" stroke="#1E1B2E" stroke-width="3"/>
    <polygon points="-140,-82 -113,-132 -86,-82" fill="#3B82C4" stroke="#1E1B2E" stroke-width="3"/>
    <rect x="94" y="-82" width="38" height="122" fill="#FFFDF7" stroke="#1E1B2E" stroke-width="3"/>
    <polygon points="86,-82 113,-132 140,-82" fill="#3B82C4" stroke="#1E1B2E" stroke-width="3"/>
    <rect x="-48" y="-132" width="96" height="170" fill="#FFFDF7" stroke="#1E1B2E" stroke-width="3"/>
    <polygon points="-58,-132 0,-202 58,-132" fill="#F4B942" stroke="#1E1B2E" stroke-width="3"/>
    <!-- Restored Glowing Grand Abacus -->
    <circle cx="0" cy="-238" r="34" fill="none" stroke="#FFD86B" stroke-width="6"/>
    <line x1="-22" y1="-246" x2="22" y2="-246" stroke="#FFD86B" stroke-width="3.5"/>
    <line x1="-22" y1="-230" x2="22" y2="-230" stroke="#FFD86B" stroke-width="3.5"/>
    <circle cx="-10" cy="-246" r="5" fill="#38C172"/>
    <circle cx="10" cy="-246" r="5" fill="#5AC8FA"/>
    <circle cx="0" cy="-230" r="5" fill="#E86A58"/>
  </g>
</svg>"""


def render_and_optimize(svg_text, out_png, w, h):
    html_p = os.path.join(SCRATCH, "m4_env.html")
    raw_p = os.path.join(SCRATCH, "m4_env_raw.png")
    with open(html_p, "w", encoding="utf-8") as f:
        f.write(
            f"<!DOCTYPE html><html><head><style>html,body{{margin:0;padding:0;background:#161426;overflow:hidden;}}svg{{position:fixed;left:0;top:0;width:{w}px;height:{h}px;display:block;}}</style></head><body>{svg_text}</body></html>"
        )
    args = [
        EDGE, "--headless=new", "--disable-gpu", "--no-sandbox",
        "--force-device-scale-factor=1", f"--user-data-dir={UDD}",
        f"--window-size={max(w + 100, 800)},{max(h + 100, 800)}",
        f"--screenshot={raw_p}", "file:///" + html_p.replace("\\", "/"),
    ]
    res = subprocess.run(args, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(res.stderr)
    with Image.open(raw_p) as im:
        rgb = im.crop((0, 0, w, h)).convert("RGB")
        rgb.save(out_png, optimize=True, compress_level=9)
        if os.path.getsize(out_png) > 250 * 1024:
            q = rgb.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG).convert("RGB")
            q.save(out_png, optimize=True, compress_level=9)


def main():
    for spec in BIOMES:
        rid = spec[0]
        for is_p in (False, True):
            w, h = (720, 1280) if is_p else (1280, 720)
            suffix = "_portrait" if is_p else ""
            out = os.path.join(OUT_ENV, f"bg_region_{rid}{suffix}.png")
            render_and_optimize(make_biome_svg(spec, is_p), out, w, h)
            print("Saved:", os.path.basename(out), f"{os.path.getsize(out)/1024:.1f}KB")

    for is_p in (False, True):
        w, h = (720, 1280) if is_p else (1280, 720)
        suffix = "_portrait" if is_p else ""
        out = os.path.join(OUT_UI, f"illus_result_kingdom_win{suffix}.png")
        render_and_optimize(make_finale_svg(is_p), out, w, h)
        print("Saved:", os.path.basename(out), f"{os.path.getsize(out)/1024:.1f}KB")


if __name__ == "__main__":
    main()
