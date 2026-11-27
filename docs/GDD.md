# Math Adventure: The Lost Kingdom of Numbers — Game Design Document (GDD)

> **Phase:** M0 Finalized Blueprint & M1 Preparation  
> **Document Status:** Finalized M0 Specification  
> **Engine & Stack:** Phaser `3.90.0` (NPM Dependency) + JavaScript ES Modules  
> **Companion Documents:** `docs/DESIGN_SYSTEM.md`, `docs/ASSET_INVENTORY.md`, `docs/M1_PRODUCTION_GUIDE.md`

---

## 1. Current Project Audit Summary

Before defining the remake, the existing prototype in `c:\laragon\www\Aritmatika-LaukHitam` was fully audited:

- **Existing Implementation:**
  - `index.html` loads `phaser@3.60.0` from CDN and `src/main.js` (`800×600` fixed canvas, `Phaser.AUTO`, Arcade Physics with zero gravity).
  - 15 scenes are registered: `BootScene`, `MenuScene`, `CreditScene`, `Level1`–`Level10`, `WinScene`, `LoseScene`.
  - Levels 1–10 test single-table multiplication (`N × 1..10`) with 3 multiple-choice buttons, target score `5`, `120s` timer (Levels 1–5) or `180s` timer (Levels 6–10), and a `-10s` wrong-answer penalty.
  - Persistence uses a single `localStorage` key (`math_progress`).
- **Identified Technical & Design Debt:**
  1. **Severe Code Duplication:** `Level1.js` through `Level10.js` (~160 lines each) copy-paste identical scene logic instead of using a shared parameterized scene + data config.
  2. **Progression Bug in `Level9.js`:** Line 13 sets `this.nextLevel = 'Level9'` instead of `'Level10'`, trapping players in Level 9.
  3. **Audio Bug in `Level9.js`:** `winGame()` omits `this.bgm.stop()`, causing overlapping BGM tracks.
  4. **Missing Texture in `WinScene.js`:** `this.add.particles(0, 0, 'flares', ...)` references an unloaded `'flares'` key.
  5. **Inconsistent Asset Utilization & Sizing:** Oversized PNGs (`1380×752`, `2.2 MB+`) placed unscaled on an `800×600` canvas; `assets/img/tes.png` is unused; `bgm.mp3` is `4.08 MB`; UI mixes PNG buttons with plain Phaser text boxes.
  6. **Punitive & Flat Learning Loop:** `-10s` penalties punish mistakes without teaching *why* an answer was wrong or tracking mastery across `1×1`–`10×10`.

*Note: All existing prototype code and assets remain preserved until M1/M2 replacement milestones begin.*

---

## 2. Finalized Game Identity & Approved Decisions

All six Phase 0 open decisions are **FINAL** and locked across all documentation:

| Decision Area | Finalized Specification | Status |
| :--- | :--- | :--- |
| **Game Identity** | **Math Adventure: The Lost Kingdom of Numbers** — 2D Educational Fantasy Adventure (*Storybook Arcane Fantasy*), full remake | **FINAL** |
| **Language System** | Dual-language: **English (`en`, default)** and **Indonesian (`id`)**, switchable in Settings, persisted in save data, zero hardcoded scene strings via `src/localization/` | **FINAL** |
| **Answer Choices** | **4 options** per standard multiple-choice question (1 correct + 3 unique, mathematically plausible distractors) | **FINAL** |
| **Mode Progression** | **Practice Mode** and **Time Attack** unlock progressively via **Adventure Mode** milestones (centralized in `src/config/progression.config.js`), without requiring full game completion | **FINAL** |
| **Mobile Orientation** | Mandatory native responsive support for **Desktop Landscape**, **Mobile Landscape**, and **Mobile Portrait** with dedicated UI/scene compositions | **FINAL** |
| **Phaser Version** | **Phaser `3.90.0`** ("Tsugumi", final stable Phaser 3.x release) installed as an explicit pinned **NPM dependency** with committed `package-lock.json`, no CDN script, JavaScript ES Modules | **FINAL** |
| **Asset Pipeline** | **AI-assisted raster pipeline** for illustrations (characters, companions, guardians, backgrounds, collectibles) + **SVG/Vector pipeline** for UI (buttons, icons, frames, panels), validated before production use | **FINAL** |

### Elevator Pitch
In **Math Adventure: The Lost Kingdom of Numbers**, the once-harmonious realm of **Numeria** has fallen silent after the **Shattering of the Grand Abacus**, which clouded the kingdom's 10 Elemental Guardians. As an apprentice **Arithmancer**, the player journeys across 10 whimsical fantasy regions—each governed by a multiplication table from `1×` to `10×`—casting Numerical Magic through quick multiplication encounters, befriending magical companions, collecting lost Prime Seal relics, and restoring harmony to Numeria.

