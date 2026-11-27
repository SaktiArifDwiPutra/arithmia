# Math Adventure — M1 Art Production Guide & Verdant Meadows Vertical Slice

> **Phase:** M1 Preparation Blueprint  
> **Target:** Complete visual prototype for **Region 1: Verdant Meadows (`1×`)** across **EN/ID** and **Landscape/Portrait**  
> **Source of Truth:** `docs/ASSET_INVENTORY.md`, `docs/DESIGN_SYSTEM.md`, `docs/GDD.md`

---

## 1. Vertical Slice Strategy (Verdant Meadows Gate)

Before producing assets for Regions 2–10 (`Crystal Shores` through `Numeria Citadel`), M1 focuses exclusively on the **Verdant Meadows Vertical Slice (`VS-M1`)** to validate art style consistency, AI-to-production cleanup speed, SVG UI scaling, dual-language layouts, and dual-orientation framing.

### What the Vertical Slice Proves
1. **Main Menu Visual Identity** (Landscape `1280×720` + Portrait `720×1280`).
2. **World Map Visual Identity** (Interactive Numeria overview with Verdant Meadows unlocked & Regions 2–10 cleanly previewed/locked).
3. **Exploration Stage** (Verdant Meadows Village → Clearing, untimed `1×` onboarding).
4. **Challenge Stage** (Verdant Meadows Rune Arch trail, 4-choice cards, countdown, hearts).
5. **Guardian Battle** (Bramblehorn, the Moss Stag, Boss HP bar, 4 Focus Hearts, purification finale).
6. **Result & Reward Screen** (3-Star animation, Coins, `Seed of Unity` relic preview, gentle Regroup screen).
7. **EN & ID Localization + Portrait & Landscape Responsiveness** across every screen above.

**Strict Gate Rule:** Regions 2–10 do **not** enter production until Verdant Meadows passes visual, technical, and legibility validation.

---

## 2. Character Consistency Guide

### A. Main Arithmancer — `char_skin_apprentice`
- **Archetype:** Friendly young apprentice mage (~10–12 years stylized heroic chibi, `2.8` heads tall).
- **Silhouette Anchors:**
  - Soft pointed traveler hood/beret tilted slightly back to leave face clearly readable.
  - Asymmetric shoulder capelet + belted satchel holding miniature number-scrolls.
  - Tall wooden **Astrolabe Staff** crowned with a glowing rotating brass ring (`#F4B942`) and cyan crystal core (`#5AC8FA`).
- **Locked Color Palette:**
  - Tunic & Hood: Deep Arcane Indigo (`#2D3166`) with Cream Trim (`#F9F2E1`).
  - Sash, Buckles & Staff Ring: Warm Brass Gold (`#F4B942` / `#B87D14`).
  - Boots & Satchel: Chestnut Leather (`#6E4432`).
  - Ink Outline: Consistent Dark Plum (`#1E1B2E`), `3px` weight at `256×256` scale.
- **Required Facial Expressions (Readable at Gameplay Scale):**
  1. **Neutral / Focused:** Bright curious eyes, gentle confident smile (Idle).
  2. **Spellcasting:** Determined brows, slight open-mouth shout/smile as staff glows (Cast).
  3. **Encouraging / Surprised (Wrong Answer):** Brief "oops!" wide-eyed expression—never distressed or crying.
  4. **Victorious:** Closed happy-arc eyes, beaming grin, raised staff (Cheer).
- **Animation Spritesheet (`1024×512`, `4×2` of `256×256`):**
  - Row 0 (`0–3`): **Idle** (4-frame gentle breathing & floating staff ring bob, facing **Right**).
  - Row 1 (`4–5`): **Cast Spell** (2-frame forward staff thrust + glow).
  - Row 1 (`6–7`): **Celebrate** (2-frame joyful hop).

### B. Starter Companion — `comp_piko` (*Piko the Number Sprite*)
- **Silhouette:** Round buoyant golden wisp (`128×128` frame, ~`0.4×` height of Adventurer), oversized floppy wizard cap (`#2D3166` + gold star band), stubby little floating ribbon-tails, expressive bright cyan eyes (`#5AC8FA`).
- **Positioning:** Hovers slightly above and behind the Arithmancer's shoulder (`x - 68, y - 54`).
- **Animation Spritesheet (`512×256`, `4×2` of `128×128`):**
  - Row 0 (`0–3`): **Idle Float** (4-frame gentle figure-8 bob).
  - Row 1 (`4–7`): **Happy Cheer** (4-frame excited spin/sparkle burst on streaks).

