import os
import subprocess
from PIL import Image, ImageDraw, ImageFilter

ROOT = r"C:\laragon\www\Aritmatika-LaukHitam"
SVG_PROD_DIR = os.path.join(ROOT, "assets", "svg")
B3_RENDER_DIR = os.path.join(ROOT, "assets", "src_concept", "batch3_world", "render")
OUT_ENV = os.path.join(ROOT, "assets", "img", "env")
OUT_MAP = os.path.join(ROOT, "assets", "img", "map")
OUT_UI = os.path.join(ROOT, "assets", "img", "ui")
CHARS_DIR = os.path.join(ROOT, "assets", "img", "chars")
SCRATCH = r"C:\Users\sakti\.gemini\antigravity\brain\6d8653c8-d627-450e-a46c-85fb0d6ae5f8\scratch"
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
UDD = os.path.join(SCRATCH, "edge_profile")

for d in (OUT_ENV, OUT_MAP, OUT_UI):
    os.makedirs(d, exist_ok=True)

FREDOKA_URL = "file:///" + os.path.join(ROOT, "assets", "fonts", "Fredoka-Variable-Latin.woff2").replace("\\", "/")
NUNITO_URL = "file:///" + os.path.join(ROOT, "assets", "fonts", "Nunito-Variable-Latin.woff2").replace("\\", "/")


