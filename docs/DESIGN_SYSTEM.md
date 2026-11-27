# Math Adventure: The Lost Kingdom of Numbers — Visual Design System

> **Phase:** M0 Finalized Blueprint & M1 Preparation  
> **Companion Documents:** `docs/GDD.md`, `docs/ASSET_INVENTORY.md`, `docs/M1_PRODUCTION_GUIDE.md`  
> **Target Token Module (M1):** `src/config/theme.tokens.js`

---

## 1. Art Direction & Visual Identity

### Creative Pillar: *"Storybook Arcane Fantasy"*
The visual identity replaces the flat prototype UI with a warm, tactile, luminous **2D casual fantasy adventure** aesthetic built across two complementary asset pipelines:
- **AI-Assisted Raster Illustrations:** Characters, Companions, Guardians, 10 Environments, World Map, Relics, and Result Illustrations—curated for unified silhouette, lighting, and `#1E1B2E` ink contours.
- **SVG / Vector UI Kit:** Buttons, Panels, Frames, Answer Card plates, HUD strips, Progress/Health bars, and core HUD icons—ensuring razor-sharp scaling across Desktop Landscape, Mobile Landscape, and Mobile Portrait.

### Visual Hierarchy & Anti-Patterns
- **Hierarchy Rule:** Atmospheric environments sit behind a subtle contrast-controlled play stage so **Equations**, **4 Answer Rune Cards**, **Characters**, and **Guardians** always command immediate focus.
- **Forbidden Anti-Patterns:**
  - Plain HTML buttons, flat unstyled boxes, or system fallback fonts.
  - Mixing pixel art, photorealism, and glossy vectors in the same scene.
  - Harsh pure-black (`#000000`) overlays or neon-red (`#FF0000`) error flashes.
  - Shipping raw, uncurated AI concept outputs directly into production scenes.

---

## 2. Color Palette & Design Tokens

### A. Core Brand & Surface Tokens
| Token Name | Hex | RGB / Alpha | Usage |
| :--- | :--- | :--- | :--- |
| `color.bg.canvas` | `#161426` | `rgb(22, 20, 38)` | Deep backdrop & safe-area bleed |
| `color.surface.slate` | `#23203A` | `rgb(35, 32, 58)` | Primary modal & HUD backing panels |
| `color.surface.slateLight` | `#322E52` | `rgb(50, 46, 82)` | Elevated cards, tabs, nested containers |
| `color.surface.parchment` | `#F9F2E1` | `rgb(249, 242, 225)` | Answer Rune Cards & Codex reading sheets |
| `color.surface.parchmentHover` | `#FFF9EC` | `rgb(255, 249, 236)` | Hovered Answer Rune Card |
| `color.border.gold` | `#F4B942` | `rgb(244, 185, 66)` | Primary ornate panel borders, active tabs, star accents |
| `color.border.goldDark` | `#B87D14` | `rgb(184, 125, 20)` | Bevel shadow on gold trim & buttons |
| `color.border.ink` | `#1E1B2E` | `rgb(30, 27, 46)` | Outer crisp stroke on UI elements & character outlines |

### B. Typography & Semantic Feedback Tokens
| Token Name | Hex | Usage |
| :--- | :--- | :--- |
| `color.text.light` | `#FFFDF7` | Primary text on dark slate panels & HUD |
| `color.text.muted` | `#C5BFE0` | Secondary subtitles, unlock hints, locked states |
| `color.text.ink` | `#241E38` | Numerals & labels on Parchment Rune Cards |
| `color.text.gold` | `#FFD86B` | Titles, combo multipliers, coin counters |
| `color.feedback.success` | `#38C172` | Correct cast flash, cleared badge, mastery tier |
| `color.feedback.successGlow` | `#74F2A8` | Spell orb & victory aura |
| `color.feedback.warning` | `#F59E0B` | Low timer pulse (`<= 15s`), low-heart warning |
| `color.feedback.mistake` | `#E86A58` | Gentle coral-amber shake on wrong answer |
| `color.feedback.heart` | `#FF6B7A` / `#E03E52` | Focus Heart fill (`icon_heart_full`), visually distinct from `#E86A58` mistake feedback |
| `color.feedback.arcane` | `#5AC8FA` | Numerical Magic beams, Array Helper gems |

