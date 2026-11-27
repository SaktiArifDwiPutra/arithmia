import { THEME } from '../config/theme.tokens.js';
import { i18n } from '../localization/index.js';
import { saveManager } from '../managers/SaveManager.js';
import { audioManager } from '../managers/AudioManager.js';
import { FantasyPanel } from './FantasyPanel.js';
import { FantasyButton } from './FantasyButton.js';
import { getLayoutProfile } from './LayoutManager.js';

/**
 * Audio & Language Settings Modal (docs/DESIGN_SYSTEM.md Section 5).
 */
export class SettingsModal {
  constructor(scene, { onLocaleChanged = null, onProgressReset = null, onClose = null } = {}) {
    this.scene = scene;
    this.callbacks = { onLocaleChanged, onProgressReset, onClose };
    this.panel = null;
    this.elements = {};
    this._confirmReset = false;
  }

  get isOpen() {
    return Boolean(this.panel);
  }

  open() {
    if (this.panel) return;
    this._confirmReset = false;
    this._build();
  }

  close() {
    if (!this.panel) return;
    this.panel.destroy(true);
    this.panel = null;
    this.elements = {};
    this.callbacks.onClose?.();
  }

  reposition() {
    if (!this.panel) return;
    const wasOpen = true;
    this.panel.destroy(true);
    this.panel = null;
    if (wasOpen) this._build();
  }

