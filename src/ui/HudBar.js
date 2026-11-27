import { THEME } from '../config/theme.tokens.js';
import { FantasyButton } from './FantasyButton.js';

/**
 * Shared Dual-Orientation Top HUD Strip (docs/DESIGN_SYSTEM.md Section 4 & 5).
 */
export class HudBar extends Phaser.GameObjects.Container {
  constructor(scene, options = {}) {
    super(scene, 0, 0);
    this.scene = scene;
    this._opts = {
      title: '',
      maxHearts: 0,
      hearts: 0,
      showTimer: false,
      timerSeconds: 0,
      coins: 0,
      barColor: THEME.colors.success,
      progressRatio: 0,
      progressText: '',
      onPause: null,
      ...options,
    };

    this.safeBacking = scene.add.rectangle(0, 0, 1280, 44, THEME.colors.surfaceSlate, 0.96).setOrigin(0, 0);
    const ns = THEME.nineSlice.hudBar;
    this.strip = scene.add
      .nineslice(0, 0, 'ui_hud_bar', 0, 1280 * 2, 72 * 2, ns.left, ns.right, ns.top, ns.bottom)
      .setScale(ns.scale)
      .setOrigin(0, 0);
    this.add([this.safeBacking, this.strip]);

    this.titleText = scene.add
      .text(0, 0, this._opts.title, {
        fontFamily: THEME.fonts.ui,
        fontSize: '18px',
        fontStyle: '800',
        color: THEME.colors.textLight,
        stroke: THEME.colors.inkHex,
        strokeThickness: 3,
      })
      .setOrigin(0, 0.5);
    this.add(this.titleText);

    // Focus Hearts
    this.heartIcons = [];
    for (let i = 0; i < this._opts.maxHearts; i += 1) {
      const icon = scene.add.image(0, 0, 'icon_heart_full').setScale(0.24).setOrigin(0.5);
      this.add(icon);
      this.heartIcons.push(icon);
    }

    // 3-Row Progress / Boss HP Bar (ui_health_bar: 0=trough, 1=fill, 2=frame)
    this.barTrough = scene.add.image(0, 0, 'ui_health_bar', 0).setOrigin(0, 0.5);
    this.barFill = scene.add.image(0, 0, 'ui_health_bar', 1).setOrigin(0, 0.5).setTint(this._opts.barColor);
    this.barFrame = scene.add.image(0, 0, 'ui_health_bar', 2).setOrigin(0, 0.5);
    this.barLabel = scene.add
      .text(0, 0, this._opts.progressText, {
        fontFamily: THEME.fonts.ui,
        fontSize: '13px',
        fontStyle: '800',
        color: THEME.colors.textLight,
        stroke: THEME.colors.inkHex,
        strokeThickness: 3,
      })
      .setOrigin(0.5);
    this.add([this.barTrough, this.barFill, this.barFrame, this.barLabel]);

    // Coins
    this.coinIcon = scene.add.image(0, 0, 'icon_coin').setScale(0.23).setOrigin(0.5);
    this.coinText = scene.add
      .text(0, 0, String(this._opts.coins), {
        fontFamily: THEME.fonts.ui,
        fontSize: '18px',
        fontStyle: '800',
        color: THEME.colors.textGold,
        stroke: THEME.colors.inkHex,
        strokeThickness: 3,
      })
      .setOrigin(0, 0.5);
    this.add([this.coinIcon, this.coinText]);

    // Timer Pill
    this.timerPill = scene.add.image(0, 0, 'ui_timer_pill').setScale(0.46).setOrigin(0.5);
    this.timerText = scene.add
      .text(0, 0, `${this._opts.timerSeconds}s`, {
        fontFamily: THEME.fonts.ui,
        fontSize: '17px',
        fontStyle: '800',
        color: THEME.colors.textLight,
        stroke: THEME.colors.inkHex,
        strokeThickness: 3,
      })
      .setOrigin(0.5);
    this.add([this.timerPill, this.timerText]);

    // Pause Button
    this.pauseBtn = new FantasyButton(scene, 0, 0, {
      width: 46,
      height: 46,
      variant: 'secondary',
      iconKey: 'icon_hud_controls',
      iconFrame: 0,
      onClick: () => this._opts.onPause?.(),
    });
    this.add(this.pauseBtn);

    this.setHearts(this._opts.hearts);
    this.setTimer(this._opts.timerSeconds);
    scene.add.existing(this);
  }