---

## 3. Story, World Lore & Player Role

### Lore: The Shattering of Numeria
Long ago, the ten regions of **Numeria** thrived on **Numerical Magic**—a cosmic rhythm radiating from the **Grand Abacus** atop **Numeria Citadel**. Every river's tide, forest's growth, and star's orbit followed sacred multiplicative patterns (`1×` through `10×`).

When **Archon Null**, keeper of the Citadel, attempted to divide the Grand Abacus to hoard its power, the artifact fractured into ten **Prime Seals**. Without their Seals, each region's Guardian fell under a **Discord Haze**, scrambling their region's rhythm and dimming Numeria's magic.

### Player Role: The Arithmancer
- The player embodies **Pip (customizable Apprentice Arithmancer)**, wielding an **Astrolabe of Multiplication**.
- **Core Fantasy:** Mathematics is the spellcasting language of Numeria. Every correct calculation channels Numerical Magic to clear obstacles, soothe confused creatures, unlock chests, and purify Guardians' Discord shields.
- **Companions:** Players begin with **Piko the Number Sprite** and can unlock additional companions who cheer on streaks and animate alongside the Arithmancer.

---

## 4. World Design — The 10 Regions of Numeria

Each region maps directly to one multiplication table (`1×`–`10×`). **Region 1 (Verdant Meadows)** serves as the M1/M3 **Vertical Slice** target before full 10-region asset production proceeds.

| # | Region ID | Region Name | Table | Visual Identity & Atmosphere | Guardian (Boss) | Prime Seal Relic |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `region_01` | **Verdant Meadows** | `1×` | Rolling emerald hills, mossy stone village & arches, wildflowers, floating pollen motes *(Vertical Slice Target)* | **Bramblehorn, the Moss Stag** | `relic_01` — Seed of Unity |
| 2 | `region_02` | **Crystal Shores** | `2×` | Turquoise lagoons, prism coral reefs, shimmering sea-glass cliffs | **Coralia, the Tideweaver** | `relic_02` — Twin-Tide Pearl |
| 3 | `region_03` | **Emberwood Forest** | `3×` | Autumnal canopy, bioluminescent amber lanterns, warm floating embers | **Ignisprout, the Barkwarden** | `relic_03` — Triad Amber Branch |
| 4 | `region_04` | **Frostpeak** | `4×` | Glacial spires, aurora ribbons, drifting snow crystals, ancient rune arches | **Glacius, the Summit Sentinel** | `relic_04` — Fourfold Ice Prism |
| 5 | `region_05` | **Sunspire Desert** | `5×` | Golden dunes, sandstone obelisks, oasis pools, sunlit mirage sparkles | **Solankh, the Dune Sphinx** | `relic_05` — Pentagram Sun Disc |
| 6 | `region_06` | **Mystic Hollow** | `6×` | Twilight mushroom groves, violet mist, hanging rune-lanterns | **Umbramoth, the Lantern Sage** | `relic_06` — Hexagonal Moonstone |
| 7 | `region_07` | **Ashen Caldera** | `7×` | Obsidian cliffs, glowing magma rivers, floating basalt platforms | **Pyroclast, the Forge Wyrm** | `relic_07` — Seven-Spark Core |
| 8 | `region_08` | **Celestial Isles** | `8×` | Floating sky islands, marble aqueducts, golden cloud-seas | **Aetherion, the Sky Automaton** | `relic_08` — Octet Wind Compass |
| 9 | `region_09` | **Moonveil Realm** | `9×` | Starlit bridges, crescent monoliths, indigo nebula skies | **Nyxara, the Astral Owl** | `relic_09` — Nine-Star Astrolabe |
| 10 | `region_10` | **Numeria Citadel** | `10×` | Grand floating palace, golden gears, shattered Grand Abacus chamber | **Archon Null, the Fractured Sovereign** | `relic_10` — Crown of Tenfold Harmony |

---

## 5. Dual-Language Localization System (FINAL)

- **Supported Locales:**
  - `en` — **English** *(Default on first launch)*.
  - `id` — **Bahasa Indonesia**.
- **Architecture:**
  ```text
  src/localization/
    index.js              # LocaleManager: get/set locale, t(key, params), event emission on change
    translations/
      en.js               # Master English dictionary
      id.js               # Master Indonesian dictionary
  ```
