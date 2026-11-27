import { THEME } from '../config/theme.tokens.js';
import { REGIONS, getRegionById } from '../config/regions.config.js';
import { isRegionUnlocked, isStageCleared, isStageUnlockedInRegion } from '../config/progression.config.js';
import { i18n } from '../localization/index.js';
import { saveManager } from '../managers/SaveManager.js';
import { audioManager } from '../managers/AudioManager.js';
import { getLayoutProfile, fadeSceneIn } from '../ui/LayoutManager.js';
import { FantasyPanel } from '../ui/FantasyPanel.js';
import { FantasyButton } from '../ui/FantasyButton.js';
import { SettingsModal } from '../ui/SettingsModal.js';
import { ToastNotification } from '../ui/ToastNotification.js';

export default class WorldMapScene extends Phaser.Scene {
  constructor() {
    super('WorldMapScene');
    this.selectedRegionId = 'region_01';
    this._scrollOffset = 460;
    this._unsubLocale = null;
  }

  create(data) {
    saveManager.load();
    audioManager.bindScene(this);
    audioManager.playBgm('audio_bgm_menu', this);
    fadeSceneIn(this);

    if (data?.selectedRegionId) {
      this.selectedRegionId = data.selectedRegionId;
    }

    this.toast = new ToastNotification(this);
    this.settingsModal = new SettingsModal(this, {
      onLocaleChanged: () => this._rebuildUI(),
      onProgressReset: () => {
        this.selectedRegionId = 'region_01';
        this._rebuildUI();
        this.toast.show(i18n.t('settings.resetDone'), { accentColor: THEME.colors.success });
      },
    });

    this.rootLayer = this.add.container(0, 0);
    this._buildScene();

    this._onResize = () => this.handleResize();
    this.scale.on('resize', this._onResize);
    this._unsubLocale = i18n.subscribe(() => this._rebuildUI());

    this.events.once('shutdown', () => {
      this.scale.off('resize', this._onResize);
      this._unsubLocale?.();
      this._unsubLocale = null;
      this.toast?.hide();
    });
  }

  handleResize() {
    if (!this.scene.isActive('WorldMapScene')) return;
    const wasSettingsOpen = this.settingsModal?.isOpen;
    this.cameras.main.setSize(this.scale.width, this.scale.height);
    this._rebuildUI();
    if (wasSettingsOpen) {
      this.settingsModal.reposition();
    }
  }

  _rebuildUI() {
    this.rootLayer.removeAll(true);
    this._buildScene();
  }

  _buildScene() {
    const profile = getLayoutProfile(this);
    const { width, height, isPortrait } = profile;
    const saveData = saveManager.getData();

    if (isPortrait) {
      this._buildPortraitMap(width, height, profile, saveData);
    } else {
      this._buildLandscapeMap(width, height, profile, saveData);
    }

    this._buildTopHud(width, profile, saveData);
    this._buildRegionDrawer(width, height, profile, saveData);
  }

  _buildLandscapeMap(width, height, _profile, saveData) {
    const mapImg = this.add.image(width / 2, height / 2, 'map_world_numeria').setOrigin(0.5);
    this.rootLayer.add(mapImg);
    this._populateNodes(this.rootLayer, 'landscape', saveData);
  }