  applyProfile(profile) {
    const { width, isPortrait, margins } = profile;
    const barY = isPortrait ? 44 : 0;
    const hudH = isPortrait ? 114 : 72;

    this.safeBacking.setVisible(isPortrait).setSize(width, barY);
    this.strip.setPosition(0, barY).setSize(width * 2, hudH * 2);

    if (isPortrait) {
      const r1Y = barY + 32;
      const r2Y = barY + 84;

      this.titleText.setPosition(margins.left, r1Y).setFontSize(16);

      const heartStart = this._opts.showTimer ? 268 : 340;
      this.heartIcons.forEach((ic, idx) => {
        ic.setPosition(heartStart + idx * 32, r1Y).setScale(0.22);
      });

      this.coinIcon.setVisible(false);
      this.coinText.setVisible(false);

      this.timerPill.setVisible(this._opts.showTimer).setPosition(536, r1Y).setScale(0.42);
      this.timerText.setVisible(this._opts.showTimer).setPosition(549, r1Y).setFontSize(16);

      this.pauseBtn.setPosition(width - margins.right - 22, r1Y);

      const progW = 560;
      const progH = 26;
      const progX = (width - progW) / 2;
      this._layoutBar(progX, r2Y, progW, progH);
    } else {
      const rY = 36;
      this.titleText.setPosition(margins.left, rY).setFontSize(18);

      const heartStart = 286;
      this.heartIcons.forEach((ic, idx) => {
        ic.setPosition(heartStart + idx * 36, rY).setScale(0.24);
      });

      const progW = this._opts.maxHearts > 0 ? 340 : 420;
      const progX = this._opts.maxHearts > 0 ? 458 : 360;
      this._layoutBar(progX, rY, progW, 28);

      const coinX = this._opts.showTimer ? 914 : 1030;
      this.coinIcon.setVisible(true).setPosition(coinX, rY);
      this.coinText.setVisible(true).setPosition(coinX + 22, rY);

      this.timerPill.setVisible(this._opts.showTimer).setPosition(1096, rY).setScale(0.46);
      this.timerText.setVisible(this._opts.showTimer).setPosition(1108, rY).setFontSize(17);

      this.pauseBtn.setPosition(width - margins.right - 22, rY);
    }

    this.setProgress(this._opts.progressRatio, this._opts.progressText);
  }

  _layoutBar(x, y, w, h) {
    const sx = w / 880;
    const sy = h / 64;
    this.barTrough.setPosition(x, y).setScale(sx, sy);
    this.barFill.setPosition(x, y).setScale(sx, sy);
    this.barFrame.setPosition(x, y).setScale(sx, sy);
    this.barLabel.setPosition(x + w / 2, y);
  }

  setTitle(title) {
    this._opts.title = title;
    this.titleText.setText(title);
  }

  setHearts(hearts) {
    this._opts.hearts = hearts;
    this.heartIcons.forEach((ic, idx) => {
      ic.setTexture(idx < hearts ? 'icon_heart_full' : 'icon_heart_broken');
    });
  }

  setCoins(coins) {
    this._opts.coins = coins;
    this.coinText.setText(String(coins));
  }

  setProgress(ratio, label = '') {
    const clamped = Math.max(0, Math.min(1, ratio));
    this._opts.progressRatio = clamped;
    this._opts.progressText = label;
    const cropW = clamped <= 0 ? 1 : Math.max(24, Math.round(880 * clamped));
    this.barFill.setCrop(0, 0, cropW, 64);
    this.barFill.setVisible(clamped > 0);
    if (label) {
      this.barLabel.setText(label);
    }
  }

  setTimer(seconds) {
    this._opts.timerSeconds = Math.max(0, Math.ceil(seconds));
    this.timerText.setText(`${this._opts.timerSeconds}s`);
    if (this._opts.showTimer && this._opts.timerSeconds <= 15) {
      this.timerPill.setTint(THEME.colors.warning);
      this.timerText.setColor(THEME.colors.textGold);
    } else {
      this.timerPill.clearTint();
      this.timerText.setColor(THEME.colors.textLight);
    }
  }
}

