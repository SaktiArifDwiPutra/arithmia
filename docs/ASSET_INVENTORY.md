# Math Adventure: The Lost Kingdom of Numbers — Asset Inventory

> **Phase:** M0 Finalized Blueprint & M1 Production Source of Truth  
> **Companion Documents:** `docs/GDD.md`, `docs/DESIGN_SYSTEM.md`, `docs/M1_PRODUCTION_GUIDE.md`  
> **Important Rules:**  
> 1. Raw AI concept outputs (`assets/src_concept/`) are **never** production-ready until cleaned, palette-matched, and validated per `M1_PRODUCTION_GUIDE.md`.  
> 2. Legacy files currently in `assets/` remain untouched during M0/M1 planning until M2 cutover.  
> 3. **Verdant Meadows (`VS-M1`)** is the priority vertical slice batch; Regions 2–10 (`Full-M4+`) wait until `VS-M1` is validated.

---

## Inventory Summary & Pipeline Split

- **Total Planned Entries:** **81** structured entries across 13 categories (retaining all core IDs and adding mandatory Portrait, Responsive UI, VFX, and Batch 1 Typography specs).
- **Pipeline Assignment:**
  - **AI-Assisted Raster (`PNG` / `WebP`):** Main Menu/Result illustrations, World Map, Region Environments, Characters, Companions, Enemies, Guardians, Relics, Spell Projectile.
  - **SVG / Vector (`SVG` master → `@2x` Transparent `PNG` runtime):** `FantasyButton`, `FantasyPanel`, `AnswerCard` frames, `HudBar`, `TimerPill`, `HealthBar`, `LanguageSelector`, Map Pins, basic Icons, and `vfx_particle_spark` VFX frames.
  - **Self-Hosted Typography (`WOFF2`):** `Fredoka` (Display/Numerals) and `Nunito` (UI/Body).
- **Orientation Strategy:**
  - **Shared (Orientation-Agnostic):** Characters, Companions, Enemies, Guardians, Icons, Relics, 9-slice UI Plates, VFX, Audio, Fonts.
  - **Dual-Orientation Variants:** Full-screen non-tileable backdrops (`bg_menu_main`, `map_world_numeria`, `bg_region_XX`, `illus_result_kingdom_win`) require dedicated **Landscape (`1280×720`)** and **Portrait (`720×1280` viewport; `map_world_numeria_portrait` is a `720×1600` scrollable map texture inside the `720×1280` portrait viewport)** compositions so scenes never stretch or squash.
- **Status Values:** `Planned` | `Concept Preview` | `In Cleanup` | `Production Ready`

---

## 1. Main Menu Assets

| Asset ID | Asset Name | Category | Source Pipeline | Orientation | Dimensions | Format | Animation | Visual Description | Batch / Priority | Status | Dependencies |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| `bg_menu_main` | Numeria Horizon (Landscape) | Main Menu | Vector Concept → Optimized Raster (`assets/img/env/`) | Landscape | `1280×720` (`64.0 KB`) | PNG | Ambient particles in engine | Sunlit cliffside overlooking floating Numeria Citadel & glowing Grand Abacus in open center sky (`x: 420–780`) | `VS-M1` B3 (P0) | **Production Ready** | `DESIGN_SYSTEM.md` |
| `bg_menu_main_portrait` | Numeria Horizon (Portrait) | Main Menu | Vector Concept → Optimized Raster (`assets/img/env/`) | Portrait | `720×1280` (`100.9 KB`) | PNG | Ambient particles in engine | Vertical framing: sky spires top (`y: 120–360`), floating Citadel above heroes, tranquil dark-emerald cliffside (`y: 585–1280`) for stacked buttons | `VS-M1` B3 (P0) | **Production Ready** | `bg_menu_main` |
| `logo_game_title` | Math Adventure Crest Logo | Main Menu | Vector SVG (`assets/svg/logo_game_title.svg`) → PNG (`assets/img/ui/`) | Shared | `640×220` (`31.1 KB`) | PNG (alpha) + SVG master | Gentle float tween | Ornate gold & parchment fantasy banner (*Math Adventure* + uncluttered ribbon for localized EN/ID subtitle) | `VS-M1` B3 (P0) | **Production Ready** | Typography tokens |
| `ui_menu_mascot` | Menu Companion Vignette | Main Menu | Batch 2 Composite (`assets/img/ui/`) | Shared | `256×256` (`59.6 KB`) | PNG (alpha) | Idle bob + glow | Apprentice Arithmancer & Piko waving beside an open glowing spellbook with radial arcane glow | `VS-M1` B3 (P1) | **Production Ready** | `char_skin_apprentice`, `comp_piko` |

---

## 2. World Map Assets