- **Strict Implementation Rules:**
  - **Zero hardcoded user-facing strings** inside any scene, UI component, or config display call—all scenes call `i18n.t('key', { ... })` or resolve localized keys from `regions.config.js` / `achievements.config.js`.
  - **No duplicated scenes per language:** Language switching in `SettingsModal` immediately updates persistent `settings.locale` in `SaveManager` and refreshes active scene labels (or cleanly re-renders the current UI).
  - **Key Parity:** `en.js` and `id.js` must maintain 100% key parity (verified by automated check in M9).
  - **UI Text Elasticity:** UI layouts follow `DESIGN_SYSTEM.md` expansion rules so Indonesian strings (often 15–30% longer than English) never clip or overflow buttons/cards.

---

## 6. Core Gameplay Loop & Adventure Mode

### Macro Loop
1. **Main Menu (`MainMenuScene`)** → Choose **Adventure Mode**, **Practice Mode** (if unlocked), **Time Attack** (if unlocked), **Collection / Codex**, or **Settings** (Audio & Language).
2. **World Map (`WorldMapScene`)** → Navigate Numeria's 10 regions (horizontal panorama in `1280×720` landscape; `720×1600` vertically scrollable map artwork inside the fixed `720×1280` portrait viewport) → Open a region's 3-stage path.
3. **Play Stage** → Complete **Exploration → Challenge → Guardian Battle** using **4 Answer Rune Cards** (touch/click or keys `1`–`4`).
4. **Result & Rewards (`ResultScene`)** → Earn **1–3 Stars**, **Numeria Coins**, **Mastery XP**, and review any mistakes → Unlock next stage/region & check mode unlocks.
5. **Meta Loop** → Spend Coins on Skins & Companions, claim Achievement rewards, inspect the `10×10` Mastery Heatmap, and drill weak facts in Mistake Review.

### Micro Loop (Per Question)
1. Encounter displays a multiplication prompt (`N × m = ?`) inside the Equation Plaque.
2. Player selects one of **4 Answer Cards**.
3. **Correct Answer:**
   - Plays `audio_sfx_correct`; Adventurer fires `vfx_spell_orb` at the target; Companion plays cheer animation.
   - Increments `streak` and advances stage progress / deals Guardian spell damage.
4. **Wrong Answer (Non-Punitive Design):**
   - Plays `audio_sfx_wrong`; card shakes gently in warm coral (`#E86A58`)—**no harsh `-10s` time penalty**.
   - **Teaching Flash (`1.2s`):** Highlights the correct Answer Card in emerald (`#38C172`) and shows the completed fact (`N × m = ans`) so the learner builds mental recall rather than guessing blindly.
   - Logs the missed fact to `LearningStatsManager` and resets `streak` to `0`.

### The 3 Stages Per Region

| Stage | Type | Question Count | Operand Scope (`N × m`) | Pacing & Fail Condition | Pedagogical Role |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **Stage 1** | **Exploration Stage** | `6` questions | `m ∈ [1..10]`, gentler first half (`1–5`) then (`6–10`) | **No fail timer** (elapsed time recorded for 3-star speed check). Unlimited retries per question with instant teaching hint after a miss. | Safe discovery of table `N×`. |
| **Stage 2** | **Challenge Stage** | `8` questions | `m ∈ [1..10]`, shuffled | **Forgiving Countdown (`90s`)** + **`3` Focus Hearts**. Wrong answers consume 1 Heart (not `-10s`). Losing all 3 Hearts triggers a friendly "Regroup" retry modal. | Speed, accuracy, and streak building. |
| **Stage 3** | **Guardian Battle** | Boss `100 HP` (`8–10` hits) | `70%` current table `N×`, `30%` review from `1..(N-1)` (for `N >= 2`) | **`4` Focus Hearts** (`icon_heart_full`) + `120s` soft rhythm timer. Losing all 4 Hearts triggers immediate retry with zero lost Adventure progress. | Mastery synthesis & narrative climax. |

---

## 7. Four-Answer Question Generation Rules (`QuestionGenerator`)

All standard multiple-choice encounters **must present exactly 4 unique, positive integer options** (`1` correct + `3` distractors) generated in deterministic bounded time with **zero unbounded retry loops**.

