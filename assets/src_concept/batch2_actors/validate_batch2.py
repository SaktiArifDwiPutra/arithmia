import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = r"C:\laragon\www\Aritmatika-LaukHitam"
PREVIEW_DIR = os.path.join(ROOT, "assets", "src_concept", "batch2_actors", "previews")
os.makedirs(PREVIEW_DIR, exist_ok=True)

SPECS = [
    {
        "id": "char_skin_apprentice",
        "path": os.path.join(ROOT, "assets", "img", "chars", "char_skin_apprentice.png"),
        "size": (1024, 512),
        "cols": 4,
        "rows": 2,
        "fw": 256,
        "fh": 256,
        "max_kb": 280,
        "labels": [
            "0: idle_1", "1: idle_2", "2: idle_3", "3: idle_4",
            "4: cast_1", "5: cast_2", "6: cheer_1", "7: cheer_2",
        ],
    },
    {
        "id": "comp_piko",
        "path": os.path.join(ROOT, "assets", "img", "chars", "comp_piko.png"),
        "size": (512, 256),
        "cols": 4,
        "rows": 2,
        "fw": 128,
        "fh": 128,
        "max_kb": 120,
        "labels": [
            "0: idle_1", "1: idle_2", "2: idle_3", "3: idle_4",
            "4: cheer_1", "5: cheer_2", "6: cheer_3", "7: cheer_4",
        ],
    },
    {
        "id": "enemy_discord_slime",
        "path": os.path.join(ROOT, "assets", "img", "chars", "enemy_discord_slime.png"),
        "size": (768, 384),
        "cols": 4,
        "rows": 2,
        "fw": 192,
        "fh": 192,
        "max_kb": 160,
        "labels": [
            "0: idle_1", "1: idle_2", "2: idle_3", "3: idle_4",
            "4: hit_1", "5: hit_2", "6: purify_1", "7: purify_2",
        ],
    },
    {
        "id": "boss_01_bramblehorn",
        "path": os.path.join(ROOT, "assets", "img", "chars", "boss_01_bramblehorn.png"),
        "size": (1280, 640),
        "cols": 4,
        "rows": 2,
        "fw": 320,
        "fh": 320,
        "max_kb": 350,
        "labels": [
            "0: idle_1", "1: idle_2", "2: idle_3", "3: idle_4",
            "4: hit_1", "5: hit_2", "6: purified_1", "7: purified_2",
        ],
    },
    {
        "id": "vfx_spell_orb",
        "path": os.path.join(ROOT, "assets", "img", "vfx", "vfx_spell_orb.png"),
        "size": (256, 64),
        "cols": 4,
        "rows": 1,
        "fw": 64,
        "fh": 64,
        "max_kb": 35,
        "labels": [
            "0: fly_1", "1: fly_2", "2: fly_3", "3: fly_4",
        ],
    },
]


