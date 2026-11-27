import os
import subprocess
from PIL import Image

ROOT = r"C:\laragon\www\Aritmatika-LaukHitam"
OUT_CHARS = os.path.join(ROOT, "assets", "img", "chars")
OUT_UI = os.path.join(ROOT, "assets", "img", "ui")
SCRATCH = r"C:\Users\sakti\.gemini\antigravity\brain\6d8653c8-d627-450e-a46c-85fb0d6ae5f8\scratch"
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
UDD = os.path.join(SCRATCH, "edge_profile_m4b")
os.makedirs(OUT_CHARS, exist_ok=True)
os.makedirs(OUT_UI, exist_ok=True)


def render_svg_sheet(svg_text, out_png, w, h):
    html_p = os.path.join(SCRATCH, "m4_act.html")
    raw_p = os.path.join(SCRATCH, "m4_act_raw.png")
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


def boss_character_svg(kind, frame_idx):
    # frame 0-3 idle, 4-5 hit, 6-7 purified
    # Safe margin inside 320x320: center x=160, ground y=286, stay inside [24..296]
    bob = [0, -5, -8, -4, 4, 2, -6, -10][frame_idx]
    lean = [0, 0, 0, 0, 14, 8, -4, 0][frame_idx]
    is_hit = frame_idx in (4, 5)
    is_purified = frame_idx in (6, 7)

    haze = ""
    if not is_purified and not is_hit:
        haze = '<ellipse cx="160" cy="185" rx="86" ry="52" fill="#8B5CF6" opacity="0.22"/><circle cx="105" cy="140" r="14" fill="#6D28D9" opacity="0.32"/><circle cx="215" cy="150" r="16" fill="#6D28D9" opacity="0.28"/>'
    elif is_hit:
        haze = '<ellipse cx="160" cy="170" rx="95" ry="90" fill="#5AC8FA" opacity="0.38"/><circle cx="160" cy="160" r="56" fill="#FFFDF7" opacity="0.45"/>'
    else:
        haze = '<circle cx="160" cy="165" r="102" fill="#FFD86B" opacity="0.26"/><circle cx="105" cy="105" r="7" fill="#74F2A8"/><circle cx="220" cy="110" r="6" fill="#FFD86B"/>'

    eye_col = "#74F2A8" if is_purified else ("#FFFDF7" if is_hit else "#E879F9")
    shadow = '<ellipse cx="160" cy="288" rx="68" ry="12" fill="#161426" opacity="0.32"/>'

    if kind == "coralia":
        body = f"""
        <path d="M 195 274 Q 245 255 232 210 Q 210 190 175 210 Q 130 235 120 274 Z" fill="#0EA5E9" stroke="#1E1B2E" stroke-width="3.5"/>
        <ellipse cx="152" cy="196" rx="46" ry="52" fill="#38BDF8" stroke="#1E1B2E" stroke-width="3.5"/>
        <circle cx="144" cy="134" r="34" fill="#A5F3FC" stroke="#1E1B2E" stroke-width="3.5"/>
        <!-- Twin Prism Crown Shells -->
        <polygon points="116,112 104,74 134,98" fill="#F4B942" stroke="#1E1B2E" stroke-width="3"/>
        <polygon points="168,108 186,68 184,106" fill="#F4B942" stroke="#1E1B2E" stroke-width="3"/>
        <!-- Eyes (facing Left) -->
        <circle cx="130" cy="134" r="6" fill="{eye_col}" stroke="#1E1B2E" stroke-width="2"/>
        <circle cx="148" cy="134" r="6" fill="{eye_col}" stroke="#1E1B2E" stroke-width="2"/>
        <!-- Chest Pearl -->
        <circle cx="148" cy="186" r="14" fill="#FFFDF7" stroke="#1E1B2E" stroke-width="2.5"/>
        """
    elif kind == "ignisprout":
        body = f"""
        <path d="M 118 286 L 132 162 L 194 162 L 210 286 Q 178 272 160 286 Q 142 272 118 286 Z" fill="#78350F" stroke="#1E1B2E" stroke-width="3.5"/>
        <circle cx="160" cy="126" r="54" fill="#D97706" stroke="#1E1B2E" stroke-width="3.5"/>
        <circle cx="114" cy="138" r="30" fill="#B45309" stroke="#1E1B2E" stroke-width="3"/>
        <circle cx="206" cy="134" r="32" fill="#F59E0B" stroke="#1E1B2E" stroke-width="3"/>
        <!-- 3 Amber Lanterns -->
        <circle cx="112" cy="176" r="10" fill="#FDE047" stroke="#1E1B2E" stroke-width="2.2"/>
        <circle cx="160" cy="90" r="11" fill="#FDE047" stroke="#1E1B2E" stroke-width="2.2"/>
        <circle cx="212" cy="174" r="10" fill="#FDE047" stroke="#1E1B2E" stroke-width="2.2"/>
        <circle cx="144" cy="144" r="6" fill="{eye_col}" stroke="#1E1B2E" stroke-width="2"/>
        <circle cx="170" cy="144" r="6" fill="{eye_col}" stroke="#1E1B2E" stroke-width="2"/>
        """
    elif kind == "glacius":
        body = f"""
        <polygon points="116,282 104,172 160,138 218,172 204,282" fill="#60A5FA" stroke="#1E1B2E" stroke-width="3.5" stroke-linejoin="round"/>
        <polygon points="132,148 160,82 188,148 160,162" fill="#BAE6FD" stroke="#1E1B2E" stroke-width="3.5"/>
        <!-- 4 Hovering Ice Shards -->
        <polygon points="84,142 96,118 108,142 96,166" fill="#E0F2FE" stroke="#1E1B2E" stroke-width="2.5"/>
        <polygon points="212,142 224,118 236,142 224,166" fill="#E0F2FE" stroke="#1E1B2E" stroke-width="2.5"/>
        <polygon points="94,218 104,198 114,218 104,238" fill="#93C5FD" stroke="#1E1B2E" stroke-width="2.5"/>
        <polygon points="206,218 216,198 226,218 216,238" fill="#93C5FD" stroke="#1E1B2E" stroke-width="2.5"/>
        <circle cx="146" cy="128" r="6" fill="{eye_col}" stroke="#1E1B2E" stroke-width="2"/>
        <circle cx="168" cy="128" r="6" fill="{eye_col}" stroke="#1E1B2E" stroke-width="2"/>
        """
    elif kind == "solankh":
        body = f"""
        <!-- Sandstone Sphinx + Solar Wings -->
        <path d="M 176 155 Q 254 92 248 176 Q 214 196 176 186 Z" fill="#FDE68A" stroke="#1E1B2E" stroke-width="3"/>
        <path d="M 102 284 L 118 212 L 222 212 L 234 284 Z" fill="#D97706" stroke="#1E1B2E" stroke-width="3.5"/>
        <circle cx="144" cy="156" r="36" fill="#F59E0B" stroke="#1E1B2E" stroke-width="3.5"/>
        <path d="M 114 134 L 174 134 L 164 102 L 124 102 Z" fill="#2563EB" stroke="#1E1B2E" stroke-width="3"/>
        <circle cx="144" cy="96" r="14" fill="#FDE047" stroke="#1E1B2E" stroke-width="2.5"/>
        <circle cx="132" cy="154" r="5.5" fill="{eye_col}" stroke="#1E1B2E" stroke-width="2"/>
        <circle cx="150" cy="154" r="5.5" fill="{eye_col}" stroke="#1E1B2E" stroke-width="2"/>
        """
    elif kind == "umbramoth":
        body = f"""
        <path d="M 152 170 Q 72 92 68 188 Q 92 242 152 208 Z" fill="#7C3AED" stroke="#1E1B2E" stroke-width="3.5"/>
        <path d="M 168 170 Q 248 92 252 188 Q 228 242 168 208 Z" fill="#6D28D9" stroke="#1E1B2E" stroke-width="3.5"/>
        <circle cx="102" cy="176" r="16" fill="#C4B5FD" stroke="#1E1B2E" stroke-width="2"/>
        <circle cx="218" cy="176" r="16" fill="#C4B5FD" stroke="#1E1B2E" stroke-width="2"/>
        <ellipse cx="160" cy="196" rx="26" ry="56" fill="#312E81" stroke="#1E1B2E" stroke-width="3.5"/>
        <circle cx="160" cy="134" r="24" fill="#4C1D95" stroke="#1E1B2E" stroke-width="3"/>
        <path d="M 148 114 Q 126 78 112 96 M 172 114 Q 194 78 208 96" fill="none" stroke="#F4B942" stroke-width="4" stroke-linecap="round"/>
        <circle cx="150" cy="134" r="5.5" fill="{eye_col}"/>
        <circle cx="168" cy="134" r="5.5" fill="{eye_col}"/>
        """
    elif kind == "pyroclast":
        body = f"""
        <path d="M 178 164 Q 252 96 244 176 Q 214 202 182 192 Z" fill="#DC2626" stroke="#1E1B2E" stroke-width="3.5"/>
        <path d="M 118 282 L 138 178 L 210 198 L 238 282 Z" fill="#291D21" stroke="#1E1B2E" stroke-width="3.5"/>
        <path d="M 136 176 L 98 148 L 116 116 L 172 126 Z" fill="#3F2329" stroke="#1E1B2E" stroke-width="3.5"/>
        <!-- Glowing Magma Crest -->
        <circle cx="152" cy="116" r="8" fill="#FB923C" stroke="#1E1B2E" stroke-width="2"/>
        <circle cx="174" cy="134" r="8" fill="#FB923C" stroke="#1E1B2E" stroke-width="2"/>
        <circle cx="160" cy="214" r="14" fill="#F97316" stroke="#1E1B2E" stroke-width="2.5"/>
        <circle cx="122" cy="136" r="5.5" fill="{eye_col}" stroke="#1E1B2E" stroke-width="2"/>
        """
    elif kind == "aetherion":
        body = f"""
        <g stroke="#1E1B2E" stroke-width="3">
          <polygon points="86,154 128,136 128,172" fill="#FDE047"/>
          <polygon points="234,154 192,136 192,172" fill="#FDE047"/>
          <polygon points="94,116 134,124 124,148" fill="#BAE6FD"/>
          <polygon points="226,116 186,124 196,148" fill="#BAE6FD"/>
          <rect x="122" y="132" width="76" height="96" rx="18" fill="#E2E8F0"/>
          <circle cx="160" cy="100" r="30" fill="#F8FAFC"/>
          <circle cx="160" cy="176" r="18" fill="#38BDF8"/>
          <circle cx="148" cy="98" r="5.5" fill="{eye_col}"/>
          <circle cx="168" cy="98" r="5.5" fill="{eye_col}"/>
        </g>"""
    elif kind == "nyxara":
        body = f"""
        <circle cx="160" cy="144" r="66" fill="none" stroke="#FFD86B" stroke-width="3" stroke-dasharray="10 6" opacity="0.8"/>
        <path d="M 108 268 Q 112 152 160 144 Q 208 152 212 268 Z" fill="#1E1B4B" stroke="#1E1B2E" stroke-width="3.5"/>
        <ellipse cx="160" cy="204" rx="34" ry="48" fill="#3730A3" stroke="#1E1B2E" stroke-width="2.5"/>
        <circle cx="160" cy="126" r="36" fill="#312E81" stroke="#1E1B2E" stroke-width="3.5"/>
        <polygon points="154,132 160,144 166,132" fill="#F4B942" stroke="#1E1B2E" stroke-width="2"/>
        <circle cx="144" cy="122" r="8" fill="{eye_col}" stroke="#1E1B2E" stroke-width="2"/>
        <circle cx="174" cy="122" r="8" fill="{eye_col}" stroke="#1E1B2E" stroke-width="2"/>
        """
    else:  # archon_null
        abacus_col = "#FFD86B" if is_purified else "#F4B942"
        body = f"""
        <!-- Cloak & Crowned Sovereign -->
        <path d="M 104 282 L 128 154 L 194 154 L 220 282 Z" fill="#23203A" stroke="#1E1B2E" stroke-width="3.5"/>
        <path d="M 122 154 L 160 198 L 198 154 Z" fill="#4338CA" stroke="#1E1B2E" stroke-width="2.5"/>
        <circle cx="160" cy="118" r="32" fill="#312E81" stroke="#1E1B2E" stroke-width="3.5"/>
        <polygon points="134,94 144,68 160,86 176,68 186,94" fill="{abacus_col}" stroke="#1E1B2E" stroke-width="3"/>
        <circle cx="148" cy="118" r="5.5" fill="{eye_col}"/>
        <circle cx="170" cy="118" r="5.5" fill="{eye_col}"/>
        <!-- Grand Abacus Halberd Staff -->
        <line x1="92" y1="86" x2="92" y2="280" stroke="#F4B942" stroke-width="6" stroke-linecap="round"/>
        <circle cx="92" cy="84" r="22" fill="none" stroke="{abacus_col}" stroke-width="5"/>
        <circle cx="92" cy="84" r="7" fill="#5AC8FA"/>
        """

    return f'<g>{shadow}{haze}<g transform="translate({lean}, {bob})">{body}</g></g>'


