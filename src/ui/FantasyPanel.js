import { THEME } from '../config/theme.tokens.js';

/**
 * Ornate 9-slice Slate & Gold Container Panel (docs/DESIGN_SYSTEM.md Section 5).
 */
export class FantasyPanel extends Phaser.GameObjects.Container {
  constructor(scene, x, y, options = {}) {
    super(scene, x, y);
    this.scene = scene;
    this._opts = {
      width: 600,
      height: 420,
      modal: false,
      onScrimClick: null,
      ...options,
    };

    this.scrim = null;
    if (this._opts.modal) {
      this.scrim = scene.add
        .rectangle(0, 0, scene.scale.width * 2, scene.scale.height * 2, THEME.colors.modalScrim, 0.72)
        .setOrigin(0.5)
        .setInteractive();
      if (this._opts.onScrimClick) {
        this.scrim.on('pointerup', () => this._opts.onScrimClick());
      }
      this.add(this.scrim);
    }

    const ns = THEME.nineSlice.panelFrame;
    this.frame = scene.add
      .nineslice(0, 0, 'ui_panel_frame', 0, this._opts.width * 2, this._opts.height * 2, ns.left, ns.right, ns.top, ns.bottom)
      .setScale(ns.scale)
      .setOrigin(0.5);
    this.add(this.frame);

    scene.add.existing(this);

    if (this._opts.modal) {
      this.setScale(0.92);
      this.setAlpha(0);
      scene.tweens.add({
        targets: this,
        scaleX: 1,
        scaleY: 1,
        alpha: 1,
        duration: THEME.timing.modalPopMs,
        ease: 'Back.easeOut',
      });
    }
  }

  resize(width, height) {
    this._opts.width = width;
    this._opts.height = height;
    this.frame.setSize(width * 2, height * 2);
    if (this.scrim) {
      this.scrim.setSize(this.scene.scale.width * 2, this.scene.scale.height * 2);
    }
  }
}