  _build() {
    const profile = getLayoutProfile(this.scene);
    const modalW = profile.isPortrait ? 620 : 640;
    const modalH = profile.isPortrait ? 620 : 470;
    const cx = profile.width / 2;
    const cy = profile.height / 2;

    this.panel = new FantasyPanel(this.scene, cx, cy, {
      width: modalW,
      height: modalH,
      modal: true,
      onScrimClick: () => this.close(),
    }).setDepth(1500);

    // Block clicks inside frame from closing via scrim
    const hitStopper = this.scene.add.rectangle(0, 0, modalW, modalH, 0x000000, 0).setInteractive();
    this.panel.add(hitStopper);

    this.elements.title = this.scene.add
      .text(0, -modalH / 2 + 46, i18n.t('settings.title'), {
        fontFamily: THEME.fonts.display,
        fontSize: profile.isPortrait ? '32px' : '30px',
        fontStyle: '700',
        color: THEME.colors.textGold,
        stroke: THEME.colors.inkHex,
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    this.panel.add(this.elements.title);

    // Close X button
    const closeBtn = new FantasyButton(this.scene, modalW / 2 - 44, -modalH / 2 + 46, {
      width: 48,
      height: 48,
      variant: 'secondary',
      iconKey: 'icon_hud_controls',
      iconFrame: 4,
      onClick: () => this.close(),
    });
    this.panel.add(closeBtn);

    const rowStart = -modalH / 2 + 125;
    const rowGap = profile.isPortrait ? 105 : 82;

    // 1. Language Row
    this.elements.langLabel = this.scene.add
      .text(-modalW / 2 + 46, rowStart, i18n.t('settings.language'), {
        fontFamily: THEME.fonts.ui,
        fontSize: '20px',
        fontStyle: '800',
        color: THEME.colors.textLight,
      })
      .setOrigin(0, 0.5);
    this.panel.add(this.elements.langLabel);

    const currentLocale = i18n.getLocale();
    const langPill = this.scene.add
      .image(modalW / 2 - 148, rowStart, 'ui_lang_selector', currentLocale === 'id' ? 1 : 0)
      .setScale(0.62)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    langPill.on('pointerup', (pointer, localX) => {
      audioManager.playSfx('audio_sfx_click');
      const nextLocale = localX < langPill.width * 0.5 ? 'en' : 'id';
      if (i18n.getLocale() !== nextLocale) {
        saveManager.updateSettings({ locale: nextLocale });
        this._refreshTexts();
        this.callbacks.onLocaleChanged?.(nextLocale);
      }
    });
    this.elements.langPill = langPill;
    this.panel.add(langPill);

    // 2. BGM Volume Row
    this._createVolumeRow('bgm', rowStart + rowGap, modalW);

    // 3. SFX Volume Row
    this._createVolumeRow('sfx', rowStart + rowGap * 2, modalW);

    // 4. Reset Progress Button (Footer)
    const footerY = modalH / 2 - 64;
    this.elements.resetBtn = new FantasyButton(this.scene, 0, footerY, {
      width: profile.isPortrait ? 420 : 320,
      height: 54,
      variant: 'danger',
      label: i18n.t('settings.resetSave'),
      fontSize: 19,
      onClick: () => this._handleResetClick(),
    });
    this.panel.add(this.elements.resetBtn);
  }

  _createVolumeRow(type, y, modalW) {
    const isBgm = type === 'bgm';
    const labelKey = isBgm ? 'settings.bgmVolume' : 'settings.sfxVolume';
    const label = this.scene.add
      .text(-modalW / 2 + 46, y, i18n.t(labelKey), {
        fontFamily: THEME.fonts.ui,
        fontSize: '20px',
        fontStyle: '800',
        color: THEME.colors.textLight,
      })
      .setOrigin(0, 0.5);
    this.panel.add(label);
    this.elements[`${type}Label`] = label;

    const muteBtn = new FantasyButton(this.scene, modalW / 2 - 252, y, {
      width: 48,
      height: 48,
      variant: 'secondary',
      iconKey: 'icon_hud_controls',
      iconFrame: 1,
      onClick: () => {
        if (isBgm) audioManager.toggleBgmMute();
        else audioManager.toggleSfxMute();
        this._refreshAudioControls();
        if (!isBgm) audioManager.playSfx('audio_sfx_click');
      },
    });
    this.panel.add(muteBtn);
    this.elements[`${type}MuteBtn`] = muteBtn;

    const barX = modalW / 2 - 134;
    const barW = 152;
    const trackBg = this.scene.add.graphics();
    trackBg.fillStyle(THEME.colors.bgCanvas, 1);
    trackBg.fillRoundedRect(barX - barW / 2, y - 10, barW, 20, 10);
    trackBg.lineStyle(2, THEME.colors.goldDark, 1);
    trackBg.strokeRoundedRect(barX - barW / 2, y - 10, barW, 20, 10);
    this.panel.add(trackBg);

    const trackFill = this.scene.add.graphics();
    this.panel.add(trackFill);

    const hitBar = this.scene.add
      .rectangle(barX, y, barW + 16, 44, 0x000000, 0)
      .setInteractive({ useHandCursor: true });
    hitBar.on('pointerdown', (pointer) => this._setVolumeFromPointer(type, pointer, barX, barW));
    hitBar.on('pointermove', (pointer) => {
      if (pointer.isDown) this._setVolumeFromPointer(type, pointer, barX, barW);
    });
    hitBar.on('pointerup', () => {
      if (!isBgm) audioManager.playSfx('audio_sfx_click');
    });
    this.panel.add(hitBar);

    this.elements[`${type}Bar`] = { trackFill, barX, barW, y };
    this._refreshAudioControls();
  }

  _setVolumeFromPointer(type, pointer, barX, barW) {
    const localX = pointer.x - this.panel.x;
    const pct = Math.max(0, Math.min(1, (localX - (barX - barW / 2)) / barW));
    const snapped = Math.round(pct * 20) / 20;
    if (type === 'bgm') audioManager.setBgmVolume(snapped);
    else audioManager.setSfxVolume(snapped);
    this._refreshAudioControls();
  }

  _refreshAudioControls() {
    const s = saveManager.getSettings();
    for (const type of ['bgm', 'sfx']) {
      const bar = this.elements[`${type}Bar`];
      const muteBtn = this.elements[`${type}MuteBtn`];
      if (!bar || !muteBtn) continue;

      const muted = type === 'bgm' ? s.bgmMuted : s.sfxMuted;
      const vol = muted ? 0 : type === 'bgm' ? s.bgmVolume : s.sfxVolume;
      muteBtn.icon?.setFrame(muted || vol === 0 ? 2 : 1);

      bar.trackFill.clear();
      const fillW = Math.round(bar.barW * vol);
      if (fillW > 2) {
        bar.trackFill.fillStyle(type === 'bgm' ? THEME.colors.gold : THEME.colors.arcane, 1);
        bar.trackFill.fillRoundedRect(bar.barX - bar.barW / 2 + 2, bar.y - 8, Math.max(8, fillW - 4), 16, 8);
      }
    }
  }

  _handleResetClick() {
    if (!this._confirmReset) {
      this._confirmReset = true;
      this.elements.resetBtn.setLabel(i18n.t('common.confirm'));
      return;
    }
    saveManager.resetProgress();
    this._confirmReset = false;
    this.elements.resetBtn.setLabel(i18n.t('settings.resetSave'));
    this.callbacks.onProgressReset?.();
    this.close();
  }

  _refreshTexts() {
    const loc = i18n.getLocale();
    this.elements.title?.setText(i18n.t('settings.title'));
    this.elements.langLabel?.setText(i18n.t('settings.language'));
    this.elements.langPill?.setFrame(loc === 'id' ? 1 : 0);
    this.elements.bgmLabel?.setText(i18n.t('settings.bgmVolume'));
    this.elements.sfxLabel?.setText(i18n.t('settings.sfxVolume'));
    this.elements.resetBtn?.setLabel(this._confirmReset ? i18n.t('common.confirm') : i18n.t('settings.resetSave'));
  }
}