| Asset ID | Asset Name | Category | Source Pipeline | Orientation | Dimensions | Format | Animation | Visual Description | Batch / Priority | Status | Dependencies |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| `map_world_numeria` | Numeria World Map (Landscape) | World Map | Vector Concept → Optimized Raster (`assets/img/map/`) | Landscape | `1280×720` (`107.9 KB`) | PNG | Water/star shimmer | Horizontal illustrated kingdom showing all 10 distinct biomes & winding cobblestone path from Verdant Meadows (`1x`) to Numeria Citadel (`10x`) | `VS-M1` B3 (P0) | **Production Ready** | `GDD.md` 10 regions |
| `map_world_numeria_portrait` | Numeria World Map (Portrait) | World Map | Vector Concept → Optimized Raster (`assets/img/map/`) | Portrait (scrolls inside `720×1280` viewport) | `720×1600` (`166.5 KB`) | PNG | Water/star shimmer | Vertical S-curve ascending kingdom (`1. Verdant Meadows` south to `10. Numeria Citadel` north) scrolled vertically inside the fixed `720×1280` portrait viewport | `VS-M1` B3 (P0) | **Production Ready** | `map_world_numeria` |
| `map_node_unlocked` | Region Node (Unlocked) | World Map | SVG (`assets/svg/map_node_unlocked.svg`) → PNG (`assets/img/map/`) | Shared | `96×96` (`10.0 KB`) | PNG (alpha) + SVG master | Soft pulse scale | Ornate golden compass medallion with emerald gem center | `VS-M1` B3 (P0) | **Production Ready** | Vector UI kit |
| `map_node_cleared` | Region Node (Cleared) | World Map | SVG (`assets/svg/map_node_cleared.svg`) → PNG (`assets/img/map/`) | Shared | `96×96` (`13.0 KB`) | PNG (alpha) + SVG master | Subtle sparkle | Golden medallion crowned with a radiant Prime Seal crown & star halo | `VS-M1` B3 (P0) | **Production Ready** | `map_node_unlocked` |
| `map_node_locked` | Region Node (Locked) | World Map | SVG (`assets/svg/map_node_locked.svg`) → PNG (`assets/img/map/`) | Shared | `96×96` (`6.0 KB`) | PNG (alpha) + SVG master | None | Weathered stone medallion bound with crossed arcane chains & padlock | `VS-M1` B3 (P0) | **Production Ready** | Vector UI kit |
| `map_stage_pins` | Stage Pin Set (3-state) | World Map | SVG (`assets/svg/map_stage_pins.svg`) → PNG (`assets/img/map/`) | Shared | `192×64` (`3×64×64`, `5.7 KB`) | PNG (alpha) + SVG master | Hover lift | Scroll (Exploration), Crossed Spark (Challenge), Horned Crown (Guardian) | `VS-M1` B3 (P0) | **Production Ready** | Region drawer |
| `map_player_marker` | Arithmancer Map Token | World Map | Derived from Batch 2 (`assets/img/map/`) | Shared | `72×72` (`3.7 KB`) | PNG (alpha) | Hop tween | Chibi bust token of Apprentice Arithmancer in golden pointer ring anchored above active region node | `VS-M1` B3 (P1) | **Production Ready** | `char_skin_apprentice` |

---

## 3. Ten World Environments (Stage Backgrounds)

*Region 1 (`bg_region_01` + `bg_region_01_portrait` + `env_props_region_01`) is produced in **`VS-M1`**. Regions 2–10 follow the exact validated template in **`Full-M4+`** (including matching `bg_region_XX_portrait` variants when each region enters production).*