def load_font(size, bold=False):
    candidates = [
        r"C:\Windows\Fonts\segoeui" + ("b" if bold else "") + ".ttf",
        r"C:\Windows\Fonts\arial" + ("bd" if bold else "") + ".ttf",
    ]
    for p in candidates:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def build_preview_sheet(spec, im):
    cols, rows, fw, fh = spec["cols"], spec["rows"], spec["fw"], spec["fh"]
    # Scale display cells for comfortable visual inspection (especially 64x64 VFX -> 192x192)
    disp_scale = 3 if fw <= 64 else (2 if fw <= 128 else 1)
    dw, dh = fw * disp_scale, fh * disp_scale
    pad = 20
    header_h = 54
    label_h = 28
    W = pad * 2 + cols * dw + (cols - 1) * 14
    H = header_h + pad + rows * (dh + label_h) + (rows - 1) * 16 + pad

    canvas = Image.new("RGBA", (W, H), (22, 20, 38, 255))
    draw = ImageDraw.Draw(canvas)
    f_h1 = load_font(18, bold=True)
    f_lbl = load_font(13, bold=True)

    draw.rectangle([0, 0, W, header_h], fill=(35, 32, 58, 255))
    draw.line([0, header_h, W, header_h], fill=(244, 185, 66, 255), width=2)
    kb = os.path.getsize(spec["path"]) / 1024.0
    draw.text((16, 15), f"{spec['id']}  |  {spec['size'][0]}x{spec['size'][1]} ({cols}x{rows} of {fw}x{fh})  |  {kb:.1f} KB", fill=(255, 216, 107, 255), font=f_h1)

    for idx in range(cols * rows):
        r = idx // cols
        c = idx % cols
        x0 = pad + c * (dw + 14)
        y0 = header_h + pad + r * (dh + label_h + 16)

        # Split background: left half dark slate (#23203A), right half parchment (#F9F2E1) to inspect alpha halos
        draw.rectangle([x0, y0, x0 + dw // 2, y0 + dh], fill=(35, 32, 58, 255))
        draw.rectangle([x0 + dw // 2, y0, x0 + dw, y0 + dh], fill=(249, 242, 225, 255))
        draw.rectangle([x0, y0, x0 + dw, y0 + dh], outline=(244, 185, 66, 255), width=2)
        # Anchor guideline at ~89% cell height
        ay = y0 + int(dh * 0.89)
        draw.line([x0 + 4, ay, x0 + dw - 4, ay], fill=(90, 200, 250, 140), width=1)

        cell = im.crop((c * fw, r * fh, (c + 1) * fw, (r + 1) * fh))
        if disp_scale > 1:
            cell = cell.resize((dw, dh), Image.Resampling.NEAREST)
        canvas.alpha_composite(cell, (x0, y0))

        draw.text((x0 + 4, y0 + dh + 5), spec["labels"][idx], fill=(255, 253, 247, 255), font=f_lbl)

    out_prev = os.path.join(PREVIEW_DIR, f"preview_{spec['id']}.png")
    canvas.save(out_prev, format="PNG", optimize=True)
    return out_prev


def validate_all():
    all_ok = True
    for spec in SPECS:
        sid = spec["id"]
        path = spec["path"]
        if not os.path.exists(path):
            print(f"[FAIL] {sid}: missing file {path}")
            all_ok = False
            continue

        im = Image.open(path)
        kb = os.path.getsize(path) / 1024.0
        errors = []

        if im.size != spec["size"]:
            errors.append(f"size {im.size} != expected {spec['size']}")
        if im.mode != "RGBA":
            errors.append(f"mode {im.mode} != RGBA")
        if kb > spec["max_kb"]:
            errors.append(f"size {kb:.1f} KB > budget {spec['max_kb']} KB")

        arr = np.array(im.convert("RGBA"))
        cols, rows, fw, fh = spec["cols"], spec["rows"], spec["fw"], spec["fh"]

        # Seam bleed check on internal dividers
        seam_hits = 0
        for c in range(1, cols):
            x = c * fw
            if np.any(arr[:, x, 3] > 20) and np.any(arr[:, x - 1, 3] > 20):
                # True continuous bleed across seam
                both = (arr[:, x, 3] > 20) & (arr[:, x - 1, 3] > 20)
                if np.any(both):
                    seam_hits += int(np.sum(both))
        for r in range(1, rows):
            y = r * fh
            both = (arr[y, :, 3] > 20) & (arr[y - 1, :, 3] > 20)
            if np.any(both):
                seam_hits += int(np.sum(both))
        if seam_hits > 0:
            errors.append(f"seam_bleed_pixels={seam_hits}")

        # Per-frame checks: non-empty, corner alpha == 0, genuine frame deltas
        frame_arrays = []
        bboxes = []
        for idx in range(cols * rows):
            r = idx // cols
            c = idx % cols
            cell = arr[r * fh:(r + 1) * fh, c * fw:(c + 1) * fw]
            alpha = cell[:, :, 3]
            if not np.any(alpha > 20):
                errors.append(f"frame {idx} is empty")
            # Check all 4 cell corners transparent
            for cy, cx in [(0, 0), (0, fw - 1), (fh - 1, 0), (fh - 1, fw - 1)]:
                if alpha[cy, cx] > 0:
                    errors.append(f"frame {idx} corner ({cx},{cy}) alpha={alpha[cy,cx]} != 0")
            ys, xs = np.where(alpha > 20)
            if len(xs):
                bboxes.append((int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())))
            frame_arrays.append(cell.astype(np.float32))

        min_diff = min(
            float(np.mean(np.abs(frame_arrays[i] - frame_arrays[i + 1])))
            for i in range(len(frame_arrays) - 1)
        )
        if min_diff < 0.25:
            errors.append(f"static duplicate suspected: min adjacent frame diff={min_diff:.3f}")

        prev_path = build_preview_sheet(spec, im.convert("RGBA"))
        status = "PASS" if not errors else "FAIL"
        if errors:
            all_ok = False
        print(f"[{status}] {sid:<22} | {im.size} | {kb:5.1f}/{spec['max_kb']} KB | frames={cols*rows} | min_diff={min_diff:.2f} | seams={seam_hits} | preview={os.path.basename(prev_path)}")
        if errors:
            for e in errors:
                print(f"       -> {e}")

    sys.exit(0 if all_ok else 1)


if __name__ == "__main__":
    validate_all()

