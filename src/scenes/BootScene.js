import { THEME } from '../config/theme.tokens.js';
import { i18n } from '../localization/index.js';
import { saveManager } from '../managers/SaveManager.js';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    saveManager.load();

    const w = this.cameras.main.width;
    const h = this.cameras.main.height;

    this.cameras.main.setBackgroundColor(THEME.colors.bgCanvasHex);

    const loadingText = this.add
      .text(w / 2, h / 2 - 48, i18n.t('common.loading'), {
        fontFamily: THEME.fonts.display,
        fontSize: w < 800 ? '28px' : '34px',
        fontStyle: '700',
        color: THEME.colors.textGold,
        stroke: THEME.colors.inkHex,
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    const barW = Math.min(360, w - 96);
    const barH = 28;
    const box = this.add.graphics();
    box.fillStyle(THEME.colors.surfaceSlate, 1);
    box.fillRoundedRect(w / 2 - barW / 2 - 4, h / 2 - barH / 2 - 4, barW + 8, barH + 8, 14);
    box.lineStyle(3, THEME.colors.gold, 1);
    box.strokeRoundedRect(w / 2 - barW / 2 - 4, h / 2 - barH / 2 - 4, barW + 8, barH + 8, 14);

    const fill = this.add.graphics();

    this.load.on('progress', (val) => {
      fill.clear();
      const fw = Math.max(12, Math.round(barW * val));
      fill.fillStyle(THEME.colors.gold, 1);
      fill.fillRoundedRect(w / 2 - barW / 2, h / 2 - barH / 2, fw, barH, 10);
    });

    this.load.on('loaderror', (file) => {
      console.error(`[BootScene] Failed to load asset: ${file.key} (${file.url})`);
    });

    this.load.on('complete', () => {
      fill.destroy();
      box.destroy();
      loadingText.destroy();
    });

    // Batch 1 — Shared Vector UI, Icons & VFX
    this.load.image('ui_btn_primary', 'assets/img/ui/ui_btn_primary.png');
    this.load.image('ui_btn_secondary', 'assets/img/ui/ui_btn_secondary.png');
    this.load.image('ui_panel_frame', 'assets/img/ui/ui_panel_frame.png');
    this.load.image('ui_card_answer', 'assets/img/ui/ui_card_answer.png');
    this.load.image('ui_plaque_equation', 'assets/img/ui/ui_plaque_equation.png');
    this.load.image('ui_hud_bar', 'assets/img/ui/ui_hud_bar.png');
    this.load.image('ui_timer_pill', 'assets/img/ui/ui_timer_pill.png');
    this.load.spritesheet('ui_health_bar', 'assets/img/ui/ui_health_bar.png', { frameWidth: 880, frameHeight: 64 });
    this.load.spritesheet('ui_lang_selector', 'assets/img/ui/ui_lang_selector.png', { frameWidth: 360, frameHeight: 96 });

    this.load.image('icon_coin', 'assets/img/icons/icon_coin.png');
    this.load.image('icon_star_filled', 'assets/img/icons/icon_star_filled.png');
    this.load.image('icon_star_empty', 'assets/img/icons/icon_star_empty.png');
    this.load.image('icon_heart_full', 'assets/img/icons/icon_heart_full.png');
    this.load.image('icon_heart_broken', 'assets/img/icons/icon_heart_broken.png');
    this.load.spritesheet('icon_hud_controls', 'assets/img/icons/icon_hud_controls.png', { frameWidth: 128, frameHeight: 128 });
    this.load.spritesheet('icon_modes', 'assets/img/icons/icon_modes.png', { frameWidth: 256, frameHeight: 256 });
    this.load.spritesheet('vfx_particle_spark', 'assets/img/vfx/vfx_particle_spark.png', { frameWidth: 64, frameHeight: 64 });

    // Batch 2 — Characters, Companion, Enemies & Spell Orb VFX
    this.load.spritesheet('char_skin_apprentice', 'assets/img/chars/char_skin_apprentice.png', { frameWidth: 256, frameHeight: 256 });
    this.load.spritesheet('comp_piko', 'assets/img/chars/comp_piko.png', { frameWidth: 128, frameHeight: 128 });
    this.load.spritesheet('enemy_discord_slime', 'assets/img/chars/enemy_discord_slime.png', { frameWidth: 192, frameHeight: 192 });
    this.load.spritesheet('boss_01_bramblehorn', 'assets/img/chars/boss_01_bramblehorn.png', { frameWidth: 320, frameHeight: 320 });
    this.load.spritesheet('vfx_spell_orb', 'assets/img/vfx/vfx_spell_orb.png', { frameWidth: 64, frameHeight: 64 });

    // Batch 3 — Main Menu, World Map, Region 1 & Result Art
    this.load.image('bg_menu_main', 'assets/img/env/bg_menu_main.png');
    this.load.image('bg_menu_main_portrait', 'assets/img/env/bg_menu_main_portrait.png');
    this.load.image('logo_game_title', 'assets/img/ui/logo_game_title.png');
    this.load.image('ui_menu_mascot', 'assets/img/ui/ui_menu_mascot.png');
    this.load.image('map_world_numeria', 'assets/img/map/map_world_numeria.png');
    this.load.image('map_world_numeria_portrait', 'assets/img/map/map_world_numeria_portrait.png');
    this.load.image('map_node_unlocked', 'assets/img/map/map_node_unlocked.png');
    this.load.image('map_node_cleared', 'assets/img/map/map_node_cleared.png');
    this.load.image('map_node_locked', 'assets/img/map/map_node_locked.png');
    this.load.spritesheet('map_stage_pins', 'assets/img/map/map_stage_pins.png', { frameWidth: 64, frameHeight: 64 });
    this.load.image('map_player_marker', 'assets/img/map/map_player_marker.png');
    this.load.image('bg_region_01', 'assets/img/env/bg_region_01.png');
    this.load.image('bg_region_01_portrait', 'assets/img/env/bg_region_01_portrait.png');
    this.load.spritesheet('env_props_region_01', 'assets/img/env/env_props_region_01.png', { frameWidth: 256, frameHeight: 128 });
    this.load.image('relic_01_unity', 'assets/img/ui/relic_01_unity.png');
    this.load.image('illus_result_stage_clear', 'assets/img/ui/illus_result_stage_clear.png');
    this.load.image('illus_result_regroup', 'assets/img/ui/illus_result_regroup.png');

    // M4 — Regions 2-10 Environments, Enemies, Guardians, Relics & Finale
    for (let i = 2; i <= 10; i += 1) {
      const num = String(i).padStart(2, '0');
      this.load.image(`bg_region_${num}`, `assets/img/env/bg_region_${num}.png`);
      this.load.image(`bg_region_${num}_portrait`, `assets/img/env/bg_region_${num}_portrait.png`);
    }
    this.load.spritesheet('enemy_rune_construct', 'assets/img/chars/enemy_rune_construct.png', { frameWidth: 192, frameHeight: 192 });
    this.load.spritesheet('enemy_astral_wisp', 'assets/img/chars/enemy_astral_wisp.png', { frameWidth: 192, frameHeight: 192 });

    const extraBossKeys = [
      'boss_02_coralia',
      'boss_03_ignisprout',
      'boss_04_glacius',
      'boss_05_solankh',
      'boss_06_umbramoth',
      'boss_07_pyroclast',
      'boss_08_aetherion',
      'boss_09_nyxara',
      'boss_10_archon_null',
    ];
    extraBossKeys.forEach((bk) => {
      this.load.spritesheet(bk, `assets/img/chars/${bk}.png`, { frameWidth: 320, frameHeight: 320 });
    });

    this.load.spritesheet('relic_set_02_10', 'assets/img/ui/relic_set_02_10.png', { frameWidth: 128, frameHeight: 128 });
    this.load.image('illus_result_kingdom_win', 'assets/img/ui/illus_result_kingdom_win.png');
    this.load.image('illus_result_kingdom_win_portrait', 'assets/img/ui/illus_result_kingdom_win_portrait.png');

    // M6 — Cosmetics (3 Skins + 3 Companions), Achievements & Unlock SFX
    ['char_skin_coral', 'char_skin_ember', 'char_skin_archmage'].forEach((sk) => {
      this.load.spritesheet(sk, `assets/img/chars/${sk}.png`, { frameWidth: 256, frameHeight: 256 });
    });
    ['comp_lumi', 'comp_pip', 'comp_astrel'].forEach((ck) => {
      this.load.spritesheet(ck, `assets/img/chars/${ck}.png`, { frameWidth: 128, frameHeight: 128 });
    });
    this.load.image('ach_badge_locked', 'assets/img/ui/ach_badge_locked.png');
    this.load.spritesheet('ach_icons_sheet', 'assets/img/ui/ach_icons_sheet.png', { frameWidth: 96, frameHeight: 96 });
    this.load.audio('audio_sfx_unlock', 'assets/audio/audio_sfx_unlock.mp3');

    // Batch 4 — Core BGM Loops & SFX
    this.load.audio('audio_bgm_menu', 'assets/audio/audio_bgm_menu.mp3');
    this.load.audio('audio_bgm_adventure', 'assets/audio/audio_bgm_adventure.mp3');
    this.load.audio('audio_bgm_boss', 'assets/audio/audio_bgm_boss.mp3');
    this.load.audio('audio_sfx_click', 'assets/audio/audio_sfx_click.mp3');
    this.load.audio('audio_sfx_correct', 'assets/audio/audio_sfx_correct.mp3');
    this.load.audio('audio_sfx_wrong', 'assets/audio/audio_sfx_wrong.mp3');
    this.load.audio('audio_sfx_star', 'assets/audio/audio_sfx_star.mp3');
    this.load.audio('audio_sfx_win', 'assets/audio/audio_sfx_win.mp3');
    this.load.audio('audio_sfx_lose', 'assets/audio/audio_sfx_lose.mp3');
  }

  async create() {
    this._registerAnimations();
    try {
      if (document?.fonts?.ready) {
        await Promise.race([document.fonts.ready, new Promise((res) => setTimeout(res, 250))]);
      }
    } catch {
      // Proceed gracefully if fonts API unavailable
    }
    this.scene.start('MainMenuScene');
  }

  _registerAnimations() {
    const ensure = (key, tex, start, end, frameRate, repeat) => {
      if (!this.anims.exists(key) && this.textures.exists(tex)) {
        this.anims.create({
          key,
          frames: this.anims.generateFrameNumbers(tex, { start, end }),
          frameRate,
          repeat,
        });
      }
    };

    const skinKeys = ['char_skin_apprentice', 'char_skin_coral', 'char_skin_ember', 'char_skin_archmage'];
    skinKeys.forEach((sk) => {
      ensure(`${sk}_idle`, sk, 0, 3, 6, -1);
      ensure(`${sk}_cast`, sk, 4, 5, 10, 0);
      ensure(`${sk}_cheer`, sk, 6, 7, 8, -1);
    });
    ensure('apprentice_idle', 'char_skin_apprentice', 0, 3, 6, -1);
    ensure('apprentice_cast', 'char_skin_apprentice', 4, 5, 10, 0);
    ensure('apprentice_cheer', 'char_skin_apprentice', 6, 7, 8, -1);

    const compKeys = ['comp_piko', 'comp_lumi', 'comp_pip', 'comp_astrel'];
    compKeys.forEach((ck) => {
      ensure(`${ck}_idle`, ck, 0, 3, 6, -1);
      ensure(`${ck}_cheer`, ck, 4, 7, 10, 0);
    });
    ensure('piko_idle', 'comp_piko', 0, 3, 6, -1);
    ensure('piko_cheer', 'comp_piko', 4, 7, 10, 0);

    // Canonical & Legacy-alias animations for all Enemies & Guardians
    const enemies = ['enemy_discord_slime', 'enemy_rune_construct', 'enemy_astral_wisp'];
    enemies.forEach((ek) => {
      ensure(`${ek}_idle`, ek, 0, 3, 7, -1);
      ensure(`${ek}_hit`, ek, 4, 5, 10, 0);
      ensure(`${ek}_purify`, ek, 6, 7, 8, 0);
    });
    ensure('slime_idle', 'enemy_discord_slime', 0, 3, 7, -1);
    ensure('slime_hit', 'enemy_discord_slime', 4, 5, 10, 0);
    ensure('slime_purify', 'enemy_discord_slime', 6, 7, 8, 0);

    const bosses = [
      'boss_01_bramblehorn',
      'boss_02_coralia',
      'boss_03_ignisprout',
      'boss_04_glacius',
      'boss_05_solankh',
      'boss_06_umbramoth',
      'boss_07_pyroclast',
      'boss_08_aetherion',
      'boss_09_nyxara',
      'boss_10_archon_null',
    ];
    bosses.forEach((bk) => {
      ensure(`${bk}_idle`, bk, 0, 3, 6, -1);
      ensure(`${bk}_hit`, bk, 4, 5, 10, 0);
      ensure(`${bk}_purified`, bk, 6, 7, 6, -1);
    });
    ensure('bramblehorn_idle', 'boss_01_bramblehorn', 0, 3, 6, -1);
    ensure('bramblehorn_hit', 'boss_01_bramblehorn', 4, 5, 10, 0);
    ensure('bramblehorn_purified', 'boss_01_bramblehorn', 6, 7, 6, -1);

    ensure('spell_orb_fly', 'vfx_spell_orb', 0, 3, 14, -1);
  }
}