| Asset ID | Asset Name | Category | Source Pipeline | Orientation | Dimensions | Format | Animation | Visual Description | Batch / Priority | Status | Dependencies |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| `bg_region_01` | Verdant Meadows (Landscape) | Environment | Vector Concept → Optimized Raster (`assets/img/env/`) | Landscape | `1280×720` (`62.4 KB`) | PNG | Engine pollen motes | Rolling emerald hills, warm meadow sky, clear lower ground stage (`y: 440–550`) above 4-card answer tray | `VS-M1` B3 (P0) | **Production Ready** | `M1_PRODUCTION_GUIDE` |
| `bg_region_01_portrait` | Verdant Meadows (Portrait) | Environment | Vector Concept → Optimized Raster (`assets/img/env/`) | Portrait | `720×1280` (`46.5 KB`) | PNG | Engine pollen motes | Tall sunlit canopy + distant cottage spires above ground arena (`y: 420–486`) & calm shaded lower tray backdrop (`y: 486–1280`) | `VS-M1` B3 (P0) | **Production Ready** | `bg_region_01` |
| `env_props_region_01` | Verdant Meadows Props Sheet | Environment | Vector Concept → Transparent Sheet (`assets/img/env/`) | Shared | `512×256` (`2×2` of `256×128`, `17.2 KB`) | PNG (alpha) | Gentle sway/glow | `0`: Village Welcome Signpost (Exploration); `1`: Wildflower Meadow Patch; `2`: Mossy Garden Gate Arch (Challenge); `3`: Rune Standing Monolith (Guardian) | `VS-M1` B3 (P0) | **Production Ready** | `bg_region_01` |
| `bg_region_02` | Crystal Shores (+ Portrait) | Environment | Vector Concept → Optimized Raster (`assets/img/env/`) | Dual (`L+P`) | `1280×720` / `720×1280` | PNG | Engine bubbles | Sandy cove, giant translucent teal crystals, gentle ocean horizon | `Full-M4+` (P1) | **Production Ready** | `VS-M1` validated |
| `bg_region_03` | Emberwood Forest (+ Portrait) | Environment | Vector Concept → Optimized Raster (`assets/img/env/`) | Dual (`L+P`) | `1280×720` / `720×1280` | PNG | Engine embers | Ancient amber-leafed trees, glowing hanging rune lanterns, forest path | `Full-M4+` (P1) | **Production Ready** | `VS-M1` validated |
| `bg_region_04` | Frostpeak (+ Portrait) | Environment | Vector Concept → Optimized Raster (`assets/img/env/`) | Dual (`L+P`) | `1280×720` / `720×1280` | PNG | Engine snowfall | Ice-carved mountain ledge, pale-blue glaciers, aurora sky | `Full-M4+` (P1) | **Production Ready** | `VS-M1` validated |
| `bg_region_05` | Sunspire Desert (+ Portrait) | Environment | Vector Concept → Optimized Raster (`assets/img/env/`) | Dual (`L+P`) | `1280×720` / `720×1280` | PNG | Engine shimmer | Golden sand dunes, sandstone obelisks, palm oasis | `Full-M4+` (P1) | **Production Ready** | `VS-M1` validated |
| `bg_region_06` | Mystic Hollow (+ Portrait) | Environment | Vector Concept → Optimized Raster (`assets/img/env/`) | Dual (`L+P`) | `1280×720` / `720×1280` | PNG | Engine spore glow | Twilight cavern grove with luminescent violet mushrooms & mist | `Full-M4+` (P1) | **Production Ready** | `VS-M1` validated |
| `bg_region_07` | Ashen Caldera (+ Portrait) | Environment | Vector Concept → Optimized Raster (`assets/img/env/`) | Dual (`L+P`) | `1280×720` / `720×1280` | PNG | Engine rising ash | Basalt forge bridge over magma channels, smoky crimson sky | `Full-M4+` (P1) | **Production Ready** | `VS-M1` validated |
| `bg_region_08` | Celestial Isles (+ Portrait) | Environment | Vector Concept → Optimized Raster (`assets/img/env/`) | Dual (`L+P`) | `1280×720` / `720×1280` | PNG | Engine cloud drift | Floating marble sky terrace, golden arches, sunlit cloud sea | `Full-M4+` (P1) | **Production Ready** | `VS-M1` validated |
| `bg_region_09` | Moonveil Realm (+ Portrait) | Environment | Vector Concept → Optimized Raster (`assets/img/env/`) | Dual (`L+P`) | `1280×720` / `720×1280` | PNG | Engine star twinkle | Obsidian starlit bridge, crescent monoliths, indigo nebula | `Full-M4+` (P1) | **Production Ready** | `VS-M1` validated |
| `bg_region_10` | Numeria Citadel (+ Portrait) | Environment | Vector Concept → Optimized Raster (`assets/img/env/`) | Dual (`L+P`) | `1280×720` / `720×1280` | PNG | Engine arcane arcs | Grand royal throne hall with floating golden gears & shattered Grand Abacus | `Full-M4+` (P1) | **Production Ready** | `VS-M1` validated |

---

## 4. Character Assets (Adventurer & Skins)

*Shared across both orientations. Grid: `1024×512` (`4×2` of `256×256` cells: Row 0 = Idle 4f; Row 1 = Cast Spell 2f + Celebrate 2f).*

| Asset ID | Asset Name | Category | Source Pipeline | Orientation | Dimensions | Format | Animation | Visual Description | Batch / Priority | Status | Dependencies |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| `char_skin_apprentice` | Apprentice Arithmancer | Character | AI-Assisted Raster | Shared | `1024×512` (`256×256` cells, `208.7 KB`) | PNG (alpha) | Idle / Cast / Cheer | Young mage in indigo-and-gold travel tunic wielding an Astrolabe staff | `VS-M1` B2 (P0) | **Production Ready** | `M1_PRODUCTION_GUIDE` |
| `char_skin_coral` | Coral Diver Cloak | Character | Derived Variant (`assets/src_concept/m6_cosmetics/`) | Shared | `1024×512` (`256×256` cells) | PNG (alpha) | Idle / Cast / Cheer | Sea-teal hooded cloak with pearl clasps & trident astrolabe | `Full-M6` (P2) | **Production Ready** | `char_skin_apprentice` |
| `char_skin_ember` | Emberweave Mantle | Character | Derived Variant (`assets/src_concept/m6_cosmetics/`) | Shared | `1024×512` (`256×256` cells) | PNG (alpha) | Idle / Cast / Cheer | Crimson-amber forest mantle with glowing lantern charm | `Full-M6` (P2) | **Production Ready** | `char_skin_apprentice` |
| `char_skin_archmage` | Starlight Archmage Robe | Character | Derived Variant (`assets/src_concept/m6_cosmetics/`) | Shared | `1024×512` (`256×256` cells) | PNG (alpha) | Idle / Cast / Cheer | Celestial violet-and-gold robe with orbiting numeral halo | `Full-M6` (P2) | **Production Ready** | `char_skin_apprentice` |