---

## 3. Verdant Meadows Environment Concept (`region_01`)

All areas must share the same emerald-and-sunlit-stone visual DNA (`Sky #6EC6E8`, `Meadow #4CAF50`, `Pollen Gold #D9F99D`, `Mossy Limestone #A8B5A2`):

1. **Main Landscape & Portrait Master Backdrop (`bg_region_01`, `bg_region_01_portrait`):**
   - Distant rolling sunlit hills, white fluffy storybook clouds, cozy red-and-timber village roofs nestled on the left horizon, ancient mossy stone aqueducts on the right, and a flat wildflower-lined cobblestone path across the foreground arena.
2. **Cohesive Sub-Area Framing via Modular Props (`env_props_region_01`):**
   - **Starting Village (Menu/Map preview & Stage 1 intro):** Wooden directional signpost + cozy lantern post.
   - **Exploration Area (Stage 1):** Open sunlit meadow clearing with wildflower patches and a friendly moss-covered rune stone.
   - **Challenge Area (Stage 2):** Ancient stone rune archway lining the meadow trail with glowing directional crystal markers.
   - **Guardian Arena (Stage 3):** Circular mossy stone sanctuary ring surrounded by tall standing monoliths where Bramblehorn awaits.
   - *Efficiency Benefit:* Composing `bg_region_01` + `env_props_region_01` keeps all 3 stages unmistakably inside Verdant Meadows while giving each stage distinct visual landmarks without tripling full-screen background file sizes.

---

## 4. Guardian Design — `boss_01_bramblehorn` (*Bramblehorn, the Moss Stag*)

- **Personality:** Gentle, noble forest spirit temporarily dazed by the Discord Haze—once purified, becomes proud and serene rather than slain.
- **Silhouette & Scale:**
  - Majestic stag standing roughly **`1.6×` the Adventurer's height** inside a `320×320` frame (facing **Left**).
  - Broad leafy antlers woven with golden wildflowers and faint swirling lavender **Discord vines** (`#8B5CF6`) that visibly fade during purification.
  - Warm bark-brown and moss-green coat (`#5C4938` / `#4CAF50`) with a glowing emerald chest crest (`#74F2A8`).
- **Non-Violent Visual States (`1280×640`, `4×2` of `320×320`):**
  - Row 0 (`0–3`): **Idle** (4-frame calm breath, swaying leaves, floating Discord motes).
  - Row 1 (`4–5`): **Taking Damage / Startled** (2-frame bright cyan-gold dispel flash shaking loose Discord vines—no blood, bruises, or gore).
  - Row 1 (`6–7`): **Defeated / Purified** (2-frame serene lifted head, glowing emerald crown, Discord vines gone, offering the `Seed of Unity` relic).

---

## 5. UI Asset Production Specs (Landscape & Portrait)

All UI plates and icons are authored as **clean scalable SVG masters** (`assets/svg/*.svg`) and exported as **transparent `@2x` PNGs** (`assets/img/ui/*.png` and `assets/img/icons/*.png`) for crisp, pixel-accurate Phaser `3.90.0` `nineslice` and spritesheet rendering across Desktop Landscape (`1280×720`), Mobile Landscape (`1280×720` + safe area), and Mobile Portrait (`720×1280`).
*(Note: For Portrait World Map, `map_world_numeria_portrait` is a `720×1600` scrollable map texture rendered inside the fixed `720×1280` portrait viewport, not a separate canvas size.)*