### C. Interactive Action Tokens
| Token Name | Fill | Border / Bottom Bevel | Text | Usage |
| :--- | :--- | :--- | :--- | :--- |
| `btn.primary` | `#F4B942` → `#E0961F` | `#8F5B09` | `#241E38` | Play / Adventure / Next Stage / Confirm |
| `btn.secondary` | `#3B82C4` → `#296098` | `#1B3F66` | `#FFFDF7` | Practice / World Map / Navigation |
| `btn.accent` | `#7C5CBF` → `#5A3E99` | `#3B266B` | `#FFFDF7` | Time Attack / Collection / Arcane actions |
| `btn.danger` | `#D9534F` → `#B53834` | `#7A211F` | `#FFFDF7` | Reset Progress (guarded) / Exit Stage |
| `btn.disabled` | `#4B4763` | `#2E2B40` | `#918BA8` | Locked modes/regions or unaffordable items |

### D. Per-Region Biome Accent Palettes (10 Regions)
| Region | Sky / Backdrop | Primary Biome Accent | Magic / Glow Accent |
| :--- | :--- | :--- | :--- |
| 1. Verdant Meadows *(VS-M1)* | `#6EC6E8` | `#4CAF50` (Emerald Meadow) | `#D9F99D` (Pollen Gold) |
| 2. Crystal Shores | `#48BFE3` | `#0EA5E9` (Lagoon Teal) | `#A5F3FC` (Prism Cyan) |
| 3. Emberwood Forest | `#5C3D5E` | `#D97706` (Autumn Amber) | `#FBBF24` (Lantern Flame) |
| 4. Frostpeak | `#2E4A7D` | `#93C5FD` (Glacier Ice) | `#E0F2FE` (Aurora Mint) |
| 5. Sunspire Desert | `#F59E0B` | `#D97706` (Sandstone Gold) | `#FDE68A` (Solar Mirage) |
| 6. Mystic Hollow | `#2E1F47` | `#8B5CF6` (Twilight Violet) | `#C4B5FD` (Fungal Glow) |
| 7. Ashen Caldera | `#3B1D26` | `#DC2626` (Magma Core) | `#FB923C` (Ember Spark) |
| 8. Celestial Isles | `#38BDF8` | `#E2E8F0` (Marble Cloud) | `#FDE047` (Aether Gold) |
| 9. Moonveil Realm | `#17153B` | `#6366F1` (Astral Indigo) | `#E879F9` (Nebula Magenta) |
| 10. Numeria Citadel | `#1E1B4B` | `#F4B942` (Royal Brass) | `#38BDF8` (Grand Abacus Blue) |

---

## 3. Localization-Aware Typography & Text Elasticity (EN / ID)

### Font Pairing (Self-Hosted in `assets/fonts/`)
- **Display & Numerals:** `Fredoka` (`600`, `700`) — rounded, friendly, unmistakable digit geometry (`6` vs `8` vs `9` clearly distinct).
- **UI & Body:** `Nunito` (`600`, `700`, `800`) — clean humanist readability across English and Indonesian at small mobile sizes.

### Responsive Typography Scale

| Token Role | Desktop / Mobile Landscape (`1280×720`) | Mobile Portrait (`720×1280`) | Styling & Behavior |
| :--- | :---: | :---: | :--- |
| `type.display.title` | `56px` | `46px` | `#FFD86B` fill, `6px` `#1E1B2E` stroke, drop shadow `(0, 4)` |
| `type.display.heading` | `36px` | `32px` | `#FFFDF7` fill, `4px` `#1E1B2E` stroke |
| `type.equation` | `64px` | `56px` | `#FFFDF7` fill, `6px` `#1E1B2E` stroke, tabular numerals |
| `type.answer.numeral` | `42px` | `44px` | `#241E38` fill on Parchment Rune Card |
| `type.ui.button` | `22px` (min `18px` auto-fit) | `22px` (min `18px` auto-fit) | Uppercase/Title Case, `wordWrap` + 1-step downscale for long ID labels |
| `type.ui.hud` | `20px` | `18px` | Tabular numerals (`fontVariantNumeric`), `3px` stroke |
| `type.body` | `18px` | `20px` | Line height `1.45`, comfortable mobile reading size |
| `type.caption` | `14px` | `16px` | `#C5BFE0` fill (never smaller than `14px` on mobile) |

### EN vs. ID Text Length & Layout Rules
Indonesian UI strings are routinely **15%–30% longer** than English strings:
- Examples: `"Play"` (`4` chars) vs `"Mulai Petualangan"` (`17` chars); `"Mistake Review"` (`14`) vs `"Tinjau Kesalahan"` (`16`); `"Defeat Coralia to unlock"` vs `"Kalahkan Coralia untuk membuka"`.
- **Mandatory Rules:**
  1. **No fixed tight text containers:** Buttons have minimum `24px` horizontal internal padding and allow `10%–20%` width elasticity or `2`-line `wordWrap` on mode cards.
  2. **Auto-Fit Helper (`fitTextToBox`):** `FantasyButton` and `ToastNotification` measure rendered text width against container inner width and gracefully step down font size (max `-4px`) or wrap cleanly—never overflowing frame borders.
  3. **Numeric & Symbolic Universality:** Equations (`3 × 4 = ?`), Star counts, and HP meters use universal mathematical symbols (`×`, `=`, `?`) to avoid translation friction.