---

## 5. Companion Assets

*Shared across both orientations. Grid: `512×256` (`4×2` of `128×128` cells: Row 0 = Idle 4f; Row 1 = Cheer 4f).*

| Asset ID | Asset Name | Category | Source Pipeline | Orientation | Dimensions | Format | Animation | Visual Description | Batch / Priority | Status | Dependencies |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| `comp_piko` | Piko the Number Sprite | Companion | AI-Assisted Raster | Shared | `512×256` (`128×128` cells, `113.1 KB`) | PNG (alpha) | Idle / Cheer | Cheerful golden wisp wearing a tiny wizard cap with cyan eyes | `VS-M1` B2 (P0) | **Production Ready** | `M1_PRODUCTION_GUIDE` |
| `comp_lumi` | Lumi the Crystal Fox | Companion | Vector-to-Raster (`assets/src_concept/m6_cosmetics/`) | Shared | `512×256` (`128×128` cells) | PNG (alpha) | Idle / Cheer | Sleek arctic-teal fox cub with translucent prism tail tip | `Full-M6` (P2) | **Production Ready** | `comp_piko` spec |
| `comp_pip` | Pip the Emberling | Companion | Vector-to-Raster (`assets/src_concept/m6_cosmetics/`) | Shared | `512×256` (`128×128` cells) | PNG (alpha) | Idle / Cheer | Tiny friendly flame-drake with warm amber scales | `Full-M6` (P2) | **Production Ready** | `comp_piko` spec |
| `comp_astrel` | Astrel the Star Owl | Companion | Vector-to-Raster (`assets/src_concept/m6_cosmetics/`) | Shared | `512×256` (`128×128` cells) | PNG (alpha) | Idle / Cheer | Miniature starry-feathered owl wearing tiny brass spectacles | `Full-M6` (P2) | **Production Ready** | `comp_piko` spec |

---

## 6. Guardian (Boss) & Enemy Assets

### Regular Enemies (`768×384`, `4×2` of `192×192` cells: Row 0 = Idle 4f; Row 1 = Hit 2f + Purify 2f)
| Asset ID | Asset Name | Category | Source Pipeline | Orientation | Dimensions | Format | Animation | Visual Description | Batch / Priority | Status | Dependencies |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| `enemy_discord_slime` | Discord Slime | Enemy | Vector-to-Raster (`assets/svg/enemy_discord_slime.svg`) | Shared | `768×384` (`192×192` cells, `113.8 KB`) | PNG (alpha) + SVG master | Idle / Hit / Purify | Friendly bouncy lavender-tinted jelly creature with swirling haze markings | `VS-M1` B2 (P0) | **Production Ready** | `AdventureGameplayScene` |
| `enemy_rune_construct` | Fractured Rune Golem | Enemy | Vector-to-Raster (`assets/src_concept/m4_expansion/`) | Shared | `768×384` (`192×192` cells) | PNG (alpha) | Idle / Hit / Purify | Floating stone/crystal fragment with glowing shards | `Full-M4+` (P1) | **Production Ready** | `AdventureGameplayScene` |
| `enemy_astral_wisp` | Void Wisp | Enemy | Vector-to-Raster (`assets/src_concept/m4_expansion/`) | Shared | `768×384` (`192×192` cells) | PNG (alpha) | Idle / Hit / Purify | Swirling indigo-and-gold spirit carrying a broken abacus ring | `Full-M4+` (P1) | **Production Ready** | `AdventureGameplayScene` |

