import os
from PIL import Image
import soundfile as sf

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
    img_checks = [
        ("char_skin_coral", "assets/img/chars/char_skin_coral.png", (1024, 512), 280.0, (4, 2, 256, 256)),
        ("char_skin_ember", "assets/img/chars/char_skin_ember.png", (1024, 512), 280.0, (4, 2, 256, 256)),
        ("char_skin_archmage", "assets/img/chars/char_skin_archmage.png", (1024, 512), 280.0, (4, 2, 256, 256)),
        ("comp_lumi", "assets/img/chars/comp_lumi.png", (512, 256), 120.0, (4, 2, 128, 128)),
        ("comp_pip", "assets/img/chars/comp_pip.png", (512, 256), 120.0, (4, 2, 128, 128)),
        ("comp_astrel", "assets/img/chars/comp_astrel.png", (512, 256), 120.0, (4, 2, 128, 128)),
        ("ach_badge_locked", "assets/img/ui/ach_badge_locked.png", (192, 192), 45.0, None),
        ("ach_icons_sheet", "assets/img/ui/ach_icons_sheet.png", (384, 288), 90.0, (4, 3, 96, 96)),
    ]

    for aid, rel, sz, max_kb, grid in img_checks:
        p = os.path.join(ROOT, rel)
        kb = os.path.getsize(p) / 1024.0
        with Image.open(p) as im:
            seams = check_seams(im.convert("RGBA"), *grid) if grid else 0
            ok = (im.size == sz) and (kb <= max_kb) and (im.mode == "RGBA") and (seams == 0)
            if not ok:
                failures += 1
            print(f"[{'PASS' if ok else 'FAIL'}] {aid}: {im.size} | {kb:.1f}/{max_kb:.0f}KB | seams={seams}")

    ap = os.path.join(ROOT, "assets/audio/audio_sfx_unlock.mp3")
    akb = os.path.getsize(ap) / 1024.0
    data, sr = sf.read(ap)
    dur = len(data) / float(sr)
    aok = (akb <= 80.0) and (0.8 <= dur <= 1.6)
    if not aok:
        failures += 1
    print(f"[{'PASS' if aok else 'FAIL'}] audio_sfx_unlock: {dur:.2f}s | {akb:.1f}/80KB")
    print(f"Total M6 checks: 9 | Failures: {failures}")
    if failures:
        raise SystemExit(1)


if __name__ == "__main__":
    main()