---

## 4. Dual-Orientation Responsive Layout System (FINAL)

Rather than scaling down a 16:9 canvas into a tiny strip on portrait phones, **`LayoutManager`** switches cleanly between dedicated logical coordinate spaces and composition profiles:

### Viewport Profiles & Safe Areas
| Profile | Logical Canvas | Aspect Trigger | Outer Safe Margin |
| :--- | :---: | :--- | :--- |
| **1. Desktop Landscape** | `1280×720` | `viewportWidth >= viewportHeight` and `width >= 1024px` | `32px` horizontal, `24px` vertical |
| **2. Mobile Landscape** | `1280×720` (plus dynamic side-bleed) | `viewportWidth >= viewportHeight` and `width < 1024px` | `56px` left/right (camera notch / gesture bar), `24px` vertical |
| **3. Mobile Portrait** | `720×1280` | `viewportHeight > viewportWidth` | `28px` left/right, `48px` top (status bar/notch), `44px` bottom (home bar) |

*CSS Safe Area Integration:* `index.html` uses `viewport-fit=cover` and passes `env(safe-area-inset-*)` offsets into `LayoutManager` so interactive HUD controls never sit under device notches or gesture bars.

---

### Landscape Composition (`1280×720` — Desktop & Mobile Landscape)

```text
+----------------------------------------------------------------------+
| [Region/Stage]  [Focus Hearts]     [Boss HP / Streak]   [Timer][⚙][⏸] |  HudBar (y: 0..72)
+----------------------------------------------------------------------+
|                                                                      |
|                   +------------------------------+                   |
|                   |        1 x 7 = ?             |                   |  Equation Plaque (y: 110..240)
|                   +------------------------------+                   |
|     [Companion] [Adventurer]              [Enemy / Guardian]         |  Arena Floor (y: 250..500)
|   ================== Ground Stage Plane ==================           |
|                                                                      |
|   [  Card 1  ]   [  Card 2  ]   [  Card 3  ]   [  Card 4  ]          |  1x4 Answer Row (y: 545..665)
+----------------------------------------------------------------------+
```

- **Main Menu (Landscape):** Illustrated citadel vista full-bleed (`1280×720`); Title Crest + Mascot on upper-left/center (`x: 340`); 2×2 Mode Cards + Settings/Credits bar anchored right (`x: 920`) or centered lower half.
- **World Map (Landscape):** Full-screen horizontal kingdom panorama (`1280×720`) with 10 winding biome nodes left-to-right; clicking a region opens a docked right-side or centered **3-Stage Region Drawer**.
- **Answer Cards (Landscape):** `1×4` horizontal row (`240×110px` each, `24px` gap, centered at `y = 605`).

---

### Portrait Composition (`720×1280` — Mobile Portrait)

*Important Viewport Rule: The Phaser portrait game viewport is always **`720×1280`**. On the World Map, the taller `720×1600` illustration (`map_world_numeria_portrait`) is vertically scrollable/pannable **inside** this fixed `720×1280` viewport—it is not a separate game canvas size.*

```text
+-----------------------------------+
| [Region]  [Hearts]  [Timer] [⚙][⏸]|  HudBar Row 1 (y: 48..104)
| [   Boss HP Bar / Stage Progress ]|  HudBar Row 2 (y: 110..152)
+-----------------------------------+
|                                   |
|                        [Guardian] |  Upper-Mid Arena (y: 170..465)
|  [Comp] [Adventurer]              |
|  ========= Ground Plane ========  |
|                                   |
|  +-----------------------------+  |
|  |         1 x 7 = ?           |  |  Equation Plaque (y: 495..625)
|  +-----------------------------+  |
|                                   |
|  [  Card 1  ]       [  Card 2  ]  |  2x2 Answer Grid (y: 675..815)
|                                   |
|  [  Card 3  ]       [  Card 4  ]  |  2x2 Answer Grid (y: 845..985)
|                                   |
|  [ Streak Pill / Hint Status ]    |  Footer Safe Zone (y: 1020..1120)
+-----------------------------------+
```

