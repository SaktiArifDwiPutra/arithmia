import { THEME } from '../config/theme.tokens.js';
import { audioManager } from '../managers/AudioManager.js';

export function fitTextToBox(textObj, maxWidth, baseFontSize, minFontSize = 14) {
  let size = baseFontSize;
  textObj.setFontSize(size);
  while (size > minFontSize && textObj.width > maxWidth) {
    size -= 1;
    textObj.setFontSize(size);
  }
  return size;
}

/**
 * Reusable 9-slice Storybook Fantasy Button (docs/DESIGN_SYSTEM.md Section 5).
 */
export class FantasyButton extends Phaser.GameObjects.Container {
  constructor(scene, x, y, options = {}) {
    super(scene, x, y);
    this.scene = scene;
    this._opts = {
      width: 280,
      height: 64,
      variant: 'primary',
      label: '',
      subLabel: '',
      fontSize: 22,
      iconKey: null,
      iconFrame: 0,
      locked: false,
      onClick: null,
      onLockedClick: null,
      ...options,
    };

    const isPrimary = this._opts.variant === 'primary';
    const texKey = isPrimary ? 'ui_btn_primary' : 'ui_btn_secondary';
    const ns = isPrimary ? THEME.nineSlice.buttonPrimary : THEME.nineSlice.buttonSecondary;

    this.bg = scene.add
      .nineslice(0, 0, texKey, 0, this._opts.width * 2, this._opts.height * 2, ns.left, ns.right, ns.top, ns.bottom)
      .setScale(ns.scale)
      .setOrigin(0.5);
    this.add(this.bg);

    this.icon = null;
    if (this._opts.iconKey && scene.textures.exists(this._opts.iconKey)) {
      this.icon = scene.add.image(0, -1, this._opts.iconKey, this._opts.iconFrame).setOrigin(0.5);
      this.add(this.icon);
    }

    const labelColor = this._opts.locked
      ? THEME.colors.textMuted
      : isPrimary
        ? THEME.colors.textInk
        : THEME.colors.textLight;

    this.labelText = scene.add
      .text(0, 0, this._opts.label, {
        fontFamily: THEME.fonts.ui,
        fontSize: `${this._opts.fontSize}px`,
        fontStyle: '800',
        color: labelColor,
        align: 'center',
      })
      .setOrigin(0.5);
    this.add(this.labelText);

    this.subLabelText = scene.add
      .text(0, 15, this._opts.subLabel || '', {
        fontFamily: THEME.fonts.ui,
        fontSize: '12px',
        fontStyle: '700',
        color: THEME.colors.textGold,
        align: 'center',
      })
      .setOrigin(0.5);
    this.add(this.subLabelText);

    this.lockIcon = scene.textures.exists('icon_hud_controls')
      ? scene.add.image(0, -1, 'icon_hud_controls', 5).setOrigin(0.5)
      : null;
    if (this.lockIcon) this.add(this.lockIcon);

    this.setSize(this._opts.width, this._opts.height);
    this.setInteractive({ useHandCursor: true });

    this.on('pointerover', () => {
      if (this._opts.locked) return;
      scene.tweens.add({ targets: this, scaleX: 1.03, scaleY: 1.03, duration: THEME.timing.buttonHoverMs, ease: 'Sine.easeOut' });
    });

    this.on('pointerout', () => {
      scene.tweens.add({ targets: this, scaleX: 1, scaleY: 1, duration: THEME.timing.buttonHoverMs, ease: 'Sine.easeOut' });
    });

    this.on('pointerdown', () => {
      scene.tweens.add({ targets: this, scaleX: 0.96, scaleY: 0.96, duration: 60 });
    });

    this.on('pointerup', () => {
      scene.tweens.add({ targets: this, scaleX: 1, scaleY: 1, duration: 80 });
      audioManager.playSfx('audio_sfx_click');
      if (this._opts.locked) {
        this._opts.onLockedClick?.(this);
      } else {
        this._opts.onClick?.(this);
      }
    });

    this._applyVisualLayout();
    scene.add.existing(this);
  }

  setLabel(label, subLabel = this._opts.subLabel) {
    this._opts.label = label;
    this._opts.subLabel = subLabel;
    this.labelText.setText(label);
    this.subLabelText.setText(subLabel || '');
    this._applyVisualLayout();
  }

  setLocked(locked, subLabel = this._opts.subLabel) {
    this._opts.locked = locked;
    this._opts.subLabel = subLabel;
    this.subLabelText.setText(subLabel || '');
    const isPrimary = this._opts.variant === 'primary';
    this.labelText.setColor(locked ? THEME.colors.textMuted : isPrimary ? THEME.colors.textInk : THEME.colors.textLight);
    this._applyVisualLayout();
  }

  resize(width, height, fontSize = this._opts.fontSize) {
    this._opts.width = width;
    this._opts.height = height;
    this._opts.fontSize = fontSize;
    this.bg.setSize(width * 2, height * 2);
    this.setSize(width, height);
    if (this.input?.hitArea) {
      this.input.hitArea.setSize(width, height);
    }
    this._applyVisualLayout();
  }

  _applyVisualLayout() {
    const { width, height, fontSize, locked, subLabel } = this._opts;
    this.bg.setAlpha(locked ? 0.62 : 1);
    if (locked) {
      this.bg.setTint(0x7c7896);
    } else if (this._opts.variant === 'danger') {
      this.bg.setTint(0xd9534f);
    } else {
      this.bg.clearTint();
    }

    const leftPad = this.icon ? height * 0.72 + 12 : 24;
    const rightPad = locked && this.lockIcon ? 42 : 24;
    const textAreaW = Math.max(40, width - leftPad - rightPad);

    if (this.icon) {
      const iconTarget = Math.min(38, Math.round(height * 0.6));
      const scale = iconTarget / Math.max(this.icon.width, 64);
      this.icon.setScale(scale);
      if (this._opts.label) {
        this.icon.setPosition(-width / 2 + 28 + iconTarget * 0.25, -1);
      } else {
        this.icon.setPosition(0, -1);
      }
      this.icon.setAlpha(locked ? 0.65 : 1);
    }

    if (this.lockIcon) {
      this.lockIcon.setVisible(Boolean(locked));
      this.lockIcon.setScale(24 / 128);
      this.lockIcon.setPosition(width / 2 - 24, -1);
    }

    const hasSub = Boolean(locked && subLabel);
    this.subLabelText.setVisible(hasSub);
    const centerOffset = this.icon && this._opts.label ? (leftPad - rightPad) * 0.35 : 0;
    this.labelText.setPosition(centerOffset, hasSub ? -8 : -2);
    fitTextToBox(this.labelText, textAreaW, fontSize, 13);

    if (hasSub) {
      this.subLabelText.setPosition(centerOffset, 12);
      fitTextToBox(this.subLabelText, textAreaW, 12, 10);
    }
  }
}