### Deterministic 3-Tier Generation Pipeline
1. **Correct Answer:** `correct = a × b` (`a ∈ [1..10]`, `b ∈ [1..10]`).
2. **Tier 1 — Pedagogical Candidate Pool (Deduplicated `Set`):**
   - Collect candidates from:
     - **Adjacent Operand Multiples:** `a × (b - 1)`, `a × (b + 1)`, `(a - 1) × b`, `(a + 1) × b` (catches skip-counting slips).
     - **Near Arithmetic / Place-Value Offsets:** `correct ± 1`, `correct ± 2`, `correct ± 3`, `correct ± 10`.
     - **Operation & Digit-Swap Traps:** `a + b` (only when `a + b !== correct`—automatically skipping `2 × 2 = 4`—and within the plausibility window), plus tens/ones digit swap for two-digit products when `tens !== ones` (e.g., `24 ↔ 42`).
   - **Validity & Plausibility Filter:** Keep only integers `c` satisfying:
     - `Number.isInteger(c) && c >= 1 && c !== correct`
     - Plausibility window: `c >= Math.max(1, correct - 15) && c <= correct + 15` (prevents implausible outliers such as `20` alongside `100` for `10 × 10`, while preserving `a + b` for small products like `3 × 4 → 7`).
3. **Tier 2 — Bounded Selection:**
   - Convert the Tier 1 `Set` to an array, shuffle via Fisher-Yates, and take up to `3` distractors.
4. **Tier 3 — Deterministic Guarantee Fallback (`O(1)` Bounded):**
   - If Tier 1 yielded fewer than `3` valid distractors (enforced as a mathematical safety invariant), iterate deterministically `delta = 1, 2, 3, ...` testing `correct + delta` (and `correct - delta` if `>= 1`) until `distractors.length === 3`. No random `while` loop is ever used.
5. **Boundary Examples:**
   - **`1 × 1 = 1`:** Tier 1 positive candidates within `[1..16]` include `{2, 3, 4, 11}`; output always yields `1` + `3` unique positive integers (e.g. `[1, 2, 3, 4]`), never `0` or negatives.
   - **`2 × 2 = 4`:** `2 + 2 = 4` equals `correct` and is excluded; Tier 1 yields `{2, 3, 5, 6, 7, 14}` → `[2, 4, 6, 3]`.
   - **`10 × 10 = 100`:** `10 + 10 = 20` is filtered out by the `[85..115]` plausibility window; Tier 1 yields `{90, 110, 97, 98, 99, 101, 102, 103}` → e.g. `[90, 99, 100, 110]`.
6. **Anti-Repeat & Final Invariant:**
   - Avoids repeating the exact same `(a, b)` pair within the last `2` questions of a stage.
   - Verifies `new Set(options).size === 4` and `options.every(n => Number.isInteger(n) && n >= 1)` before Fisher-Yates shuffling onto the 4 `AnswerCard` slots.

---

## 8. Boss Mechanics (Guardian Battles)

- **Boss HP & Damage:**
  - Guardian starts at `100 HP`.
  - **Base Spell Damage:** `10` per correct answer.
  - **Streak Surge:**
    - Streak `1–2`: `10` dmg
    - Streak `3–4`: `15` dmg (*Critical Spark!*)
    - Streak `5+`: `20` dmg (*Arcane Burst!*)
- **Guardian Phases:**
  - `100%–51% HP`: Calm/Corrupted stance.
  - `<= 50% HP`: **Discord Surge** phase—Guardian emits a stronger aura and faster idle/attack cadence (purely visual excitement, no unfair RNG).
- **Guardian Counterattack:** On a wrong answer, the Guardian blocks the spell, displays the `1.2s` teaching flash, and removes `1` of the player's **4 Focus Hearts** (`icon_heart_full` → `icon_heart_broken`).
- **Purification Finale:** At `0 HP`, the Guardian transforms into its purified state, awards its **Prime Seal Relic**, unlocks the next Region, and triggers `ResultScene`.

---

## 9. Mode Progression & Unlock Rules (FINAL)

All unlock gates are centralized in **`src/config/progression.config.js`** so rules are transparent, localized, and configurable without touching scene logic.

| Mode / Feature | Unlock Requirement | Unlocked Content Scope | Locked UI Behavior |
| :--- | :--- | :--- | :--- |
| **Adventure Mode** | Available from start (`region_01_exploration` unlocked) | Sequential region & stage progression (`1×` → `10×`) | Locked regions/stages show padlock icon + clear stage requirement |
| **Practice Mode** | **Clear `region_01_exploration`** (Verdant Meadows — Stage 1) | Allows practicing **any multiplication table (`1×`–`N×`) belonging to unlocked Adventure regions** | Main Menu card shows padlock + localized tooltip: *"Complete Verdant Meadows: Exploration to unlock"* |
| **Mistake Review** | **Practice Mode unlocked** AND `>= 1` missed fact recorded | Drills the player's weakest/most-missed facts across unlocked tables | If `0` mistakes exist, button stays visible with celebratory badge *"All Clear — No Mistakes to Review!"* |
| **Time Attack** | **Clear `region_02_guardian`** (Defeat Coralia in Crystal Shores) | Arcade score rush drawing mixed questions from **all unlocked Adventure regions** (`1×–N×`, minimum `1×–2×`) | Main Menu card shows padlock + localized tooltip: *"Defeat Coralia in Crystal Shores (Region 2) to unlock"* |
| **Collection & Codex** | Available from start | Relics, Cosmetics Shop, Achievements, Learning Stats heatmap | Individual locked relics/achievements display unlock hints |

