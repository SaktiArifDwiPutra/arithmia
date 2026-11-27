import os
import re
from PIL import Image

ROOT = r"C:\laragon\www\Aritmatika-LaukHitam"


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


def main():
    failures = 0
    checks = []

    # Regions 02..10 backdrops + Finale L/P
    for i in range(2, 11):
        checks.append((f"bg_region_{i:02d}", f"assets/img/env/bg_region_{i:02d}.png", (1280, 720), 250.0, False, None))
        checks.append((f"bg_region_{i:02d}_portrait", f"assets/img/env/bg_region_{i:02d}_portrait.png", (720, 1280), 250.0, False, None))
    checks.append(("illus_result_kingdom_win", "assets/img/ui/illus_result_kingdom_win.png", (1280, 720), 250.0, False, None))
    checks.append(("illus_result_kingdom_win_portrait", "assets/img/ui/illus_result_kingdom_win_portrait.png", (720, 1280), 250.0, False, None))

    # Guardians 02..10
    boss_names = [
        "boss_02_coralia", "boss_03_ignisprout", "boss_04_glacius",
        "boss_05_solankh", "boss_06_umbramoth", "boss_07_pyroclast",
        "boss_08_aetherion", "boss_09_nyxara", "boss_10_archon_null",
    ]
    for bn in boss_names:
        checks.append((bn, f"assets/img/chars/{bn}.png", (1280, 640), 350.0, True, (4, 2, 320, 320)))

    # 2 regular enemies + relics sheet
    checks.append(("enemy_rune_construct", "assets/img/chars/enemy_rune_construct.png", (768, 384), 160.0, True, (4, 2, 192, 192)))
    checks.append(("enemy_astral_wisp", "assets/img/chars/enemy_astral_wisp.png", (768, 384), 160.0, True, (4, 2, 192, 192)))
    checks.append(("relic_set_02_10", "assets/img/ui/relic_set_02_10.png", (640, 256), 120.0, True, (5, 2, 128, 128)))

    for aid, rel, exp_sz, max_kb, is_rgba, grid in checks:
        p = os.path.join(ROOT, rel)
        if not os.path.exists(p):
            print(f"[FAIL] {aid}: missing {rel}")
            failures += 1
            continue
        kb = os.path.getsize(p) / 1024.0
        with Image.open(p) as im:
            seams = check_seams(im.convert("RGBA"), *grid) if (is_rgba and grid) else 0
            ok = (im.size == exp_sz) and (kb <= max_kb) and (not is_rgba or im.mode == "RGBA") and (seams == 0)
            if not ok:
                failures += 1
            print(f"[{'PASS' if ok else 'FAIL'}] {aid}: {im.size} | {im.mode} | {kb:.1f}/{max_kb:.0f}KB | seams={seams}")

    print(f"Total M4 Asset Checks: {len(checks)} | Failures: {failures}")
    if failures:
        raise SystemExit(1)


if __name__ == "__main__":
    main()