def build_guardian_sheet(kind, out_png):
    cells = []
    for f in range(8):
        col, row = f % 4, f // 4
        cells.append(f'<g transform="translate({col * 320}, {row * 320})">{boss_character_svg(kind, f)}</g>')
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 640" width="1280" height="640">{"".join(cells)}</svg>'
    render_svg_sheet(svg, out_png, 1280, 640)


def enemy_svg(kind, f):
    bob = [0, -6, -10, -4, 4, 2, -8, -14][f]
    lean = [0, 0, 0, 0, 12, 6, -4, 0][f]
    is_hit = f in (4, 5)
    is_pur = f in (6, 7)
    col_e = "#74F2A8" if is_pur else ("#FFFDF7" if is_hit else "#5AC8FA")
    shadow = '<ellipse cx="96" cy="172" rx="42" ry="8" fill="#161426" opacity="0.32"/>'

    if kind == "construct":
        body = f"""
        <polygon points="56,160 48,96 96,62 144,96 136,160" fill="#8C7A5B" stroke="#1E1B2E" stroke-width="3" stroke-linejoin="round"/>
        <polygon points="74,64 96,34 118,64" fill="#5AC8FA" stroke="#1E1B2E" stroke-width="2.5"/>
        <circle cx="82" cy="108" r="6" fill="{col_e}" stroke="#1E1B2E" stroke-width="2"/>
        <circle cx="108" cy="108" r="6" fill="{col_e}" stroke="#1E1B2E" stroke-width="2"/>
        <polygon points="32,110 42,94 46,124" fill="#5AC8FA" stroke="#1E1B2E" stroke-width="2"/>
        <polygon points="160,110 150,94 146,124" fill="#5AC8FA" stroke="#1E1B2E" stroke-width="2"/>
        """
    else:
        body = f"""
        <circle cx="96" cy="108" r="48" fill="#4338CA" opacity="0.35"/>
        <circle cx="96" cy="108" r="38" fill="#312E81" stroke="#1E1B2E" stroke-width="3"/>
        <circle cx="96" cy="108" r="52" fill="none" stroke="#F4B942" stroke-width="3.5" stroke-dasharray="18 8"/>
        <circle cx="84" cy="104" r="6.5" fill="{col_e}"/>
        <circle cx="106" cy="104" r="6.5" fill="{col_e}"/>
        """
    return f'<g>{shadow}<g transform="translate({lean}, {bob})">{body}</g></g>'