  _buildPortraitMap(width, height, _profile, saveData) {
    // 720x1600 scrollable map texture inside the fixed 720x1280 portrait viewport
    const hudBottom = 104;
    const drawerTop = 1012;
    const viewH = drawerTop - hudBottom;
    const texH = 1600;
    const maxScroll = texH - viewH;

    // Default scroll near active region on initial open
    const selRegion = getRegionById(this.selectedRegionId);
    if (this._scrollOffset === 460) {
      this._scrollOffset = Math.max(0, Math.min(maxScroll, selRegion.mapPos.portrait.y - viewH * 0.55));
    }
    this._scrollOffset = Math.max(0, Math.min(maxScroll, this._scrollOffset));

    const mapWorld = this.add.container(0, hudBottom - this._scrollOffset);
    const tex = this.add.image(width / 2, 0, 'map_world_numeria_portrait').setOrigin(0.5, 0);
    mapWorld.add(tex);
    this._populateNodes(mapWorld, 'portrait', saveData);
    this.rootLayer.add(mapWorld);

    // Viewport clip mask between Top HUD and Bottom Sheet Drawer
    const maskGfx = this.add.graphics().setVisible(false);
    maskGfx.fillStyle(0xffffff, 1);
    maskGfx.fillRect(0, hudBottom, width, viewH);
    mapWorld.setMask(maskGfx.createGeometryMask());

    // Drag & mouse wheel vertical scroll over the map viewport
    const dragZone = this.add.rectangle(width / 2, hudBottom + viewH / 2, width, viewH, 0x000000, 0).setInteractive();
    this.rootLayer.add(dragZone);
    // Keep nodes interactive ABOVE dragZone by re-putting mapWorld above dragZone
    this.rootLayer.bringToTop(mapWorld);

    const scrollThumb = this.add.graphics();
    const trackH = viewH - 36;
    const thumbH = Math.max(80, Math.round(trackH * (viewH / texH)));
    const updateThumb = () => {
      scrollThumb.clear();
      scrollThumb.fillStyle(THEME.colors.bgCanvas, 0.55);
      scrollThumb.fillRoundedRect(width - 18, hudBottom + 18, 8, trackH, 4);
      const pct = maxScroll > 0 ? this._scrollOffset / maxScroll : 0;
      const thumbY = hudBottom + 18 + Math.round((trackH - thumbH) * pct);
      scrollThumb.fillStyle(THEME.colors.gold, 0.92);
      scrollThumb.fillRoundedRect(width - 18, thumbY, 8, thumbH, 4);
    };
    updateThumb();
    this.rootLayer.add(scrollThumb);

    let dragging = false;
    let lastY = 0;
    this.input.on('pointerdown', (ptr) => {
      if (ptr.y >= hudBottom && ptr.y <= drawerTop && !this.settingsModal?.isOpen) {
        dragging = true;
        lastY = ptr.y;
      }
    });
    this.input.on('pointermove', (ptr) => {
      if (!dragging || !ptr.isDown) return;
      const dy = ptr.y - lastY;
      lastY = ptr.y;
      this._scrollOffset = Math.max(0, Math.min(maxScroll, this._scrollOffset - dy));
      mapWorld.y = hudBottom - this._scrollOffset;
      updateThumb();
    });
    this.input.on('pointerup', () => {
      dragging = false;
    });
    this.input.on('wheel', (_ptr, _objs, _dx, dy) => {
      if (this.settingsModal?.isOpen) return;
      this._scrollOffset = Math.max(0, Math.min(maxScroll, this._scrollOffset + dy * 0.45));
      mapWorld.y = hudBottom - this._scrollOffset;
      updateThumb();
    });

    // Subtle scroll hint pill at top of map viewport
    const hintTxt = this.add
      .text(width / 2, hudBottom + 18, i18n.t('map.scrollHint'), {
        fontFamily: THEME.fonts.ui,
        fontSize: '13px',
        fontStyle: '700',
        color: THEME.colors.textLight,
        stroke: THEME.colors.inkHex,
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setAlpha(0.85);
    this.rootLayer.add(hintTxt);
  }

  _populateNodes(targetContainer, mode, saveData) {
    const isPortrait = mode === 'portrait';
    let markerTarget = null;

    REGIONS.forEach((region) => {
      const pos = region.mapPos[mode];
      const unlocked = isRegionUnlocked(saveData, region.index);
      const cleared = isStageCleared(saveData, region.stages[2].id);
      const isSelected = region.id === this.selectedRegionId;

      const nodeTex = cleared ? 'map_node_cleared' : unlocked ? 'map_node_unlocked' : 'map_node_locked';
      const nodeScale = isPortrait ? 0.68 : 0.56;

      const nodeImg = this.add
        .image(pos.x, pos.y, nodeTex)
        .setScale(isSelected ? nodeScale * 1.14 : nodeScale)
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });

      const badgeNum = this.add
        .text(pos.x, pos.y, String(region.index), {
          fontFamily: THEME.fonts.display,
          fontSize: isPortrait ? '19px' : '16px',
          fontStyle: '700',
          color: unlocked ? THEME.colors.textLight : THEME.colors.textMuted,
          stroke: THEME.colors.inkHex,
          strokeThickness: 4,
        })
        .setOrigin(0.5);

      const nameLabel = this.add
        .text(pos.x, pos.y + (isPortrait ? 38 : 31), `${region.index}. ${i18n.t(region.nameKey)}`, {
          fontFamily: THEME.fonts.ui,
          fontSize: isPortrait ? '14px' : '13px',
          fontStyle: '800',
          color: isSelected ? THEME.colors.textGold : THEME.colors.textLight,
          stroke: THEME.colors.inkHex,
          strokeThickness: 4,
          backgroundColor: 'rgba(22, 20, 38, 0.72)',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5);

      nodeImg.on('pointerup', () => {
        audioManager.playSfx('audio_sfx_click');
        if (!unlocked) {
          const prev = REGIONS[region.index - 2];
          this.toast.show(
            i18n.t('map.regionLockedToast', {
              prev: i18n.t(prev.nameKey),
              next: i18n.t(region.nameKey),
            }),
            { accentColor: THEME.colors.warning }
          );
          return;
        }
        this.selectedRegionId = region.id;
        this._rebuildUI();
      });

      targetContainer.add([nodeImg, badgeNum, nameLabel]);

      if (isSelected) {
        markerTarget = { x: pos.x, y: pos.y - (isPortrait ? 46 : 38) };
      }
    });

    if (markerTarget && this.textures.exists('map_player_marker')) {
      const marker = this.add
        .image(markerTarget.x, markerTarget.y, 'map_player_marker')
        .setScale(isPortrait ? 0.88 : 0.78)
        .setOrigin(0.5, 1);
      targetContainer.add(marker);
      this.tweens.add({
        targets: marker,
        y: markerTarget.y - 8,
        duration: 850,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
  }

  _buildTopHud(width, profile, saveData) {
    const isPortrait = profile.isPortrait;
    const hudH = isPortrait ? 104 : 68;

    const backing = this.add.rectangle(width / 2, hudH / 2, width, hudH, THEME.colors.surfaceSlate, 0.96);
    const ns = THEME.nineSlice.hudBar;
    const bar = this.add
      .nineslice(width / 2, hudH / 2, 'ui_hud_bar', 0, width * 2, hudH * 2, ns.left, ns.right, ns.top, ns.bottom)
      .setScale(ns.scale)
      .setOrigin(0.5);
    this.rootLayer.add([backing, bar]);

    const backBtn = new FantasyButton(this, isPortrait ? 82 : 96, isPortrait ? 58 : 34, {
      width: isPortrait ? 124 : 136,
      height: 44,
      variant: 'secondary',
      label: i18n.t('common.back'),
      fontSize: 16,
      onClick: () => this.scene.start('MainMenuScene'),
    });

    const title = this.add
      .text(isPortrait ? width / 2 - 20 : 340, isPortrait ? 58 : 34, i18n.t('map.title'), {
        fontFamily: THEME.fonts.display,
        fontSize: isPortrait ? '21px' : '24px',
        fontStyle: '700',
        color: THEME.colors.textGold,
        stroke: THEME.colors.inkHex,
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    const coinX = width - (isPortrait ? 148 : 162);
    const coinY = isPortrait ? 58 : 34;
    const coinIcon = this.add.image(coinX, coinY, 'icon_coin').setScale(0.24).setOrigin(0.5);
    const coinText = this.add
      .text(coinX + 24, coinY, String(saveData.player.coins ?? 0), {
        fontFamily: THEME.fonts.ui,
        fontSize: '19px',
        fontStyle: '800',
        color: THEME.colors.textGold,
        stroke: THEME.colors.inkHex,
        strokeThickness: 3,
      })
      .setOrigin(0, 0.5);

    const settingsBtn = new FantasyButton(this, width - 46, coinY, {
      width: 46,
      height: 46,
      variant: 'secondary',
      iconKey: 'icon_hud_controls',
      iconFrame: 3,
      onClick: () => this.settingsModal.open(),
    });

    this.rootLayer.add([backBtn, title, coinIcon, coinText, settingsBtn]);
  }

  _buildRegionDrawer(width, height, profile, saveData) {
    const isPortrait = profile.isPortrait;
    const region = getRegionById(this.selectedRegionId);

    const dw = isPortrait ? 684 : 368;
    const dh = isPortrait ? 256 : 254;
    const dx = isPortrait ? width / 2 : width - dw / 2 - 20;
    const dy = isPortrait ? height - dh / 2 - 12 : height - dh / 2 - 16;

    const drawer = new FantasyPanel(this, dx, dy, { width: dw, height: dh });
    this.rootLayer.add(drawer);

    const header = this.add
      .text(0, -dh / 2 + 28, `${region.index}. ${i18n.t(region.nameKey)} (${i18n.t('map.tableBadge', { table: region.table })})`, {
        fontFamily: THEME.fonts.display,
        fontSize: isPortrait ? '21px' : '18px',
        fontStyle: '700',
        color: THEME.colors.textGold,
        stroke: THEME.colors.inkHex,
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    const guardianSub = this.add
      .text(0, -dh / 2 + 52, i18n.t('map.guardianLabel', { name: i18n.t(region.guardianKey) }), {
        fontFamily: THEME.fonts.ui,
        fontSize: '13px',
        fontStyle: '700',
        color: THEME.colors.textMuted,
      })
      .setOrigin(0.5);

    drawer.add([header, guardianSub]);

    // 3 Stage rows with map_stage_pins & earned stars
    let nextPlayableStageIdx = 0;
    region.stages.forEach((stage, idx) => {
      const rowY = -dh / 2 + 86 + idx * 34;
      const unlocked = isStageUnlockedInRegion(saveData, region, idx);
      const rec = saveData.adventure?.stages?.[stage.id];
      const stars = rec?.stars ?? 0;
      if (unlocked) nextPlayableStageIdx = idx;

      const pin = this.add
        .image(-dw / 2 + 34, rowY, 'map_stage_pins', idx)
        .setScale(0.42)
        .setOrigin(0.5)
        .setAlpha(unlocked ? 1 : 0.45);

      const stText = this.add
        .text(-dw / 2 + 58, rowY, `${idx + 1}. ${i18n.t(stage.nameKey)}`, {
          fontFamily: THEME.fonts.ui,
          fontSize: isPortrait ? '16px' : '15px',
          fontStyle: '800',
          color: unlocked ? THEME.colors.textLight : THEME.colors.textMuted,
        })
        .setOrigin(0, 0.5);

      if (unlocked) {
        const rowHit = this.add.rectangle(0, rowY, dw - 40, 32, 0x000000, 0).setInteractive({ useHandCursor: true });
        rowHit.on('pointerup', () => {
          audioManager.playSfx('audio_sfx_click');
          this._launchStage(region, stage);
        });
        drawer.add(rowHit);
      }

      drawer.add([pin, stText]);

      // Star indicators (Batch 1 icons)
      const starStart = dw / 2 - 84;
      for (let s = 0; s < 3; s += 1) {
        const starImg = this.add
          .image(starStart + s * 22, rowY, s < stars ? 'icon_star_filled' : 'icon_star_empty')
          .setScale(0.16)
          .setAlpha(unlocked ? 1 : 0.4);
        drawer.add(starImg);
      }
    });

    const targetStage = region.stages[nextPlayableStageIdx];
    const enterBtn = new FantasyButton(this, 0, dh / 2 - 36, {
      width: isPortrait ? 380 : 280,
      height: 46,
      variant: 'primary',
      label: i18n.t('map.enterStage', { num: nextPlayableStageIdx + 1 }),
      fontSize: 17,
      onClick: () => this._launchStage(region, targetStage),
    });
    drawer.add(enterBtn);
  }

  _launchStage(region, stage) {
    if (stage.type === 'guardian') {
      this.scene.start('GuardianBattleScene', {
        regionId: region.id,
        stageId: stage.id,
      });
      return;
    }
    this.scene.start('AdventureGameplayScene', {
      regionId: region.id,
      stageId: stage.id,
    });
  }
}

