import os
import re
from PIL import Image, ImageDraw, ImageFont

ROOT = r"C:\laragon\www\Aritmatika-LaukHitam"

ASSETS = [
    # (asset_id, rel_path, expected_size, max_kb, check_alpha_corners, grid_dims)
    ("bg_menu_main", "assets/img/env/bg_menu_main.png", (1280, 720), 250.0, False, None),
    ("bg_menu_main_portrait", "assets/img/env/bg_menu_main_portrait.png", (720, 1280), 250.0, False, None),
    ("bg_region_01", "assets/img/env/bg_region_01.png", (1280, 720), 250.0, False, None),
    ("bg_region_01_portrait", "assets/img/env/bg_region_01_portrait.png", (720, 1280), 250.0, False, None),
    ("env_props_region_01", "assets/img/env/env_props_region_01.png", (512, 256), 180.0, True, (2, 2, 256, 128)),
    ("map_world_numeria", "assets/img/map/map_world_numeria.png", (1280, 720), 250.0, False, None),
    ("map_world_numeria_portrait", "assets/img/map/map_world_numeria_portrait.png", (720, 1600), 250.0, False, None),
    ("map_node_unlocked", "assets/img/map/map_node_unlocked.png", (96, 96), 25.0, True, None),
    ("map_node_cleared", "assets/img/map/map_node_cleared.png", (96, 96), 25.0, True, None),
    ("map_node_locked", "assets/img/map/map_node_locked.png", (96, 96), 25.0, True, None),
    ("map_stage_pins", "assets/img/map/map_stage_pins.png", (192, 64), 30.0, True, (3, 1, 64, 64)),
    ("map_player_marker", "assets/img/map/map_player_marker.png", (72, 72), 20.0, True, None),
    ("logo_game_title", "assets/img/ui/logo_game_title.png", (640, 220), 120.0, True, None),
    ("ui_menu_mascot", "assets/img/ui/ui_menu_mascot.png", (256, 256), 90.0, True, None),
    ("relic_01_unity", "assets/img/ui/relic_01_unity.png", (128, 128), 45.0, True, None),
    ("illus_result_stage_clear", "assets/img/ui/illus_result_stage_clear.png", (420, 200), 120.0, True, None),
    ("illus_result_regroup", "assets/img/ui/illus_result_regroup.png", (360, 200), 120.0, True, None),
]


def check_seams(im, cols, rows, fw, fh):
    px = im.load()
    seams = 0
    for c in range(1, cols):
        x = c * fw
        for y in range(im.height):
            if px[x - 1, y][3] > 20 and px[x, y][3] > 20:
                seams += 1
    for r in range(1, rows):
        y = r * fh
        for x in range(im.width):
            if px[x, y - 1][3] > 20 and px[x, y][3] > 20:
                seams += 1
    return seams


def build_proof_sheet():
    # Create clean dark + parchment visual proof sheet for transparent Batch 3B runtime items
    sheet = Image.new("RGBA", (1120, 740), (22, 20, 38, 255))
    d = ImageDraw.Draw(sheet)
    try:
        fnt = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 16)
    except Exception:
        fnt = ImageFont.load_default()

    # Left half: Dark Slate (#23203A), Right half: Parchment (#F9F2E1)
    d.rectangle([20, 50, 548, 718], fill=(35, 32, 58, 255), outline=(244, 185, 66, 255), width=2)
    d.rectangle([572, 50, 1100, 718], fill=(249, 242, 225, 255), outline=(30, 27, 46, 255), width=2)
    d.text((28, 18), "BATCH 3B TRANSPARENT EXPORTS — DARK & LIGHT BACKDROP ALPHA PROOF", font=fnt, fill=(255, 216, 107, 255))

    def stamp_both(im_path, x_off, y_off, max_w=None):
        with Image.open(os.path.join(ROOT, im_path)) as raw:
            im = raw.convert("RGBA")
            if max_w and im.width > max_w:
                nh = int(im.height * (max_w / im.width))
                im = im.resize((max_w, nh), Image.Resampling.LANCZOS)
            sheet.alpha_composite(im, (20 + x_off, y_off))
            sheet.alpha_composite(im, (572 + x_off, y_off))

    stamp_both("assets/img/ui/logo_game_title.png", 18, 66, 480)
    stamp_both("assets/img/map/map_node_unlocked.png", 20, 248)
    stamp_both("assets/img/map/map_node_cleared.png", 128, 248)
    stamp_both("assets/img/map/map_node_locked.png", 236, 248)
    stamp_both("assets/img/map/map_player_marker.png", 344, 260)
    stamp_both("assets/img/map/map_stage_pins.png", 20, 356)
    stamp_both("assets/img/ui/relic_01_unity.png", 240, 344)
    stamp_both("assets/img/ui/ui_menu_mascot.png", 20, 456, 210)
    stamp_both("assets/img/ui/illus_result_stage_clear.png", 248, 444, 260)
    stamp_both("assets/img/ui/illus_result_regroup.png", 248, 578, 240)

    out_proof = os.path.join(ROOT, "assets", "src_concept", "batch3_world", "previews", "batch3b_assets_proof.png")
    sheet.save(out_proof, optimize=True)
    print("Saved proof sheet:", out_proof)


def main():
    failures = 0
    for aid, rel, exp_sz, max_kb, check_alpha, grid in ASSETS:
        p = os.path.join(ROOT, rel)
        if not os.path.exists(p):
            print(f"[FAIL] {aid}: missing {rel}")
            failures += 1
            continue
        kb = os.path.getsize(p) / 1024.0
        with Image.open(p) as im:
            sz = im.size
            mode = im.mode
            rgba = im.convert("RGBA") if check_alpha else None
            corner_max_a = 0
            if rgba:
                px = rgba.load()
                corner_max_a = max(
                    px[0, 0][3], px[rgba.width - 1, 0][3],
                    px[0, rgba.height - 1][3], px[rgba.width - 1, rgba.height - 1][3]
                )
            seams = check_seams(rgba, *grid) if (rgba and grid) else 0
            ok = (sz == exp_sz) and (kb <= max_kb) and (not check_alpha or mode == "RGBA") and (corner_max_a == 0) and (seams == 0)
            status = "PASS" if ok else "FAIL"
            if not ok:
                failures += 1
            print(f"[{status}] {aid}: {sz} | {mode} | {kb:.1f}/{max_kb:.0f}KB | corner_a={corner_max_a} | seams={seams}")

    build_proof_sheet()
    with open(os.path.join(ROOT, "docs", "ASSET_INVENTORY.md"), encoding="utf-8") as fh:
        inv_txt = fh.read()
    ready = [a[0] for a in ASSETS if re.search(rf"\|\s*`{a[0]}`[^\n]*Production Ready", inv_txt)]
    missing_ready = [a[0] for a in ASSETS if a[0] not in ready]
    print(f"Docs ASSET_INVENTORY Production Ready: {len(ready)}/{len(ASSETS)} | Missing: {missing_ready}")
    if missing_ready:
        failures += len(missing_ready)
    print(f"Total Batch 3B checks: {len(ASSETS)} | Failures: {failures}")
    if failures:
        raise SystemExit(1)


if __name__ == "__main__":
    main()