*Design Rationale:* Requiring Stage 1 of Region 1 for Practice (~1–2 minutes of play) and Region 2's Guardian for Time Attack (~5–8 minutes of play) ties every mode meaningfully to Adventure Mode without forcing players to beat all 10 regions before experiencing the full game.

---

## 10. Scoring, 3-Star Rating, Rewards & Achievements

### 3-Star Rating System (Adventure Stages)
- **1 Star (Cleared):** Completed the stage.
- **2 Stars (Skilled):** Completed with `>= 75%` accuracy.
- **3 Stars (Mastered):** Completed with `>= 90%` accuracy (`<= 1` mistake) **AND** average response time `<= 6.0s`.

### Coin & Reward Economy (`RewardManager`)
- **Currency:** **Numeria Coins** (`icon_coin`).
- **Sources:**
  - Stage Clear Base: `15 + (regionNumber × 5)` Coins.
  - New Star Earned: `+10` Coins per first-time star per stage (`90` stars max across `30` stages).
  - Streak Bonus: `+2` Coins per question answered at Streak `>= 3`.
  - Guardian First-Clear Bonus: `+50` Coins + Prime Seal Relic.
  - Time Attack Payout: `floor(score / 10)` Coins per run.
  - Practice Session Payout: `10` Coins per completed `10`-question session.
- **Cosmetics Sinks (`cosmetics.config.js`):**
  - **Adventurer Skins:** *Apprentice Tunic* (Default), *Coral Diver Cloak* (150), *Emberweave Mantle* (350), *Starlight Archmage Robe* (700).
  - **Companions:** *Piko the Number Sprite* (Default), *Lumi the Crystal Fox* (200), *Pip the Emberling* (450), *Astrel the Star Owl* (800).

### Achievements (`AchievementManager` — 12 Badges)
1. `ach_first_step` — First Spell (Clear Region 1 Stage 1, `+25` Coins)
2. `ach_first_guardian` — Seal Restorer (Defeat 1st Guardian, `+40` Coins)
3. `ach_streak_5` — Spark Chain (5-answer streak, `+25` Coins)
4. `ach_streak_15` — Arcane Tempest (15-answer streak, `+75` Coins)
5. `ach_perfect_stage` — Flawless Cast (3 stars + 100% accuracy, `+50` Coins)
6. `ach_halfway` — Sunspire Voyager (Unlock Region 5, `+60` Coins)
7. `ach_savior` — Savior of Numeria (Defeat Archon Null, `+200` Coins)
8. `ach_star_collector_45` — Constellation Seeker (45 total stars, `+100` Coins)
9. `ach_star_collector_90` — Grand Arithmancer (All 90 stars, `+300` Coins)
10. `ach_time_attack_1500` — Chrono Caster (1,500+ Time Attack score, `+75` Coins)
11. `ach_practice_50` — Dedicated Scholar (50 Practice answers, `+50` Coins)
12. `ach_mistake_crusher` — Wisdom Forged (Master 5 previously missed facts, `+60` Coins)

---

## 11. Learning System (`LearningStatsManager`)

Tracks every `a × b` fact (`1..10 × 1..10`): `{ attempts, correct, totalTimeMs, lastMissedAt, streak }`.
- **Mastery Tiers:**
  - **Unseen:** `0` attempts
  - **Needs Practice:** accuracy `< 70%` or missed recently without `2` subsequent correct answers
  - **Learning:** accuracy `70%–89%` or `< 3` attempts
  - **Mastered:** `>= 3` attempts, accuracy `>= 90%`, average time `<= 5.0s`
- **Mistake Review:** Prioritizes `Needs Practice` facts, requiring 2 consecutive correct hits to graduate a fact out of the Mistake queue.

---

## 12. Save, Persistence & Audio Rules