def render_svg_to_png(svg_path, out_png, w, h, transparent=True):
    with open(svg_path, "r", encoding="utf-8") as f:
        raw = f.read()
    bg_css = "transparent" if transparent else "#161426"
    html = (
        "<!DOCTYPE html><html><head><style>"
        f"@font-face {{ font-family: 'Fredoka'; src: url('{FREDOKA_URL}') format('woff2'); font-weight: 400 700; }}"
        f"@font-face {{ font-family: 'Nunito'; src: url('{NUNITO_URL}') format('woff2'); font-weight: 200 900; }}"
        f"html,body{{margin:0;padding:0;background:{bg_css};overflow:hidden;}}"
        f"svg{{position:fixed;left:0;top:0;width:{w}px;height:{h}px;display:block;}}"
        f"</style></head><body>{raw}</body></html>"
    )
    html_p = os.path.join(SCRATCH, "b3b_render.html")
    raw_p = os.path.join(SCRATCH, "b3b_raw.png")
    with open(html_p, "w", encoding="utf-8") as f:
        f.write(html)
    args = [
        EDGE, "--headless", "--disable-gpu", "--no-sandbox",
        "--force-device-scale-factor=1", f"--user-data-dir={UDD}",
        f"--window-size={max(w + 200, 800)},{max(h + 200, 800)}",
        f"--screenshot={raw_p}", "file:///" + html_p.replace("\\", "/"),
    ]
    if transparent:
        args.insert(5, "--default-background-color=00000000")
    res = subprocess.run(args, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(res.stderr)
    with Image.open(raw_p) as im:
        cropped = im.crop((0, 0, w, h)).convert("RGBA" if transparent else "RGB")
        cropped.save(out_png, optimize=True)


def save_backdrop_within_budget(src_png, out_png, max_kb=250):
    with Image.open(src_png) as im:
        rgb = im.convert("RGB")
        rgb.save(out_png, optimize=True, compress_level=9)
        if os.path.getsize(out_png) <= max_kb * 1024:
            return
        # Smooth MedianCut + Floyd-Steinberg converted back to 24-bit RGB for universal WebGL decoding
        for ncols in (256, 224, 180):
            q = rgb.quantize(colors=ncols, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG).convert("RGB")
            q.save(out_png, optimize=True, compress_level=9)
            if os.path.getsize(out_png) <= max_kb * 1024:
                return


def load_cell(sheet_path, col, row, fw, fh):
    with Image.open(sheet_path) as im:
        return im.convert("RGBA").crop((col * fw, row * fh, (col + 1) * fw, (row + 1) * fh))


def build_map_player_marker(out_png):
    app_cheer = load_cell(os.path.join(CHARS_DIR, "char_skin_apprentice.png"), 2, 1, 256, 256)
    # Focus tightly on head + shoulders bust
    bust = app_cheer.crop((68, 42, 184, 158)).resize((46, 46), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (72, 72), (0, 0, 0, 0))
    d = ImageDraw.Draw(canvas)
    # Teardrop pin pointer at bottom (tip at y=68)
    d.polygon([(26, 46), (46, 46), (36, 68)], fill=(244, 185, 66, 255), outline=(30, 27, 46, 255))
    # Outer golden ring + inner slate backing
    d.ellipse([10, 4, 62, 56], fill=(244, 185, 66, 255), outline=(30, 27, 46, 255), width=3)
    d.ellipse([15, 9, 57, 51], fill=(35, 32, 58, 255), outline=(201, 138, 34, 255), width=2)

    # Mask bust into inner circle
    mask = Image.new("L", (46, 46), 0)
    ImageDraw.Draw(mask).ellipse([3, 3, 43, 43], fill=255)
    bust_clipped = Image.new("RGBA", (46, 46), (0, 0, 0, 0))
    bust_clipped.paste(bust, (0, 0), mask)
    canvas.alpha_composite(bust_clipped, (13, 8))

    # Crisp rim stroke on top so circle edge stays sharp
    d.ellipse([15, 9, 57, 51], outline=(255, 216, 107, 255), width=2)
    canvas.save(out_png, optimize=True)


def build_ui_menu_mascot(out_png):
    app_cheer = load_cell(os.path.join(CHARS_DIR, "char_skin_apprentice.png"), 2, 1, 256, 256)
    piko_cheer = load_cell(os.path.join(CHARS_DIR, "comp_piko.png"), 1, 1, 128, 128)

    canvas = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
    # Soft glowing arcane aura behind protagonists
    glow = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([36, 44, 224, 228], fill=(90, 200, 250, 70))
    gd.ellipse([60, 68, 204, 212], fill=(255, 216, 107, 65))
    glow = glow.filter(ImageFilter.GaussianBlur(14))
    canvas.alpha_composite(glow, (0, 0))

    # Open glowing spellbook medallion at foreground-right (bottom)
    d = ImageDraw.Draw(canvas)
    d.ellipse([48, 198, 214, 228], fill=(22, 20, 38, 95))

    app_s = app_cheer.resize((176, 176), Image.Resampling.LANCZOS)
    piko_s = piko_cheer.resize((88, 88), Image.Resampling.LANCZOS)
    canvas.alpha_composite(piko_s, (14, 72))
    canvas.alpha_composite(app_s, (56, 36))

    # Open Spellbook resting beside Apprentice on bottom right
    bx, by = 186, 176
    d.polygon([(bx - 28, by - 8), (bx, by - 2), (bx + 28, by - 8), (bx + 24, by + 18), (bx, by + 22), (bx - 24, by + 18)],
              fill=(35, 32, 58, 255), outline=(30, 27, 46, 255))
    d.polygon([(bx - 24, by - 10), (bx, by - 4), (bx + 24, by - 10), (bx + 20, by + 13), (bx, by + 17), (bx - 20, by + 13)],
              fill=(249, 242, 225, 255), outline=(30, 27, 46, 255))
    d.line([(bx, by - 4), (bx, by + 17)], fill=(201, 180, 139, 255), width=2)
    d.line([(bx - 16, by - 2), (bx - 5, by)], fill=(90, 200, 250, 255), width=2)
    d.line([(bx + 5, by), (bx + 16, by - 2)], fill=(244, 185, 66, 255), width=2)
    canvas.save(out_png, optimize=True)


def build_illus_result_regroup(out_png):
    app_idle = load_cell(os.path.join(CHARS_DIR, "char_skin_apprentice.png"), 0, 0, 256, 256)
    piko_idle = load_cell(os.path.join(CHARS_DIR, "comp_piko.png"), 1, 0, 128, 128)

    canvas = Image.new("RGBA", (360, 200), (0, 0, 0, 0))
    # Warm golden lantern aura backdrop
    aura = Image.new("RGBA", (360, 200), (0, 0, 0, 0))
    ad = ImageDraw.Draw(aura)
    ad.ellipse([54, 16, 306, 186], fill=(244, 185, 66, 56))
    ad.ellipse([170, 58, 308, 178], fill=(255, 216, 107, 92))
    aura = aura.filter(ImageFilter.GaussianBlur(16))
    canvas.alpha_composite(aura, (0, 0))

    d = ImageDraw.Draw(canvas)
    # Curved stone/meadow campfire base
    d.ellipse([48, 152, 312, 186], fill=(54, 128, 64, 240), outline=(30, 27, 46, 255), width=3)
    d.ellipse([78, 158, 282, 182], fill=(216, 201, 166, 255), outline=(122, 107, 82, 255), width=2)

    # Actors resting gently
    canvas.alpha_composite(piko_idle.resize((74, 74), Image.Resampling.LANCZOS), (58, 68))
    canvas.alpha_composite(app_idle.resize((152, 152), Image.Resampling.LANCZOS), (104, 22))

    # Warm Meadow Arcane Lantern resting on right
    lx, ly = 266, 134
    d.line([(lx, ly - 32), (lx, ly + 22)], fill=(90, 62, 42, 255), width=4)
    d.polygon([(lx - 14, ly - 16), (lx + 14, ly - 16), (lx + 10, ly - 28), (lx - 10, ly - 28)], fill=(35, 32, 58, 255), outline=(30, 27, 46, 255))
    d.rectangle([lx - 11, ly - 16, lx + 11, ly + 10], fill=(255, 224, 130, 255), outline=(30, 27, 46, 255), width=2)
    d.ellipse([lx - 5, ly - 9, lx + 5, ly + 3], fill=(255, 253, 247, 255))
    d.rectangle([lx - 14, ly + 10, lx + 14, ly + 18], fill=(244, 185, 66, 255), outline=(30, 27, 46, 255), width=2)
    canvas.save(out_png, optimize=True)


def main():
    # 1. Export opaque backdrops from approved Batch 3A renders with size optimization
    backdrops = [
        ("bg_menu_main_concept.png", os.path.join(OUT_ENV, "bg_menu_main.png"), 250),
        ("bg_menu_main_portrait_concept.png", os.path.join(OUT_ENV, "bg_menu_main_portrait.png"), 250),
        ("map_world_numeria_concept.png", os.path.join(OUT_MAP, "map_world_numeria.png"), 250),
        ("map_world_numeria_portrait_concept.png", os.path.join(OUT_MAP, "map_world_numeria_portrait.png"), 250),
        ("bg_region_01_concept.png", os.path.join(OUT_ENV, "bg_region_01.png"), 250),
        ("bg_region_01_portrait_concept.png", os.path.join(OUT_ENV, "bg_region_01_portrait.png"), 250),
    ]
    for src_name, dst_path, budget in backdrops:
        save_backdrop_within_budget(os.path.join(B3_RENDER_DIR, src_name), dst_path, budget)
        print("Exported backdrop:", dst_path, f"{os.path.getsize(dst_path)/1024:.1f}KB")

    # 2. Copy transparent env_props_region_01 sheet cleanly
    with Image.open(os.path.join(B3_RENDER_DIR, "env_props_region_01_concept.png")) as im:
        p_out = os.path.join(OUT_ENV, "env_props_region_01.png")
        im.convert("RGBA").save(p_out, optimize=True)
        print("Exported props:", p_out, f"{os.path.getsize(p_out)/1024:.1f}KB")

    # 3. Render scalable SVG masters in assets/svg/ to transparent runtime PNGs
    svg_exports = [
        ("logo_game_title.svg", os.path.join(OUT_UI, "logo_game_title.png"), 640, 220),
        ("map_node_unlocked.svg", os.path.join(OUT_MAP, "map_node_unlocked.png"), 96, 96),
        ("map_node_cleared.svg", os.path.join(OUT_MAP, "map_node_cleared.png"), 96, 96),
        ("map_node_locked.svg", os.path.join(OUT_MAP, "map_node_locked.png"), 96, 96),
        ("map_stage_pins.svg", os.path.join(OUT_MAP, "map_stage_pins.png"), 192, 64),
        ("relic_01_unity.svg", os.path.join(OUT_UI, "relic_01_unity.png"), 128, 128),
        ("illus_result_stage_clear.svg", os.path.join(OUT_UI, "illus_result_stage_clear.png"), 420, 200),
    ]
    for svg_name, out_png, w, h in svg_exports:
        render_svg_to_png(os.path.join(SVG_PROD_DIR, svg_name), out_png, w, h, True)
        print("Exported SVG->PNG:", out_png, f"{os.path.getsize(out_png)/1024:.1f}KB")

    # 4. Build Batch 2 derived transparent runtime assets
    build_map_player_marker(os.path.join(OUT_MAP, "map_player_marker.png"))
    build_ui_menu_mascot(os.path.join(OUT_UI, "ui_menu_mascot.png"))
    build_illus_result_regroup(os.path.join(OUT_UI, "illus_result_regroup.png"))
    print("Exported derived Batch 3B PNGs cleanly!")


if __name__ == "__main__":
    main()

