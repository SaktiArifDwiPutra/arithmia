# Math Adventure: The Lost Kingdom of Numbers (Arithmia)

An educational 2D fantasy multiplication adventure built with **Phaser 3.90.0**, **Vite**, and **JavaScript ES Modules**. Players step into the role of an apprentice **Arithmancer** alongside their sprite companion **Piko**, channeling numerical magic across 10 whimsical regions of **Numeria** to master the `1×`–`10×` multiplication tables, collect the fractured **Prime Seals**, and purify the realm's Guardians.

---

## Key Features

- **10 Fantasy Regions (30 Stages, 90 Stars):** Progress through Exploration, Timed Challenge, and Guardian Boss stages across `1×` through `10×` multiplication tables.
- **4 Game Modes:**
  - **Adventure Mode:** Story progression across all 10 regions with enemy encounters and multi-phase Guardian Boss battles.
  - **Practice Mode & Mistake Review:** Unlocks after clearing Region 1 Stage 1 (`region_01_exploration`); includes stress-free table practice and targeted drills for weak facts.
  - **Time Attack:** Unlocks after purifying Coralia in Region 2 (`region_02_guardian`); fast-paced score-chasing challenge with combo multipliers.
  - **Collection & Codex:** View collected Prime Seals, unlock and equip **4 Skins** and **4 Companions** with earned coins, track **12 Achievements**, and inspect an interactive **10×10 Mastery Heatmap**.
- **Adaptive Learning Tracking (`LearningStatsManager`):** Tracks per-fact accuracy, response time, and consecutive streak across all 100 facts (`1×1`–`10×10`), categorizing each cell as *Unseen*, *Needs Practice*, *Learning*, or *Mastered*.
- **Bilingual Localization (EN / ID):** Full English (`en`) and Indonesian (`id`) support switchable anytime from Settings, persisted alongside save progress in `localStorage`.
- **Responsive Multi-Orientation UI:** Supports Desktop Landscape (`1280×720`), Mobile Landscape (`1280×720`), and Mobile Portrait (`720×1280`) with automatic orientation layout switching.

---

## Regions & Multiplication Tables

| # | Region | Table | Guardian | Prime Seal Relic |
| :-: | :--- | :-: | :--- | :--- |
| 1 | Verdant Meadows | `1×` | Bramblehorn, the Moss Stag | Seed of Unity |
| 2 | Crystal Shores | `2×` | Coralia, the Tideweaver | Twin-Tide Pearl |
| 3 | Emberwood Forest | `3×` | Ignisprout, the Barkwarden | Triad Amber Branch |
| 4 | Frostpeak | `4×` | Glacius, the Summit Sentinel | Fourfold Ice Prism |
| 5 | Sunspire Desert | `5×` | Solankh, the Dune Sphinx | Pentagram Sun Disc |
| 6 | Mystic Hollow | `6×` | Umbramoth, the Lantern Sage | Hexagonal Moonstone |
| 7 | Ashen Caldera | `7×` | Pyroclast, the Forge Wyrm | Seven-Spark Core |
| 8 | Celestial Isles | `8×` | Aetherion, the Sky Automaton | Octet Wind Compass |
| 9 | Moonveil Realm | `9×` | Nyxara, the Astral Owl | Nine-Star Astrolabe |
| 10 | Numeria Citadel | `10×` | Archon Null, Fractured Sovereign | Crown of Tenfold Harmony |

---

## Tech Stack

- **Game Engine:** Phaser `3.90.0` (Arcade Physics, WebGL / Canvas)
- **Bundler & Dev Server:** Vite `^6.3.5`
- **Language:** Vanilla JavaScript (ES Modules)
- **Typography:** Fredoka & Nunito (local `.woff2` variable fonts, OFL)

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended) and `npm`

### Run Locally

```bash
# Install dependencies
npm install

# Start Vite development server (http://localhost:5173)
npm run dev
```

You can also open the root `index.html` directly with VS Code **Live Server** (after running `npm install`, `index.html` falls back to `./node_modules/phaser/dist/phaser.min.js` when served without Vite).

### Build for Production

```bash
# Build standalone production bundle into dist/
npm run build

# Preview production build locally
npm run preview
```

### Packaging for itch.io (HTML5)

Upload only the contents **inside** `dist/` (`index.html` and `assets/`) at the top level of your `.zip` archive (not `node_modules/` or the root project folder). On Windows, package with `tar` to preserve standard `/` zip paths:

```powershell
cd dist
tar -a -c -f ..\arithmia-itch.zip index.html assets
```

Recommended itch.io **Embed options**: Viewport dimensions `1280 × 720`, **Mobile friendly** checked, **Orientation** set to **Any** (so mobile phones can use both portrait and landscape layouts), and **Fullscreen button** enabled.

---

## Project Structure

```text
├── assets/
│   ├── audio/            # BGM loops & SFX (.mp3)
│   ├── fonts/            # Local Fredoka & Nunito variable fonts (.woff2)
│   ├── img/              # Runtime spritesheets, environments, map, UI, icons & VFX
│   ├── src_concept/      # Design previews, SVG concept sources & asset validators
│   └── svg/              # Vector UI sources
├── docs/
│   ├── GDD.md            # Game Design Document
│   ├── DESIGN_SYSTEM.md  # Visual & responsive UI specifications
│   ├── ASSET_INVENTORY.md
│   └── M1_PRODUCTION_GUIDE.md
├── src/
│   ├── config/           # Theme tokens, regions, progression, cosmetics & achievements
│   ├── localization/     # EN & ID translation dictionaries and i18n manager
│   ├── managers/         # Save, Audio, QuestionGenerator, LearningStats, Reward & Achievements
│   ├── scenes/           # Boot, MainMenu, WorldMap, Gameplay, Boss, Practice, TimeAttack, Collection, Result & Credits
│   ├── ui/               # Responsive LayoutManager, HUD, panels, buttons, cards & modals
│   ├── game.js           # Phaser configuration & scene bootstrap
│   └── main.js           # Environment-aware Phaser loader (Vite + static Live Server)
├── index.html
├── package.json
└── vite.config.js
```

---

## Documentation

- [Game Design Document (`docs/GDD.md`)](docs/GDD.md)
- [Design System (`docs/DESIGN_SYSTEM.md`)](docs/DESIGN_SYSTEM.md)
- [Asset Inventory (`docs/ASSET_INVENTORY.md`)](docs/ASSET_INVENTORY.md)
- [Production Guide (`docs/M1_PRODUCTION_GUIDE.md`)](docs/M1_PRODUCTION_GUIDE.md)

---

## Credits

- **Original Game Creators:** Anggi Fauzi.N & Hafidz Anugrah.N
- **Remake Direction & Systems:** *Storybook Arcane Fantasy Edition* (Phaser 3.90.0 & ES Modules)
- **Fonts:** Fredoka & Nunito (SIL Open Font License)