### Versioned `localStorage` Schema (`numeria_save_v1`)
```json
{
  "schemaVersion": 1,
  "player": {
    "coins": 0,
    "equippedSkin": "skin_apprentice",
    "unlockedSkins": ["skin_apprentice"],
    "equippedCompanion": "comp_piko",
    "unlockedCompanions": ["comp_piko"]
  },
  "adventure": {
    "highestUnlockedRegion": 1,
    "stages": {},
    "relics": []
  },
  "timeAttack": {
    "bestScore": 0,
    "bestStreak": 0,
    "bestCorrect": 0
  },
  "achievements": [],
  "learningStats": {
    "totalAnswered": 0,
    "totalCorrect": 0,
    "practiceAnswered": 0,
    "facts": {}
  },
  "settings": {
    "bgmVolume": 0.6,
    "sfxVolume": 0.8,
    "bgmMuted": false,
    "sfxMuted": false,
    "locale": "en"
  }
}
```
- **Legacy Migration:** If `numeria_save_v1` is absent and legacy `math_progress` exists (`k >= 1`), `SaveManager` unlocks regions `1..min(k, 10)` safely.
- **Audio (`AudioManager`):** Single active BGM controller with independent BGM/SFX volume sliders and mute toggles persisted in `settings`.

---

## 13. Technical Foundation, NPM Phaser Setup & Responsive Architecture (FINAL)

### Phaser 3 NPM Migration Plan (Executed in M2)
- **Package Dependency:** Install pinned Phaser 3 stable release **`phaser@3.90.0`** (`--save-exact`) in `package.json` with committed `package-lock.json`.
  - *Verification Note:* Phaser 3.90.0 ("Tsugumi", released May 2025) is the final stable Phaser 3.x release, adding `.setRounded()` on Rectangle Shapes and critical Web Audio/text/Scale fixes while preserving full Phaser 3 API compatibility (avoiding breaking changes from Phaser 4.x).
- **CDN Removal:** Remove `<script src="https://cdn.jsdelivr.net/npm/phaser@3.60.0/dist/phaser.min.js"></script>` from `index.html`.
- **JavaScript ES Modules:** Import Phaser cleanly inside `src/main.js` and modules (`import Phaser from 'phaser';`), keeping vanilla JavaScript (no TypeScript migration).
- *Serving/Bundler Note:* See Section 16 (Remaining Technical Decisions) regarding Vite dev/build bundling vs. direct static ES module resolution.

### Dual-Orientation Responsive Architecture (FINAL)
- **Scale Strategy:** `Phaser.Scale.RESIZE` switching cleanly between two canonical logical game viewports—**`1280×720`** (landscape when `width >= height`) and **`720×1280`** (portrait when `height > width`)—via `scale.setGameSize()` + each scene's `handleResize()` layout hook.
- **Viewport vs. Scrollable Artwork Rule:** In Portrait mode, the game viewport is always **`720×1280`**. Taller artwork such as `map_world_numeria_portrait` (`720×1600`) is a **vertically scrollable map texture inside the `720×1280` viewport**, never a separate game canvas resolution.
- **Mandatory Layout Support:**
  1. **Desktop Landscape (`>= 1024px` wide, `16:9` inside `1280×720`)**
  2. **Mobile Landscape (`width > height`, wide `16:9` to `21:9` inside `1280×720` + safe-area offsets)**
  3. **Mobile Portrait (`height > width`, `9:16` to `9:20` inside `720×1280` + safe-area offsets)**
- Every scene implements a `handleResize(gameSize)` / `applyLayout(layoutProfile)` method so rotating a phone dynamically repositions HUD, World Map nodes, Boss Battle stage, Equation Plaque, and the 4 Answer Cards (`1×4` row in landscape vs. `2×2` grid in portrait) without reloading the level or losing state.

### Project Directory Blueprint
```text
c:\laragon\www\Aritmatika-LaukHitam\
├── package.json                  # Exact pinned "phaser": "3.90.0" (M2)
├── package-lock.json             # Committed lockfile (M2)
├── index.html
├── docs/
│   ├── GDD.md
│   ├── DESIGN_SYSTEM.md
│   ├── ASSET_INVENTORY.md
│   └── M1_PRODUCTION_GUIDE.md
├── assets/
│   ├── src_concept/              # Raw AI concepts & working SVG drafts (non-runtime)
│   ├── svg/                      # Validated scalable SVG master sources for UI, icons & VFX
│   ├── img/                      # Production-ready raster backgrounds, spritesheets, VFX & @2x PNG UI exports
│   ├── audio/                    # Compressed MP3 BGM & SFX
│   └── fonts/                    # Self-hosted Fredoka & Nunito .woff2 fonts
└── src/
    ├── main.js
    ├── config/
    │   ├── regions.config.js
    │   ├── progression.config.js # Practice & Time Attack unlock thresholds
    │   ├── achievements.config.js
    │   ├── cosmetics.config.js
    │   └── theme.tokens.js
    ├── localization/
    │   ├── index.js              # i18n manager
    │   └── translations/
    │       ├── en.js
    │       └── id.js
    ├── managers/
    │   ├── SaveManager.js
    │   ├── AudioManager.js
    │   ├── QuestionGenerator.js
    │   ├── LearningStatsManager.js
    │   ├── RewardManager.js
    │   └── AchievementManager.js
    ├── ui/
    │   ├── LayoutManager.js      # Orientation & safe-area responsive helper
    │   ├── FantasyButton.js
    │   ├── FantasyPanel.js
    │   ├── HudBar.js
    │   ├── AnswerCard.js
    │   ├── StarRatingBar.js
    │   ├── SettingsModal.js
    │   └── ToastNotification.js
    └── scenes/
        ├── BootScene.js
        ├── MainMenuScene.js
        ├── WorldMapScene.js
        ├── AdventureGameplayScene.js
        ├── GuardianBattleScene.js
        ├── PracticeScene.js
        ├── TimeAttackScene.js
        ├── CollectionScene.js
        ├── ResultScene.js
        └── CreditScene.js
```