- **Main Menu (Portrait):** Vertical sky/citadel crop (`720×1280`); Title Crest top (`y: 180`), Mascot vignette (`y: 410`), stacked full-width Mode Buttons (`560×84px`) in lower half (`y: 600–1060`), Settings & Credits row at bottom (`y: 1140`).
- **World Map (Portrait):** `720×1600` vertically scrollable kingdom map texture (`map_world_numeria_portrait`) panned inside the `720×1280` viewport (bottom-to-top from Verdant Meadows at the base to Numeria Citadel at the summit), overlaid by a fixed top header and a bottom-sheet **3-Stage Region Drawer** (`y: 860–1220`) when a node is tapped.
- **Boss & Gameplay Arena (Portrait):** Vertical arena places the Adventurer + Companion at `(x: 190, y: 390)` and the Guardian at `(x: 525, y: 345)` with clear separation, keeping the `620×130px` Equation Plaque below the ground line (`y: 560`) and the **`2×2` Answer Grid** (`296×140px` cards, `24px` gap) in the ergonomic thumb zone (`y: 675–985`).

---

## 5. Responsive UI Component Specifications

All components live in `src/ui/` and automatically adjust geometry from `LayoutManager.getProfile()`:

| Component | Landscape Spec | Portrait Spec | Touch Target & Interaction Rules |
| :--- | :--- | :--- | :--- |
| **`FantasyButton`** | `lg`: `280×64`, `md`: `200×54`, `sm`: `148×48`, `icon`: `52×52` | `lg`: `540×76`, `md`: `264×64`, `sm`: `168×52`, `icon`: `56×56` | Minimum `48×48` logical px; `4px` press depression; SVG 9-slice scale |
| **`FantasyPanel`** | Centered modal up to `760×500` | Centered modal up to `640×920` (bottom-sheet option on map) | Dim backdrop `#0D0B18` (`0.72` alpha); `Back.easeOut` pop (`200ms`) |
| **`AnswerCard`** | `240×110px` in `1×4` row | `296×140px` in `2×2` grid | Minimum `110px` tall; key badge `1–4` hidden automatically on touch-only mobile if desired, always active on keyboard |
| **`HudBar`** | Single `72px` top bar (`1280×72`) | Dual-row `114px` top header (`720×114`) | `>= 48×48` pause/audio hitboxes; high-contrast backing strip |
| **`HealthBar` / `BossHP`** | `420×30px` center top bar | `560×30px` Row 2 full-width bar | Smooth `250ms` fill tween + trailing white damage flash bar |
| **`TimerPill`** | `140×46px` right slot | `132×44px` Row 1 slot | Pulses `#F59E0B` at `<= 15s` in timed modes; hidden in untimed Exploration/Practice |
| **`StarRatingBar`** | `3× 56px` stars (`24px` gap) | `3× 64px` stars (`28px` gap) | Sequential pop (`0ms`, `280ms`, `560ms`) with ascending `audio_sfx_star` |
| **`SettingsModal`** | `640×460` centered modal | `640×680` centered modal | Includes BGM slider/mute, SFX slider/mute, **EN / ID Language Selector**, Reset Save confirmation |

---

## 6. Iconography, Illustration & Animation Principles

1. **Vector UI & Icons (`assets/svg/` → Transparent PNG Runtime Exports in `assets/img/`):**
   - Authored as clean scalable SVGs on a `64×64` / `128×128` viewBox (or exact 9-slice plate dimensions) with `3px` `#1E1B2E` strokes, `2`-tone cel shading, and unified `45°` top-left highlight.
   - Simplified vector paths only (no embedded raster bitmaps inside SVGs).
   - Exported to transparent `@2x` PNGs (and pixel-exact PNG spritesheets for multi-frame icons) for reliable Phaser `3.90.0` `nineslice` and spritesheet slicing across all browsers.
2. **AI-Assisted Illustrations (`assets/img/`):**
   - Must match `DESIGN_SYSTEM.md` color temperatures and soft storybook edge rendering.
   - Backgrounds are composed so the **central upper/lower UI safe bands** avoid high-frequency clutter; portrait backgrounds are composed separately or authored on wider/taller master artboards rather than squished (`scaleX !== scaleY` is strictly forbidden).
3. **Animation & Visual Effects (`VFX`):**
   - Button hover/press: `80–120ms`.
   - Projectile travel: `260ms` (`Cubic.easeIn`), scaled cleanly to arena distance in both landscape and portrait.
   - Wrong-answer teaching highlight: `1200ms` (keeps momentum while reinforcing the true product).
   - Idle character/guardian breathing: gentle `4`-frame cycle (`6–8 fps`) or smooth `±4px` sine float.
   - `vfx_particle_spark` is a dedicated **Visual Effect (`VFX`) spritesheet asset** (not a regular UI component), authored in vector and exported as a transparent `128×32` (`4×32×32`) PNG for Phaser particle emitters (zero missing-texture fallbacks).