### Region Guardians (`1280×640`, `4×2` of `320×320` cells: Row 0 = Idle 4f; Row 1 = Hit/React 2f + Defeated/Purified 2f)
| Asset ID | Asset Name | Category | Source Pipeline | Orientation | Dimensions | Format | Animation | Visual Description | Batch / Priority | Status | Dependencies |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| `boss_01_bramblehorn` | Bramblehorn, Moss Stag | Guardian | AI-Assisted Raster | Shared | `1280×640` (`320×320` cells, `306.9 KB`) | PNG (alpha) | Idle / Hit / Purified | Noble friendly stag with leafy moss antlers wrapped in soft Discord vines | `VS-M1` B2 (P0) | **Production Ready** | `M1_PRODUCTION_GUIDE` |
| `boss_02_coralia` | Coralia, Tideweaver | Guardian | Vector-to-Raster (`assets/src_concept/m4_expansion/`) | Shared | `1280×640` (`320×320` cells, `91.8 KB`) | PNG (alpha) | Idle / Hit / Purified | Graceful sea-serpent siren crowned with glowing twin prism shells | `Full-M4+` (P1) | **Production Ready** | `bg_region_02` |
| `boss_03_ignisprout` | Ignisprout, Barkwarden | Guardian | Vector-to-Raster (`assets/src_concept/m4_expansion/`) | Shared | `1280×640` (`320×320` cells, `91.5 KB`) | PNG (alpha) | Idle / Hit / Purified | Towering autumn treant bearing three glowing amber lantern branches | `Full-M4+` (P1) | **Production Ready** | `bg_region_03` |
| `boss_04_glacius` | Glacius, Summit Sentinel | Guardian | Vector-to-Raster (`assets/src_concept/m4_expansion/`) | Shared | `1280×640` (`320×320` cells, `69.7 KB`) | PNG (alpha) | Idle / Hit / Purified | Crystalline ice golem with four hovering frost-rune shoulders | `Full-M4+` (P1) | **Production Ready** | `bg_region_04` |
| `boss_05_solankh` | Solankh, Dune Sphinx | Guardian | Vector-to-Raster (`assets/src_concept/m4_expansion/`) | Shared | `1280×640` (`320×320` cells, `68.2 KB`) | PNG (alpha) | Idle / Hit / Purified | Winged sandstone sphinx wearing a five-pointed solar collar | `Full-M4+` (P1) | **Production Ready** | `bg_region_05` |
| `boss_06_umbramoth` | Umbramoth, Lantern Sage | Guardian | Vector-to-Raster (`assets/src_concept/m4_expansion/`) | Shared | `1280×640` (`320×320` cells, `95.8 KB`) | PNG (alpha) | Idle / Hit / Purified | Mystical giant lunar moth with hexagonal stained-glass wings | `Full-M4+` (P1) | **Production Ready** | `bg_region_06` |
| `boss_07_pyroclast` | Pyroclast, Forge Wyrm | Guardian | Vector-to-Raster (`assets/src_concept/m4_expansion/`) | Shared | `1280×640` (`320×320` cells, `76.3 KB`) | PNG (alpha) | Idle / Hit / Purified | Obsidian magma dragon with glowing forge vents along its crest | `Full-M4+` (P1) | **Production Ready** | `bg_region_07` |
| `boss_08_aetherion` | Aetherion, Sky Automaton | Guardian | Vector-to-Raster (`assets/src_concept/m4_expansion/`) | Shared | `1280×640` (`320×320` cells, `73.0 KB`) | PNG (alpha) | Idle / Hit / Purified | Floating brass-and-marble celestial sentinel with wing blades | `Full-M4+` (P1) | **Production Ready** | `bg_region_08` |
| `boss_09_nyxara` | Nyxara, Astral Owl | Guardian | Vector-to-Raster (`assets/src_concept/m4_expansion/`) | Shared | `1280×640` (`320×320` cells, `94.0 KB`) | PNG (alpha) | Idle / Hit / Purified | Cosmic owl draped in a starry cloak with crescent halo rings | `Full-M4+` (P1) | **Production Ready** | `bg_region_09` |
| `boss_10_archon_null` | Archon Null, Fractured Sovereign | Guardian | Vector-to-Raster (`assets/src_concept/m4_expansion/`) | Shared | `1280×640` (`320×320` cells, `74.9 KB`) | PNG (alpha) | Idle / Hit / Purified | Cloaked arcane monarch wielding a golden Grand Abacus halberd | `Full-M4+` (P1) | **Production Ready** | `bg_region_10` |

---

## 7. Gameplay UI Components

*All Batch 1 UI components are authored as scalable SVG masters (`assets/svg/*.svg`) and exported as transparent `@2x` PNG runtime textures (`assets/img/ui/*.png`) for pixel-exact Phaser `3.90.0` `nineslice` rendering across Landscape (`1280×720`) and Portrait (`720×1280`).*