| UI Component | Vector Construction Notes | Orientation Behavior |
| :--- | :--- | :--- |
| **`FantasyButton`** | 9-sliceable rounded plate (`radius 14px`), `3px` `#1E1B2E` border, `4px` darker bottom lip, subtle corner brass studs | Scales horizontally for EN/ID labels; `56–76px` tall in Portrait |
| **`FantasyPanel`** | 9-sliceable slate container (`#23203A`), `3px` `#F4B942` outer border, ornamental corner curls | Centered modal; switches to bottom-sheet layout (`720×380`) on Portrait World Map |
| **`AnswerCard`** | Parchment tablet (`#F9F2E1`), inner subtle border (`#D9CBA8`), faint rune corner glyphs | `240×110` (`1×4` row) in Landscape; `296×140` (`2×2` grid) in Portrait |
| **`HudBar`** | Top translucent slate ribbon (`#23203A` at `90%` alpha) + `2px` gold bottom rule | `1280×72` single row (Landscape); `720×108` two-row header (Portrait) |
| **`TimerPill`** | Pill badge + miniature vector hourglass icon (`icon_hud_controls`) | Right HUD slot; turns amber (`#F59E0B`) at `<= 15s` |
| **`HealthBar`** | Frame (`ui_health_bar`) + inner fill (`#38C172` or Boss `#E86A58`/`#F4B942`) + smooth mask | `420×30` center HUD (Landscape); `560×30` Row 2 (Portrait) |
| **`StarRatingBar`** | `icon_star_empty` socket + `icon_star_filled` overlay | `3×56px` (Landscape) / `3×64px` (Portrait) |
| **`SettingsModal`** | Built on `FantasyPanel` with BGM/SFX slider tracks, mute icons, and **Language Selector** | `640×460` (Landscape) / `640×680` (Portrait) |
| **`LanguageSelector`** | Pill toggle (`ui_lang_selector`) with clear `EN` / `ID` badges + active gold highlight | Identical tactile `48px+` hitboxes in both orientations |
| **`ProgressIndicator`** | Stage pill (`1 / 6`..`8 / 8`) + segmented/smooth progress fill | Integrated in `HudBar` left or Row 2 |
| **`WorldMapMarker`** | `map_node_unlocked` / `cleared` / `locked` + 3-state `map_stage_pins` | Larger `96×96` hitboxes work comfortably on both desktop & touch |

---

## 6. Asset Production & Validation Standards

### Directory & File Naming Conventions
- **Raw Drafts / AI Generations (Non-Shipped):** `assets/src_concept/ai/` and `assets/src_concept/svg/`
- **Validated Vector Masters:** `assets/svg/<asset_id>.svg` (all Batch 1 UI plates, icons, and `vfx_particle_spark` source vectors)
- **Phaser Runtime Raster & PNG Exports:** `assets/img/<category>/<asset_id>.png` (or `.webp` for `1280×720` / `720×1280` / `720×1600` opaque backdrops; categories: `ui/`, `icons/`, `vfx/`, `chars/`, `env/`, `map/`)
- **Audio:** `assets/audio/<asset_id>.mp3`
- **Fonts:** `assets/fonts/Fredoka-*.woff2`, `assets/fonts/Nunito-*.woff2`
- **Strict Naming Rule:** `lowercase_snake_case` matching the exact `Asset ID` in `docs/ASSET_INVENTORY.md`. Orientation variants use `_portrait` suffix; default/landscape omits suffix.

### SVG Master vs. Transparent PNG Runtime Policy
- **Scalable SVG Master Required:** All UI plates (`ui_*`), icons (`icon_*`), map vector pins (`map_node_*`, `map_stage_pins`), and `vfx_particle_spark` vector shapes.
- **Transparent PNG Export Required for Phaser Runtime:** Every 9-slice UI plate (`ui_btn_*`, `ui_panel_frame`, `ui_card_answer`, `ui_plaque_equation`, `ui_hud_bar`, `ui_timer_pill`, `ui_health_bar`, `ui_lang_selector`), every multi-frame spritesheet (`icon_hud_controls`, `icon_modes`, `vfx_particle_spark`), and single UI icons (`icon_coin`, `icon_star_*`, `icon_heart_*`) are exported at `@2x` scale (`2×` logical size) with clean alpha transparency so Phaser `3.90.0` `nineslice` and `spritesheet` loaders render identically across all browsers.
- **Self-Hosted Font Binaries:** `Fredoka` (`600`, `700`) and `Nunito` (`600`, `700`, `800`) shipped directly as `.woff2` files in `assets/fonts/` (no external Google Fonts CDN dependency).

### Technical & Compression Guidelines
1. **Transparency:** All sprites, props, icons, VFX sheets, and UI plates must have clean 100% alpha transparency—zero white/gray fringe pixels or checkerboard artifacts.
2. **Spritesheet Uniformity:** Exact pixel-aligned grids (`256×256` character cells, `128×128` companion cells, `192×192` enemy cells, `320×320` boss cells, and `@2x` `128×128` / `256×256` / `64×64` UI/VFX sheets) with consistent anchor alignment.
3. **File Size Budgets:**
   - Full-screen backdrops (`1280×720` / `720×1280`): **<= 250 KB** each (WebP q85 or quantized PNG).
   - Character/Guardian spritesheets: **<= 350 KB** each.
   - Batch 1 `@2x` UI/Icon/VFX PNGs: **<= 45 KB** each.
   - Individual BGM tracks: **<= 1.2 MB** (`128–160 kbps` MP3, seamless loop trim).
   - SFX clips: **<= 50 KB** (mono MP3, trimmed lead-in silence `< 10ms`).

