import { THEME } from '../config/theme.tokens.js';
import { audioManager } from '../managers/AudioManager.js';

/**
 * Interactive 9-slice Parchment Answer Rune Card (docs/DESIGN_SYSTEM.md Section 5).
 */
export class AnswerCard extends Phaser.GameObjects.Container {
  constructor(scene, x, y, index, { width = 240, height = 110, onSelect = null } = {}) {
    super(scene, x, y);
    this.scene = scene;
    this.cardIndex = index;
    this._width = width;
    this._height = height;
    this._value = null;
    this._enabled = true;
    this._onSelect = onSelect;
    this._baseX = x;

    const ns = THEME.nineSlice.cardAnswer;
    this.plate = scene.add
      .nineslice(0, 0, 'ui_card_answer', 0, width * 2, height * 2, ns.left, ns.right, ns.top, ns.bottom)
      .setScale(ns.scale)
      .setOrigin(0.5);
    this.add(this.plate);

    this.highlightBorder = scene.add.graphics();
    this.add(this.highlightBorder);

    this.keyBadge = scene.add
      .text(-width / 2 + 20, -height / 2 + 18, `[${index + 1}]`, {
        fontFamily: THEME.fonts.ui,
        fontSize: '13px',
        fontStyle: '800',
        color: '#8C7A5B',
      })
      .setOrigin(0, 0);
    this.add(this.keyBadge);

    this.valueText = scene.add
      .text(0, -2, '', {
        fontFamily: THEME.fonts.display,
        fontSize: '42px',
        fontStyle: '700',
        color: THEME.colors.textInk,
      })
      .setOrigin(0.5);
    this.add(this.valueText);

    this.setSize(width, height);
    this.setInteractive({ useHandCursor: true });

    this.on('pointerover', () => {
      if (!this._enabled) return;
      scene.tweens.add({ targets: this, scaleX: 1.04, scaleY: 1.04, duration: 85, ease: 'Sine.easeOut' });
    });
    this.on('pointerout', () => {
      if (!this._enabled) return;
      scene.tweens.add({ targets: this, scaleX: 1, scaleY: 1, duration: 85, ease: 'Sine.easeOut' });
    });
    this.on('pointerdown', () => {
      if (!this._enabled) return;
      scene.tweens.add({ targets: this, scaleX: 0.96, scaleY: 0.96, duration: 60 });
    });
    this.on('pointerup', () => {
      if (!this._enabled) return;
      scene.tweens.add({ targets: this, scaleX: 1, scaleY: 1, duration: 80 });
      this._onSelect?.(this._value, this);
    });

    scene.add.existing(this);
  }

  setValue(val) {
    this._value = val;
    this.valueText.setText(String(val));
    this.setFeedback('idle');
    this.setEnabled(true);
  }

  setObscured(hidden) {
    this.valueText.setVisible(!hidden);
    this.keyBadge.setVisible(!hidden);
  }

  setEnabled(enabled) {
    this._enabled = enabled;
    if (this.input) this.input.enabled = enabled;
  }

  resize(x, y, width, height, fontSize = 42) {
    this._baseX = x;
    this._width = width;
    this._height = height;
    this.setPosition(x, y);
    this.plate.setSize(width * 2, height * 2);
    this.setSize(width, height);
    if (this.input?.hitArea) {
      this.input.hitArea.setSize(width, height);
    }
    this.keyBadge.setPosition(-width / 2 + 20, -height / 2 + 18);
    this.valueText.setFontSize(fontSize);
  }

  setFeedback(state) {
    this.highlightBorder.clear();
    this.plate.clearTint();
    this.scene.tweens.killTweensOf(this);
    this.x = this._baseX;
    this.setScale(1);

    if (state === 'correct' || state === 'hint') {
      this.plate.setTint(0x98f5be);
      this.highlightBorder.lineStyle(4, THEME.colors.success, 1);
      this.highlightBorder.strokeRoundedRect(-this._width / 2 + 3, -this._height / 2 + 3, this._width - 6, this._height - 8, 16);
      this.scene.tweens.add({
        targets: this,
        scaleX: 1.06,
        scaleY: 1.06,
        duration: 180,
        yoyo: true,
        repeat: state === 'hint' ? 2 : 0,
      });
    } else if (state === 'wrong') {
      this.plate.setTint(0xf5a396);
      this.highlightBorder.lineStyle(4, THEME.colors.mistake, 1);
      this.highlightBorder.strokeRoundedRect(-this._width / 2 + 3, -this._height / 2 + 3, this._width - 6, this._height - 8, 16);
      this.scene.tweens.add({
        targets: this,
        x: this._baseX + 9,
        duration: 55,
        yoyo: true,
        repeat: 3,
        onComplete: () => {
          this.x = this._baseX;
        },
      });
    }
  }

  triggerSelect() {
    if (!this._enabled) return;
    audioManager.playSfx('audio_sfx_click');
    this._onSelect?.(this._value, this);
  }
}