| Asset ID | Asset Name | Category | Source Pipeline | Orientation | Source SVG / Runtime PNG Dimensions | Runtime Format | Animation | Visual Description | Batch / Priority | Status | Dependencies |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| `ui_btn_primary` | Primary Gold Button | Gameplay UI | SVG / Vector | Shared (9-slice) | SVG `280×64` → PNG `560×128` (`@2x`) | PNG (alpha) + SVG master | Hover/press scale | Beveled golden fantasy plaque with subtle corner studs | `VS-M1` B1 (P0) | **Production Ready** | `FantasyButton` |
| `ui_btn_secondary` | Secondary Blue Button | Gameplay UI | SVG / Vector | Shared (9-slice) | SVG `240×58` → PNG `480×116` (`@2x`) | PNG (alpha) + SVG master | Hover/press scale | Deep sapphire-slate beveled plaque with silver trim | `VS-M1` B1 (P0) | **Production Ready** | `FantasyButton` |
| `ui_panel_frame` | Ornate Modal Panel | Gameplay UI | SVG / Vector | Shared (9-slice) | SVG `600×420` → PNG `1200×840` (`@2x`) | PNG (alpha) + SVG master | Pop-in scale | Deep slate frame with filigree brass corners & inner border | `VS-M1` B1 (P0) | **Production Ready** | `FantasyPanel` |
| `ui_card_answer` | Parchment Answer Rune | Gameplay UI | SVG / Vector | Shared (9-slice: `240×110` L / `296×140` P) | SVG `280×130` → PNG `560×260` (`@2x`) | PNG (alpha) + SVG master | Hover / shake | Warm cream parchment stone tablet with corner runes | `VS-M1` B1 (P0) | **Production Ready** | `AnswerCard` |
| `ui_plaque_equation` | Equation Spell Plaque | Gameplay UI | SVG / Vector | Shared (9-slice: `520×130` L / `620×130` P) | SVG `560×130` → PNG `1120×260` (`@2x`) | PNG (alpha) + SVG master | Pulse on prompt | Dark arcane slate scroll with brass rivets & glowing rim | `VS-M1` B1 (P0) | **Production Ready** | Gameplay scenes |
| `ui_hud_bar` | Top HUD Strip | Gameplay UI | SVG / Vector | Shared (9-slice: `1280×72` L / `720×114` P) | SVG `512×114` → PNG `1024×228` (`@2x`) | PNG (alpha) + SVG master | None | Semi-transparent slate ribbon with thin gold bottom filigree | `VS-M1` B1 (P0) | **Production Ready** | `HudBar` |
| `ui_timer_pill` | Arcane Timer Pill | Gameplay UI | SVG / Vector | Shared | SVG `140×46` → PNG `280×92` (`@2x`) | PNG (alpha) + SVG master | Pulse `<= 15s` | Rounded brass-rimmed hourglass badge for countdown text | `VS-M1` B1 (P0) | **Production Ready** | `HudBar` |
| `ui_health_bar` | Boss & Stage Progress Bar (3-row sheet) | Gameplay UI | SVG / Vector | Shared (9-slice: `420×30` L / `560×30` P) | SVG `440×96` → PNG `880×192` (`3×880×64` `@2x`) | PNG (alpha) + SVG master | Smooth fill tween | 3-row sheet: Trough (`0`), Tintable Fill (`1`), Gold Frame (`2`) | `VS-M1` B1 (P0) | **Production Ready** | `HudBar`, Boss UI |
| `ui_lang_selector` | Language Toggle Pill (2-state sheet) | Gameplay UI | SVG / Vector | Shared | SVG `180×96` → PNG `360×192` (`2×360×96` `@2x`) | PNG (alpha) + SVG master | Slide toggle | 2-state sheet: Row 0 `EN` active, Row 1 `ID` active | `VS-M1` B1 (P0) | **Production Ready** | `SettingsModal` |

---

## 8. Visual Effects (VFX)

*Dedicated visual-effect spritesheets (distinct from UI components).*

| Asset ID | Asset Name | Category | Source Pipeline | Orientation | Dimensions | Format | Animation | Visual Description | Batch / Priority | Status | Dependencies |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| `vfx_spell_orb` | Numerical Magic Projectile | VFX | Vector-to-Raster (`assets/svg/vfx_spell_orb.svg`) | Shared | `256×64` (`4×64×64`, `13.1 KB`) | PNG (alpha) + SVG master | 4f spin + trail | Luminous cyan-gold arcane bolt fired on correct answers | `VS-M1` B2 (P0) | **Production Ready** | Gameplay scenes |
| `vfx_particle_spark` | Sparkle & Star Particle Sheet | VFX | SVG / Vector | Shared | SVG `128×32` → PNG `256×64` (`4×64×64` `@2x`) | PNG (alpha) + SVG master | Particle emitter | 4-frame VFX sheet: soft glow dot, 4-point star, pollen mote, arcane shard (replaces missing legacy `'flares'`) | `VS-M1` B1 (P0) | **Production Ready** | `ResultScene`, Boss VFX |

---

## 9. Icons & Collectibles

*Batch 1 icons (`icon_*`) are authored as clean scalable SVGs (`assets/svg/*.svg`) and exported as transparent `@2x` PNGs (`assets/img/icons/*.png`) for crisp Phaser rendering and uniform spritesheet slicing.*