### Production Validation Checklist (Required Before Marking `Production Ready`)
- [ ] Matches *Storybook Arcane Fantasy* style, `#1E1B2E` line weight, and `DESIGN_SYSTEM.md` color tokens.
- [ ] Verified clean alpha edges on both dark (`#23203A`) and light (`#F9F2E1`) test backdrops.
- [ ] Spritesheet frames aligned to exact grid dimensions without clipping limbs/effects.
- [ ] Portrait & Landscape variants checked at `1280×720`, `844×390` (mobile landscape), and `720×1280` (mobile portrait) with zero stretching.
- [ ] File size within budget and filename matches `ASSET_INVENTORY.md` `Asset ID` 1-to-1.

---

## 7. Final Batch 1 Checklist — Shared Vector UI, VFX & Typography

*Batch 1 must pass validation before Batch 2 (`char_skin_apprentice`, `comp_piko`, `enemy_discord_slime`, `boss_01_bramblehorn`, `vfx_spell_orb`) begins.*

| Asset ID | Category | Authoring Source | Runtime Export | Source / Logical Size | Runtime Export Size | Orientation Compatibility | Status | Validation Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `font_fredoka_ui` | Typography | OFL Variable Font (`400–700`) | `.woff2` | Scalable vector font | `Fredoka-Variable-Latin.woff2` (`29.0 KB`) | Shared (`L+P`) | `Production Ready` | Clear `6`/`8`/`9` digits; EN & ID Latin accents present; valid `wOF2` header |
| `font_nunito_ui` | Typography | OFL Variable Font (`200–900`) | `.woff2` | Scalable vector font | `Nunito-Variable-Latin.woff2` (`38.2 KB`) | Shared (`L+P`) | `Production Ready` | Crisp legibility at `14px–22px`; supports longer ID strings cleanly; valid `wOF2` header |
| `ui_btn_primary` | Gameplay UI | Scalable SVG (`assets/svg/`) | Transparent PNG (`assets/img/ui/`) | `280×64` | `560×128` (`@2x`, 9-slice, `7.8 KB`) | Shared (`L+P`) | `Production Ready` | 9-slice corners unstretched at `200px`–`540px` widths; `#F4B942` gold fill & `4px` bevel |
| `ui_btn_secondary` | Gameplay UI | Scalable SVG (`assets/svg/`) | Transparent PNG (`assets/img/ui/`) | `240×58` | `480×116` (`@2x`, 9-slice, `6.6 KB`) | Shared (`L+P`) | `Production Ready` | 9-slice corners unstretched across `168px`–`280px`; `#3B82C4` sapphire fill |
| `ui_panel_frame` | Gameplay UI | Scalable SVG (`assets/svg/`) | Transparent PNG (`assets/img/ui/`) | `600×420` | `1200×840` (`@2x`, 9-slice, `37.4 KB`) | Shared (`L+P`) | `Production Ready` | Filigree brass corners stay sharp at `760×500` (L) & `640×920` (P); `#23203A` interior |
| `ui_card_answer` | Gameplay UI | Scalable SVG (`assets/svg/`) | Transparent PNG (`assets/img/ui/`) | `280×130` | `560×260` (`@2x`, 9-slice, `12.6 KB`) | Shared (`240×110` L / `296×140` P) | `Production Ready` | `#F9F2E1` parchment high contrast under `#241E38` numerals; clean hover/correct/mistake tinting |
| `ui_plaque_equation` | Gameplay UI | Scalable SVG (`assets/svg/`) | Transparent PNG (`assets/img/ui/`) | `560×130` | `1120×260` (`@2x`, 9-slice, `16.7 KB`) | Shared (`520×130` L / `620×130` P) | `Production Ready` | Dark slate plaque provides high contrast for `64px`/`56px` `#FFFDF7` equations |
| `ui_hud_bar` | Gameplay UI | Scalable SVG (`assets/svg/`) | Transparent PNG (`assets/img/ui/`) | `512×114` | `1024×228` (`@2x`, 9-slice, `1.3 KB`) | Shared (`1280×72` L / `720×114` P) | `Production Ready` | Clean bottom gold trim without distortion when stretched horizontally |
| `ui_timer_pill` | Gameplay UI | Scalable SVG (`assets/svg/`) | Transparent PNG (`assets/img/ui/`) | `140×46` | `280×92` (`@2x`, `7.1 KB`) | Shared (`L+P`) | `Production Ready` | Fits `120s` / `90s` / `60s` tabular numerals cleanly; readable when tinted `#F59E0B` |
| `ui_health_bar` | Gameplay UI | Scalable SVG (`assets/svg/`) | Transparent PNG Sheet (`assets/img/ui/`) | `440×96` (`3×440×32`) | `880×192` (`3×880×64` `@2x`, `7.3 KB`) | Shared (`420×30` L / `560×30` P) | `Production Ready` | 3-row sheet (Trough, Tintable Fill, Gold Frame) aligns cleanly at `0%`–`100%` |
| `ui_lang_selector` | Gameplay UI | Scalable SVG (`assets/svg/`) | Transparent PNG Sheet (`assets/img/ui/`) | `180×96` (`2×180×48`) | `360×192` (`2×360×96` `@2x`, `14.3 KB`) | Shared (`L+P`) | `Production Ready` | 2-state sheet (`EN` active / `ID` active); minimum `48×48` per-side tap target |
| `icon_coin` | Icons | Scalable SVG (`assets/svg/`) | Transparent PNG (`assets/img/icons/`) | `64×64` | `128×128` (`@2x`, `8.0 KB`) | Shared (`L+P`) | `Production Ready` | Recognizable when scaled down to `28×28` inside `HudBar` |
| `icon_star_filled` | Icons | Scalable SVG (`assets/svg/`) | Transparent PNG (`assets/img/icons/`) | `64×64` | `128×128` (`@2x`, `4.7 KB`) | Shared (`L+P`) | `Production Ready` | Clean silhouette & `#FFD86B` gold specular highlight; zero alpha halo |
| `icon_star_empty` | Icons | Scalable SVG (`assets/svg/`) | Transparent PNG (`assets/img/icons/`) | `64×64` | `128×128` (`@2x`, `4.8 KB`) | Shared (`L+P`) | `Production Ready` | Matches `icon_star_filled` exact outer geometry for seamless overlay pop |
| `icon_heart_full` | Icons | Scalable SVG (`assets/svg/`) | Transparent PNG (`assets/img/icons/`) | `64×64` | `128×128` (`@2x`, `5.5 KB`) | Shared (`L+P`) | `Production Ready` | Crisp ruby-pink (`#FF6B7A`/`#E03E52`) Focus Heart visible at `32×32` |
| `icon_heart_broken` | Icons | Scalable SVG (`assets/svg/`) | Transparent PNG (`assets/img/icons/`) | `64×64` | `128×128` (`@2x`, `4.5 KB`) | Shared (`L+P`) | `Production Ready` | Matches `icon_heart_full` silhouette with clear depleted crack contrast |
| `icon_hud_controls` | Icons | Scalable SVG (`assets/svg/`) | Transparent PNG Sheet (`assets/img/icons/`) | `448×64` (`7×64×64`) | `896×128` (`7×128×128` `@2x`, `22.7 KB`) | Shared (`L+P`) | `Production Ready` | 7 pixel-aligned cells (`0` seam bleeds): Pause, Sound On, Muted, Gear, Close X, Padlock, Globe |
| `icon_modes` | Icons | Scalable SVG (`assets/svg/`) | Transparent PNG Sheet (`assets/img/icons/`) | `512×128` (`4×128×128`) | `1024×256` (`4×256×256` `@2x`, `40.2 KB`) | Shared (`L+P`) | `Production Ready` | 4 centered cells (`0` seam bleeds): Compass, Tome, Hourglass, Treasure Chest |
| `vfx_particle_spark` | **Visual Effect (`VFX`, not UI)** | Scalable SVG (`assets/svg/`) | Transparent PNG Sheet (`assets/img/vfx/`) | `128×32` (`4×32×32`) | `256×64` (`4×64×64` `@2x`, `11.2 KB`) | Shared (`L+P`) | `Production Ready` | 4 centered additive-friendly VFX frames (`0` seam bleeds); replaces missing `'flares'` |