def build_enemy_sheet(kind, out_png):
    cells = [f'<g transform="translate({(f % 4) * 192}, {(f // 4) * 192})">{enemy_svg(kind, f)}</g>' for f in range(8)]
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 768 384" width="768" height="384">{"".join(cells)}</svg>'
    render_svg_sheet(svg, out_png, 768, 384)


def build_relics_sheet(out_png):
    relic_defs = [
        ("#38BDF8", "#A5F3FC", "2", "circle"),
        ("#D97706", "#FDE047", "3", "diamond"),
        ("#93C5FD", "#E0F2FE", "4", "hex"),
        ("#F59E0B", "#FEF08A", "5", "star"),
        ("#8B5CF6", "#E879F9", "6", "hex"),
        ("#EF4444", "#FB923C", "7", "diamond"),
        ("#38BDF8", "#FDE047", "8", "circle"),
        ("#6366F1", "#E879F9", "9", "star"),
        ("#F4B942", "#FFF5C0", "10", "crown"),
        ("#38C172", "#5AC8FA", "★", "circle"),
    ]
    cells = []
    for i, (c1, c2, lbl, shp) in enumerate(relic_defs):
        cx = (i % 5) * 128 + 64
        cy = (i // 5) * 128 + 64
        shape = (
            f'<polygon points="{cx},{cy-34} {cx+30},{cy} {cx},{cy+34} {cx-30},{cy}" fill="{c1}" stroke="#1E1B2E" stroke-width="3"/>'
            if shp == "diamond"
            else f'<circle cx="{cx}" cy="{cy}" r="30" fill="{c1}" stroke="#1E1B2E" stroke-width="3"/>'
        )
        cells.append(
            f'<circle cx="{cx}" cy="{cy}" r="42" fill="none" stroke="#F4B942" stroke-width="4" stroke-dasharray="12 5"/>'
            + shape
            + f'<circle cx="{cx}" cy="{cy}" r="18" fill="{c2}" opacity="0.55"/>'
            + f'<text x="{cx}" y="{cy+8}" text-anchor="middle" font-family="Trebuchet MS, sans-serif" font-weight="900" font-size="24" fill="#FFFDF7" stroke="#1E1B2E" stroke-width="4" paint-order="stroke">{lbl}</text>'
        )
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 256" width="640" height="256">{"".join(cells)}</svg>'
    render_svg_sheet(svg, out_png, 640, 256)


def main():
    bosses = [
        ("02_coralia", "coralia"),
        ("03_ignisprout", "ignisprout"),
        ("04_glacius", "glacius"),
        ("05_solankh", "solankh"),
        ("06_umbramoth", "umbramoth"),
        ("07_pyroclast", "pyroclast"),
        ("08_aetherion", "aetherion"),
        ("09_nyxara", "nyxara"),
        ("10_archon_null", "archon_null"),
    ]
    for suffix, kind in bosses:
        out = os.path.join(OUT_CHARS, f"boss_{suffix}.png")
        build_guardian_sheet(kind, out)
        print("Saved:", os.path.basename(out), f"{os.path.getsize(out)/1024:.1f}KB")

    build_enemy_sheet("construct", os.path.join(OUT_CHARS, "enemy_rune_construct.png"))
    build_enemy_sheet("wisp", os.path.join(OUT_CHARS, "enemy_astral_wisp.png"))
    build_relics_sheet(os.path.join(OUT_UI, "relic_set_02_10.png"))
    print("All M4 Guardians, Enemies & Relics exported!")


if __name__ == "__main__":
    main()