| Asset ID | Asset Name | Category | Source Pipeline | Orientation | Source SVG / Runtime PNG Dimensions | Format | Animation | Visual Description | Batch / Priority | Status | Dependencies |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| `icon_coin` | Numeria Gold Coin | Icons | SVG / Vector | Shared | SVG `64×64` → PNG `128×128` (`@2x`) | PNG (alpha) + SVG master | Optional spin | Embossed gold coin stamped with an abacus motif | `VS-M1` B1 (P0) | **Production Ready** | `RewardManager` |
| `icon_star_filled` | Earned Star | Icons | SVG / Vector | Shared | SVG `64×64` → PNG `128×128` (`@2x`) | PNG (alpha) + SVG master | Pop overshoot | Radiant beveled golden 5-point star | `VS-M1` B1 (P0) | **Production Ready** | `StarRatingBar` |
| `icon_star_empty` | Empty Star Slot | Icons | SVG / Vector | Shared | SVG `64×64` → PNG `128×128` (`@2x`) | PNG (alpha) + SVG master | None | Recessed dark-slate star socket with muted gold rim | `VS-M1` B1 (P0) | **Production Ready** | `StarRatingBar` |
| `icon_heart_full` | Focus Heart (Full) | Icons | SVG / Vector | Shared | SVG `64×64` → PNG `128×128` (`@2x`) | PNG (alpha) + SVG master | Pulse at 1 left | Ruby-pink (`#FF6B7A`/`#E03E52`) Focus Heart for Challenge & Guardian Battle | `VS-M1` B1 (P0) | **Production Ready** | `HudBar` |
| `icon_heart_broken` | Focus Heart (Depleted) | Icons | SVG / Vector | Shared | SVG `64×64` → PNG `128×128` (`@2x`) | PNG (alpha) + SVG master | Shake on loss | Dimmed cracked slate heart outline | `VS-M1` B1 (P0) | **Production Ready** | `HudBar` |
| `icon_hud_controls` | Control Icon Set (7 frames) | Icons | SVG / Vector | Shared | SVG `448×64` → PNG `896×128` (`7×128×128` `@2x`) | PNG (alpha) + SVG master | None | Pause, Speaker On, Muted, Settings Gear, Close X, Padlock, Globe/Language | `VS-M1` B1 (P0) | **Production Ready** | `HudBar`, `SettingsModal` |
| `icon_modes` | Mode Emblem Set (4 frames) | Icons | SVG / Vector | Shared | SVG `512×128` → PNG `1024×256` (`4×256×256` `@2x`) | PNG (alpha) + SVG master | Subtle float | Compass (Adventure), Tome (Practice), Hourglass (Time Attack), Chest (Collection) | `VS-M1` B1 (P0) | **Production Ready** | `MainMenuScene` |
| `relic_01_unity` | Seed of Unity Relic | Collectibles | SVG (`assets/svg/relic_01_unity.svg`) → PNG (`assets/img/ui/`) | Shared | `128×128` (`22.6 KB`) | PNG (alpha) + SVG master | Glow pulse | Verdant Meadows Prime Seal: glowing golden acorn-crystal wrapped in emerald leaves | `VS-M1` B3 (P0) | **Production Ready** | `boss_01_bramblehorn` |
| `relic_set_02_10` | Prime Seal Relics (2–10) | Collectibles | Vector-to-Raster (`assets/src_concept/m4_expansion/`) | Shared | `640×256` (`5×2` of `128×128`) | PNG (alpha) | Glow on unlock | Remaining 9 regional Prime Seals (`relic_02`–`relic_10`) | `Full-M4+` (P1) | **Production Ready** | Regions 2–10 |

---

## 10. Achievement Illustrations

| Asset ID | Asset Name | Category | Source Pipeline | Orientation | Dimensions | Format | Animation | Visual Description | Batch / Priority | Status | Dependencies |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| `ach_badge_locked` | Locked Achievement Crest | Achievement | Vector-to-Raster (`assets/src_concept/m6_cosmetics/`) | Shared | `192×192` (`@2x`) | PNG (alpha) | None | Dark pewter octagonal crest with faint question rune | `Full-M6` (P2) | **Production Ready** | `CollectionScene` |
| `ach_icons_sheet` | 12 Achievement Medallions | Achievement | Vector-to-Raster (`assets/src_concept/m6_cosmetics/`) | Shared | `384×288` (`4×3` of `96×96`) | PNG (alpha) | Toast shine | 12 distinct gold/enamel badges matching `GDD.md` §10 achievements | `Full-M6` (P2) | **Production Ready** | `achievements.config.js` |

---

## 11. Result Screen Illustrations

| Asset ID | Asset Name | Category | Source Pipeline | Orientation | Dimensions | Format | Animation | Visual Description | Batch / Priority | Status | Dependencies |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| `illus_result_stage_clear` | Stage Clear Banner Crest | Result Screen | SVG (`assets/svg/illus_result_stage_clear.svg`) → PNG (`assets/img/ui/`) | Shared | `420×200` (`44.9 KB`) | PNG (alpha) + SVG master | Ribbon glow | Golden laurel wreath framing an open glowing spellbook & light rays | `VS-M1` B3 (P0) | **Production Ready** | `ResultScene` |
| `illus_result_regroup` | Gentle Regroup Vignette | Result Screen | Batch 2 Composite (`assets/img/ui/`) | Shared | `360×200` (`54.5 KB`) | PNG (alpha) | Soft breath bob | Adventurer & Piko resting by a warm glowing lantern, encouraging retry | `VS-M1` B3 (P0) | **Production Ready** | `ResultScene` |
| `illus_result_kingdom_win` | Numeria Restored Finale | Result Screen | Vector Concept → Optimized Raster (`assets/img/ui/`) | Dual (`L+P`) | `1280×720` / `720×1280` | PNG | Particle fireworks | Whole Grand Abacus shining above sunlit Numeria Citadel with all Guardians purified | `Full-M4+` (P1) | **Production Ready** | `ResultScene` (Finale) |

---

## 12. Audio & Sound Effects

*Shared across both orientations. Target total audio footprint `< 4.5 MB` (down from single `4.08 MB` legacy BGM).*