---

## 8. Verdant Meadows (`VS-M1`) Remaining Batches Summary

| Batch | Asset IDs Included | Pipeline | Target | Current Status |
| :--- | :--- | :--- | :--- | :--- |
| **Batch 1: Shared Vector UI, VFX & Typography** | 19 entries listed in Section 7 above | SVG → `@2x` PNG + WOFF2 | Foundation for all screens in EN/ID & Landscape/Portrait | `Production Ready` |
| **Batch 2: Character, Companion & Enemies** | `char_skin_apprentice`, `comp_piko`, `enemy_discord_slime`, `boss_01_bramblehorn`, `vfx_spell_orb` | AI + Vector Concepts → Validated RGBA PNG Spritesheets (`assets/img/chars/`, `assets/img/vfx/`) | Consistent gameplay actors & animations | `Production Ready` (All 5 validated via `validate_batch2.py`) |
| **Batch 3: Menu, Map & Verdant Meadows** | `bg_menu_main` (`+portrait`), `logo_game_title`, `ui_menu_mascot`, `map_world_numeria` (`+portrait`), `map_node_*`, `map_stage_pins`, `map_player_marker`, `bg_region_01` (`+portrait`), `env_props_region_01`, `relic_01_unity`, `illus_result_stage_clear`, `illus_result_regroup` | Batch 3A Vector Concepts → Exported & Optimized Runtime Assets (`assets/img/{env,map,ui}/`) | Complete Menu, 10-Region World Map & Region 1 visual coverage | `Production Ready` (All 17 validated via `validate_batch3.py`) |
| **Batch 4: Core Audio Set** | `audio_bgm_menu`, `audio_bgm_adventure`, `audio_bgm_boss`, `audio_sfx_click`, `audio_sfx_correct`, `audio_sfx_wrong`, `audio_sfx_star`, `audio_sfx_win`, `audio_sfx_lose` | Procedural Orchestral Synth (`assets/src_concept/batch4_audio/`) → Validated MP3 (`assets/audio/`) | Complete soundscape for `VS-M1` | `Production Ready` (All 9 validated via `validate_batch4.py`) |