---

## 14. AI-Assisted & Vector Asset Production Pipeline (FINAL)

- **Split Pipeline:**
  - **AI-Assisted Raster Pipeline:** Characters, Companions, Guardians, World Map, 10 Environments, Collectibles, Result Illustrations.
  - **SVG / Vector Pipeline:** `FantasyButton`, `FantasyPanel`, `AnswerCard` frames, `HudBar`, Health/Timer bars, basic UI icons (`icon_coin`, `icon_star`, `icon_heart`, `icon_hud_controls`, `icon_modes`).
- **Quality Gate (Concept Art ≠ Production Asset):**
  1. All raw AI generations are placed in `assets/src_concept/` and treated strictly as concept/base art.
  2. Every production asset must pass consistency curation: unified `Storybook Arcane Fantasy` style, `#1E1B2E` contour alignment, clean alpha transparency (zero white/checkerboard halos), exact grid cell alignment for spritesheets, and target compression before entering `assets/img/` or `assets/svg/`.
- **Vertical Slice Gate:** Only **Verdant Meadows (Region 1)** + shared UI/Menu/Map assets are produced in M1. Regions 2–10 wait until the Verdant Meadows visual prototype is validated.

---

## 15. Milestone Development Roadmap (M0–M9)

| Milestone | Objectives | Key Deliverables | Dependencies | Acceptance Criteria | Potential Risks & Mitigations |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **M0 — Game Design & Architecture** | Finalize all project decisions, dual-language/orientation specs, NPM Phaser plan, and M1 prep. | `docs/GDD.md`, `docs/DESIGN_SYSTEM.md`, `docs/ASSET_INVENTORY.md`, `docs/M1_PRODUCTION_GUIDE.md`. | Stakeholder sign-off. | All 6 decisions integrated; zero cross-doc contradictions; Verdant Meadows slice scoped. | Scope creep → Enforce vertical slice gate before Regions 2–10. |
| **M1 — Visual Design System & Asset Production (Vertical Slice)** | Establish `theme.tokens.js`, vector UI kit, Arithmancer + Piko + Bramblehorn + Verdant Meadows + Menu/Map assets. | Production assets for Menu, World Map, UI kit, and Region 1 (`VS-M1` batch) + validated audio. | M0 approval. | Style consistency verified across desktop landscape, mobile landscape, and mobile portrait; zero raw uncleaned AI artifacts. | AI style drift → Lock prompt style anchors, palette tokens, and manual cleanup pass. |
| **M2 — Main Menu, Localization, NPM Setup & World Map** | Install `phaser@3.90.0` via NPM; build `i18n` (`en`/`id`), `SaveManager`, `AudioManager`, `LayoutManager`, `MainMenuScene`, `WorldMapScene`, `SettingsModal`. | Working NPM build/serve, dual-language toggle, responsive menu & World Map in landscape + portrait. | M1 `VS-M1` UI & map assets. | Zero CDN script; language & audio persist; layout adapts cleanly on desktop, mobile landscape, and mobile portrait; locked modes show clear Adventure requirements. | Phaser ESM bundling quirks → Verify Vite/ESM resolution early in M2. |
| **M3 — Core Gameplay & Adventure Mode (Vertical Slice)** | Build `regions.config.js`, `QuestionGenerator.js` (4 choices), `AdventureGameplayScene.js`, `ResultScene.js` for Exploration & Challenge. | Playable Stages 1 & 2 for Verdant Meadows (`1×`), 4-choice cards (`1×4` / `2×2`), 3-star evaluation, non-punitive teaching flash. | M2 foundation + M1 Region 1 assets. | Zero duplicate level scenes; `1×1=1` and `10×10=100` distractor edge cases pass unit tests; `en`/`id` complete. | Portrait card cramping → Enforce `DESIGN_SYSTEM.md` portrait vertical stack metrics. |
| **M4 — Boss, Progression & Full 10-Region Expansion** | Implement `GuardianBattleScene.js`, `progression.config.js`, Bramblehorn battle, then expand Regions 2–10 assets & configs. | Playable Region 1 vertical slice end-to-end; followed by Regions 2–10 Guardians, environments, Prime Seals, and Finale. | M3 verified vertical slice. | Beating Region 1 unlocks Region 2 & Practice Mode; beating Region 2 Guardian unlocks Time Attack; all 10 regions playable without progression bugs. | Producing 9 remaining regions at once → Produce in themed batches (`2–4`, `5–7`, `8–10`) reusing validated templates. |
| **M5 — Practice & Time Attack** | Build `PracticeScene.js` (unlocked after Region 1 Stage 1) and `TimeAttackScene.js` (unlocked after Region 2 Guardian). | Functional Practice mode (unlocked tables + Array Helper) and Time Attack mode (60s rush + Chrono Spark). | M4 progression gates. | Both modes enforce `progression.config.js` unlock gates, run smoothly in portrait & landscape, and persist high scores. | Pause-cheating timer in Time Attack → Hide active question & card labels whenever Pause modal is open. |
| **M6 — Achievement & Reward Systems** | Implement `RewardManager.js`, `AchievementManager.js`, `CollectionScene.js` (Relics, Skins, Companions, Achievements), `ToastNotification.js`. | Full coin economy, purchasable/equippable cosmetics, 12 localized achievements with animated toasts. | M4–M5 gameplay events. | Cosmetics render in gameplay; duplicate purchases blocked; EN/ID achievement descriptions complete. | Long ID achievement text overflow → Enforce multiline `wordWrap` inside toast & badge cards. |
| **M7 — Learning Statistics & Mistake Review** | Implement `LearningStatsManager.js`, `10×10` Mastery Heatmap, and 1-click Mistake Review drill in `PracticeScene`. | Visual `1×1`–`10×10` heatmap in `CollectionScene`; Mistake Review queue graduating facts after 2 consecutive hits. | M3–M5 telemetry. | Every question logs accuracy/time; heatmap fits cleanly in mobile portrait & landscape; Mistake Review targets weak facts. | `10×10` grid too small on mobile portrait → Use scrollable or `44×44` tap-friendly cells with detail card below grid. |
| **M8 — Audio, Animation & Polish** | Add spell projectiles, Guardian hit/purify animations, particle textures (`vfx_particle_spark`), BGM crossfades, and UI transitions. | Complete motion/VFX polish across all scenes; balanced BGM/SFX levels. | M1–M7 features complete. | 60 FPS target on mid-tier mobile; zero missing-texture warnings; clean tween/timer teardown on orientation resize & scene exit. | Resize mid-tween glitches → Pause/re-anchor active UI cleanly in `handleResize`. |
| **M9 — Testing & Release** | Full QA across all 30 Adventure stages, Practice, Time Attack, EN/ID key parity, Desktop/Mobile Landscape/Portrait, and legacy save migration. | Verified QA test report, zero console errors, production bundle ready for deployment. | M8 complete. | 100% pass across all 10 regions, 4-choice edge cases, both languages, all 3 viewport classes, and `numeria_save_v1` migration. | Mobile WebAudio autoplay lock → Unlock audio context cleanly on first pointer gesture. |

---

## 16. Remaining Technical Decisions (For M2 Start)

All creative/design decisions are **FINAL**. Only two purely technical tooling details remain to resolve cleanly at the start of M2:
1. **NPM Dev/Build Bundler (`Vite` vs. Import Map):** Since `index.html` must remove the CDN script and use `phaser@3.90.0` from `node_modules` with JS ES Modules, we recommend adding **Vite** as a `devDependency` (`"vite"`) so `import Phaser from 'phaser'` works out-of-the-box in both local dev (`npm run dev`) and static Laragon/production hosting (`npm run build` → `dist/`), while keeping zero extra runtime dependencies. *(Alternative: raw `<script type="importmap">` pointing to `node_modules/phaser/dist/phaser.esm.js`—requires checking Phaser 3.90.0's ESM subpath exports and shipping `node_modules` directly.)*
2. **Font Loading Method:** Self-hosted `.woff2` files (`Fredoka` + `Nunito`) loaded via CSS `@font-face` + `document.fonts.ready` inside `BootScene` before rendering text.
