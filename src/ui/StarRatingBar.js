import { audioManager } from '../managers/AudioManager.js';

/**
 * Animated 1-3 Star Rating Display (docs/DESIGN_SYSTEM.md Section 5).
 */
export class StarRatingBar extends Phaser.GameObjects.Container {
  constructor(scene, x, y, { starSize = 56, gap = 24 } = {}) {
    super(scene, x, y);
    this.scene = scene;
    this._starSize = starSize;
    this._gap = gap;
    this.stars = [];

    const totalW = starSize * 3 + gap * 2;
    const startX = -totalW / 2 + starSize / 2;

    for (let i = 0; i < 3; i += 1) {
      const sx = startX + i * (starSize + gap);
      const sy = i === 1 ? -10 : 0; // Center star subtly elevated
      const socket = scene.add.image(sx, sy, 'icon_star_empty').setScale(starSize / 128).setOrigin(0.5);
      const filled = scene.add
        .image(sx, sy, 'icon_star_filled')
        .setScale(0)
        .setOrigin(0.5)
        .setAlpha(0);
      this.add([socket, filled]);
      this.stars.push({ socket, filled });
    }

    scene.add.existing(this);
  }

  reveal(earnedCount) {
    const targetScale = this._starSize / 128;
    for (let i = 0; i < Math.min(3, earnedCount); i += 1) {
      const { filled } = this.stars[i];
      this.scene.time.delayedCall(i * 280, () => {
        if (!this.scene || !filled.scene) return;
        audioManager.playSfx('audio_sfx_star', { rate: 1.0 + i * 0.12 });
        filled.setAlpha(1);
        this.scene.tweens.add({
          targets: filled,
          scaleX: targetScale,
          scaleY: targetScale,
          duration: 320,
          ease: 'Back.easeOut',
        });
      });
    }
  }
}