---

## 9. Batch 2 Phase 2C — Runtime Spritesheet Production Specifications & Validation

*Every Batch 2 asset has distinct, purpose-built animation frames, clean `100%` RGBA alpha transparency with zero halo artifacts, `0` seam bleeds, and verified runtime budgets via `assets/src_concept/batch2_actors/validate_batch2.py`.*

| Asset ID | Final Output Dimensions | Spritesheet Layout | Total Frames | Frame Order & Animation Names | Logical Frame Size | Alpha & Grounding Requirements | Intended Phaser Usage | Actual / Budget Size & Validation |
| :--- | :---: | :---: | :---: | :--- | :---: | :--- | :--- | :---: |
| `char_skin_apprentice` | `1024×512` | `4 cols × 2 rows` | `8` | `0–3`: `apprentice_idle` (`6 fps`, loop)<br>`4–5`: `apprentice_cast` (`10 fps`, once)<br>`6–7`: `apprentice_cheer` (`8 fps`, once/loop) | `256×256` | RGBA transparent; zero white fringe; facing **Right**; feet anchored at `y = 228` (`~89%` cell height) | `this.load.spritesheet('char_skin_apprentice', ..., { frameWidth: 256, frameHeight: 256 })` | **`208.7 KB`** / `<= 280 KB` (`PASS`, `seams=0`, `min_diff=5.38`) |
| `comp_piko` | `512×256` | `4 cols × 2 rows` | `8` | `0–3`: `piko_idle` (`6 fps`, loop)<br>`4–7`: `piko_cheer` (`10 fps`, once) | `128×128` | RGBA transparent; facing **Right**; centered floating pivot at `(64, 64)` | `this.load.spritesheet('comp_piko', ..., { frameWidth: 128, frameHeight: 128 })` | **`113.1 KB`** / `<= 120 KB` (`PASS`, `seams=0`, `min_diff=14.69`) |
| `enemy_discord_slime` | `768×384` | `4 cols × 2 rows` | `8` | `0–3`: `slime_idle` (`7 fps`, loop — squash/stretch)<br>`4–5`: `slime_hit` (`10 fps`, once)<br>`6–7`: `slime_purify` (`8 fps`, once) | `192×192` | RGBA transparent; facing **Left**; base anchored at `y = 170` (`~89%` cell height) | `this.load.spritesheet('enemy_discord_slime', ..., { frameWidth: 192, frameHeight: 192 })` | **`113.8 KB`** / `<= 160 KB` (`PASS`, `seams=0`, `min_diff=13.05`) |
| `boss_01_bramblehorn` | `1280×640` | `4 cols × 2 rows` | `8` | `0–3`: `bramblehorn_idle` (`6 fps`, loop)<br>`4–5`: `bramblehorn_hit` (`10 fps`, once — dispel flash)<br>`6–7`: `bramblehorn_purified` (`6 fps`, loop — vines cleared) | `320×320` | RGBA transparent; head & chest crystal facing **Left**; hooves anchored at `y = 288` (`90%` cell height) | `this.load.spritesheet('boss_01_bramblehorn', ..., { frameWidth: 320, frameHeight: 320 })` | **`306.9 KB`** / `<= 350 KB` (`PASS`, `seams=0`, `min_diff=6.08`) |
| `vfx_spell_orb` | `256×64` | `4 cols × 1 row` | `4` | `0–3`: `spell_orb_fly` (`14 fps`, loop — rotating golden rune ring + pulsing tail) | `64×64` | RGBA transparent; flying **Right**; orb core centered at `(44, 32)` | `this.load.spritesheet('vfx_spell_orb', ..., { frameWidth: 64, frameHeight: 64 })` | **`13.1 KB`** / `<= 35 KB` (`PASS`, `seams=0`, `min_diff=14.60`) |