| Asset ID | Asset Name | Category | Source Pipeline | Orientation | Duration / Spec | Format | Loop | Description | Batch / Priority | Status | Dependencies |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- | :---: | :--- | :--- |
| `audio_bgm_menu` | Kingdom of Numeria Theme | Audio (BGM) | Procedural Orchestral Synth (`assets/src_concept/batch4_audio/`) | Shared | `65.45s`, `791.0 KB` | MP3 | Yes | Warm orchestral-harp, flute & string fantasy overture (`3/4`, seamless loop) | `VS-M1` B4 (P0) | **Production Ready** | `AudioManager` |
| `audio_bgm_adventure` | Roads of Discovery | Audio (BGM) | Procedural Orchestral Synth (`assets/src_concept/batch4_audio/`) | Shared | `77.14s`, `951.4 KB` | MP3 | Yes | Upbeat lighthearted lute, pizzicato strings, marimba & flute (`4/4`, seamless loop) | `VS-M1` B4 (P0) | **Production Ready** | `AudioManager` |
| `audio_bgm_boss` | Clash of the Seals | Audio (BGM) | Procedural Orchestral Synth (`assets/src_concept/batch4_audio/`) | Shared | `60.00s`, `1002.1 KB` | MP3 | Yes | Energetic heroic brass, timpani & staccato strings (exciting, not harsh) | `VS-M1` B4 (P0) | **Production Ready** | `AudioManager` |
| `audio_sfx_click` | UI Rune Click | Audio (SFX) | Procedural Audio (`assets/src_concept/batch4_audio/`) | Shared | `0.14s`, `1.7 KB` | MP3 | No | Crisp wooden/crystal tap (mono, `< 10ms` onset) | `VS-M1` B4 (P0) | **Production Ready** | `FantasyButton` |
| `audio_sfx_correct` | Spell Cast & Hit | Audio (SFX) | Procedural Audio (`assets/src_concept/batch4_audio/`) | Shared | `0.50s`, `4.7 KB` | MP3 | No | Bright harp/chime sparkle resolving upward (mono) | `VS-M1` B4 (P0) | **Production Ready** | Gameplay scenes |
| `audio_sfx_wrong` | Gentle Fizzle | Audio (SFX) | Procedural Audio (`assets/src_concept/batch4_audio/`) | Shared | `0.42s`, `3.1 KB` | MP3 | No | Soft muted low woodwind descending interval (non-jarring, mono) | `VS-M1` B4 (P0) | **Production Ready** | Gameplay scenes |
| `audio_sfx_star` | Star Chime | Audio (SFX) | Procedural Audio (`assets/src_concept/batch4_audio/`) | Shared | `0.52s`, `4.1 KB` | MP3 | No | Ascending celesta chime (mono, pitch-shifted per star in engine) | `VS-M1` B4 (P0) | **Production Ready** | `StarRatingBar` |
| `audio_sfx_win` | Stage & Boss Victory Fanfare | Audio (SFX) | Procedural Audio (`assets/src_concept/batch4_audio/`) | Shared | `2.45s`, `27.9 KB` | MP3 | No | Triumphant brass, harp & glockenspiel flourish (stereo) | `VS-M1` B4 (P0) | **Production Ready** | `ResultScene` |
| `audio_sfx_lose` | Gentle Regroup Chord | Audio (SFX) | Procedural Audio (`assets/src_concept/batch4_audio/`) | Shared | `1.75s`, `23.6 KB` | MP3 | No | Soft descending flute & harp resolution (encouraging retry, stereo) | `VS-M1` B4 (P0) | **Production Ready** | `ResultScene` |
| `audio_sfx_unlock` | Achievement & Purchase Fanfare | Audio (SFX) | Procedural Audio (`assets/src_concept/m6_cosmetics/`) | Shared | `1.15s`, `< 80 KB` | MP3 | No | Sparkling treasure-chest chime | `Full-M6` (P2) | **Production Ready** | `RewardManager` |

---

## 13. Typography & Font Assets

*Self-hosted open-license (OFL) webfont files in `assets/fonts/` for EN & ID glyph coverage.*

| Asset ID | Asset Name | Category | Source Pipeline | Orientation | File Set / Weights | Format | Animation | Description | Batch / Priority | Status | Dependencies |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| `font_fredoka_ui` | Fredoka Display & Numerals | Typography | Self-Hosted Font (OFL) | Shared | Variable (`400–700`, covers `600`/`700`) | WOFF2 | N/A | Rounded fantasy display titles, headings, equation plaques, and answer numerals (`assets/fonts/Fredoka-Variable-Latin.woff2`) | `VS-M1` B1 (P0) | **Production Ready** | `DESIGN_SYSTEM.md` §3 |
| `font_nunito_ui` | Nunito UI & Body | Typography | Self-Hosted Font (OFL) | Shared | Variable (`200–900`, covers `600`/`700`/`800`) | WOFF2 | N/A | Clean readable buttons, HUD counters, lore, settings, and EN/ID body copy (`assets/fonts/Nunito-Variable-Latin.woff2`) | `VS-M1` B1 (P0) | **Production Ready** | `DESIGN_SYSTEM.md` §3 |