---

## 10. Batch 3B — Menu, World Map & Verdant Meadows Production Specifications & Validation

*All 17 Batch 3B assets follow the approved Batch 3A concepts in `assets/src_concept/batch3_world/`, pass clean-alpha & `0` seam validation via `assets/src_concept/batch3_world/validate_batch3.py`, and stay comfortably below file-size budgets.*

| Asset ID | Runtime Output | Orientation / Canvas | Actual / Max Budget | Safe Zones, Anchors & Validation Status |
| :--- | :--- | :---: | :---: | :--- |
| `bg_menu_main` | `assets/img/env/bg_menu_main.png` | `1280×720` (Landscape) | **`64.0 KB`** / `<= 250 KB` | **`PASS`** — Logo safe box `x: 60–640, y: 36–240`; Citadel visible `x: 420–780`; Right Menu Panel calm backdrop `x: 780–1240` |
| `bg_menu_main_portrait` | `assets/img/env/bg_menu_main_portrait.png` | `720×1280` (Portrait) | **`100.9 KB`** / `<= 250 KB` | **`PASS`** — Top Safe Area + Logo `y: 44–270`; Citadel `y: 160–400`; Protagonist cliff `y: 540–625`; Dark-emerald button zone `y: 620–1240` |
| `logo_game_title` | `assets/img/ui/logo_game_title.png` | `640×220` (Shared) | **`31.1 KB`** / `<= 120 KB` | **`PASS`** — SVG master `assets/svg/logo_game_title.svg`; uncluttered parchment ribbon ready for localized EN/ID Phaser subtitle |
| `ui_menu_mascot` | `assets/img/ui/ui_menu_mascot.png` | `256×256` (Shared) | **`59.6 KB`** / `<= 90 KB` | **`PASS`** — Apprentice & Piko cheer vignette with glowing spellbook & `100%` clean transparent alpha corners |
| `map_world_numeria` | `assets/img/map/map_world_numeria.png` | `1280×720` (Landscape) | **`107.9 KB`** / `<= 250 KB` | **`PASS`** — All 10 connected biomes (`1→10`), clear top HUD strip (`0–72px`), bottom-right drawer zone (`x > 920, y > 475`) |
| `map_world_numeria_portrait` | `assets/img/map/map_world_numeria_portrait.png` | `720×1600` (`720×1280` viewport) | **`166.5 KB`** / `<= 250 KB` | **`PASS`** — Vertical S-curve ascending path (`1→10`), scrollable inside `720×1280` viewport |
| `map_node_unlocked` / `cleared` / `locked` | `assets/img/map/map_node_{unlocked,cleared,locked}.png` | `96×96` each | **`10.0 / 13.0 / 6.0 KB`** / `<= 25 KB` | **`PASS`** — SVG masters in `assets/svg/`; `corner_a=0`, clear emerald / crowned-gold / chained-slate silhouettes |
| `map_stage_pins` | `assets/img/map/map_stage_pins.png` | `192×64` (`3×64×64`) | **`5.7 KB`** / `<= 30 KB` | **`PASS`** — SVG master `assets/svg/map_stage_pins.svg`; `0` seam bleed across Scroll / Crossed Sparks / Horned Crown |
| `map_player_marker` | `assets/img/map/map_player_marker.png` | `72×72` (Shared) | **`3.7 KB`** / `<= 20 KB` | **`PASS`** — Crisp Apprentice bust token in golden pointer pin (`tip y = 68`) |
| `bg_region_01` | `assets/img/env/bg_region_01.png` | `1280×720` (Landscape) | **`62.4 KB`** / `<= 250 KB` | **`PASS`** — Clear combat ground `y: 440–545`, Equation Plaque sky zone, calm meadow tray below `y: 545` |
| `bg_region_01_portrait` | `assets/img/env/bg_region_01_portrait.png` | `720×1280` (Portrait) | **`46.5 KB`** / `<= 250 KB` | **`PASS`** — Elevated ground arena `y: 420–486`, shaded lower backdrop `y: 486–1280` behind Plaque + `2×2` grid |
| `env_props_region_01` | `assets/img/env/env_props_region_01.png` | `512×256` (`2×2` of `256×128`) | **`17.2 KB`** / `<= 180 KB` | **`PASS`** — `seams=0`; Signpost, Wildflower Patch, Mossy Gate Arch, Rune Standing Monolith |
| `relic_01_unity` | `assets/img/ui/relic_01_unity.png` | `128×128` (Shared) | **`22.6 KB`** / `<= 45 KB` | **`PASS`** — SVG master `assets/svg/relic_01_unity.svg`; Prime Seed of Unity emblem |
| `illus_result_stage_clear` | `assets/img/ui/illus_result_stage_clear.png` | `420×200` (Shared) | **`44.9 KB`** / `<= 120 KB` | **`PASS`** — SVG master `assets/svg/illus_result_stage_clear.svg`; matches `ASSET_INVENTORY.md` §11 1-to-1 |
| `illus_result_regroup` | `assets/img/ui/illus_result_regroup.png` | `360×200` (Shared) | **`54.5 KB`** / `<= 120 KB` | **`PASS`** — Warm meadow lantern regroup vignette with Apprentice & Piko (`corner_a=0`) |

---

## 11. Batch 4 — Core Audio Set Specifications & Validation

*All 9 Batch 4 MP3 assets (`3` seamless BGM loops + `6` trimmed SFX clips) live in `assets/audio/` alongside intact legacy files, generated via `assets/src_concept/batch4_audio/build_batch4_audio.py` and verified via `assets/src_concept/batch4_audio/validate_batch4.py`.*

| Asset ID | Runtime Output | Channels / Sample Rate | Duration | Actual / Budget Size | Loop Seam / Onset & Usage |
| :--- | :--- | :---: | :---: | :---: | :--- |
| `audio_bgm_menu` | `assets/audio/audio_bgm_menu.mp3` | Stereo `44.1 kHz` | `65.45s` | **`791.0 KB`** / `< 1.2 MB` | **`PASS`** — Circular stereo reverb loop (`3/4`, `88 BPM`) for `MainMenuScene` & `WorldMapScene` |
| `audio_bgm_adventure` | `assets/audio/audio_bgm_adventure.mp3` | Stereo `44.1 kHz` | `77.14s` | **`951.4 KB`** / `< 1.2 MB` | **`PASS`** — Circular loop (`4/4`, `112 BPM`) for `Adventure`, `Practice`, & `TimeAttack` |
| `audio_bgm_boss` | `assets/audio/audio_bgm_boss.mp3` | Stereo `44.1 kHz` | `60.00s` | **`1002.1 KB`** / `< 1.2 MB` | **`PASS`** — Circular loop (`4/4`, `128 BPM`) for Guardian Stage 3 encounters |
| `audio_sfx_click` | `assets/audio/audio_sfx_click.mp3` | Mono `44.1 kHz` | `0.14s` | **`1.7 KB`** / `< 30 KB` | **`PASS`** — Crisp rune click for `FantasyButton` & UI toggles |
| `audio_sfx_correct` | `assets/audio/audio_sfx_correct.mp3` | Mono `44.1 kHz` | `0.50s` | **`4.7 KB`** / `< 50 KB` | **`PASS`** — Ascending harp/bell sparkle on correct math spell cast |
| `audio_sfx_wrong` | `assets/audio/audio_sfx_wrong.mp3` | Mono `44.1 kHz` | `0.42s` | **`3.1 KB`** / `< 50 KB` | **`PASS`** — Gentle non-jarring woodwind fizzle on incorrect answer |
| `audio_sfx_star` | `assets/audio/audio_sfx_star.mp3` | Mono `44.1 kHz` | `0.52s` | **`4.1 KB`** / `< 50 KB` | **`PASS`** — Pure ascending bell chime for `StarRatingBar` reveal |
| `audio_sfx_win` | `assets/audio/audio_sfx_win.mp3` | Stereo `44.1 kHz` | `2.45s` | **`27.9 KB`** / `< 150 KB` | **`PASS`** — Brass & glockenspiel victory fanfare for `ResultScene` |
| `audio_sfx_lose` | `assets/audio/audio_sfx_lose.mp3` | Stereo `44.1 kHz` | `1.75s` | **`23.6 KB`** / `< 120 KB` | **`PASS`** — Encouraging flute & harp regroup resolution for `ResultScene` |

