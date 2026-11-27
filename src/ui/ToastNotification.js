import { THEME } from '../config/theme.tokens.js';

/**
 * Non-intrusive top toast pill for lock hints and confirmation notices.
 */
export class ToastNotification {
  constructor(scene) {
    this.scene = scene;
    this.container = null;
    this._timer = null;
  }

  show(message, { accentColor = THEME.colors.gold, duration = THEME.timing.toastDurationMs } = {}) {
    this.hide();

    const w = this.scene.scale.width;
    const isPortrait = this.scene.scale.height > w;
    const pillW = isPortrait ? Math.min(640, w - 56) : Math.min(680, w - 120);
    const topY = isPortrait ? 92 : 52;

    const c = this.scene.add.container(w / 2, topY - 24).setDepth(2000).setAlpha(0);
    const bg = this.scene.add.graphics();
    bg.fillStyle(THEME.colors.surfaceSlate, 0.96);
    bg.fillRoundedRect(-pillW / 2, -26, pillW, 52, 16);
    bg.lineStyle(3, accentColor, 1);
    bg.strokeRoundedRect(-pillW / 2, -26, pillW, 52, 16);

    const txt = this.scene.add
      .text(0, 0, message, {
        fontFamily: THEME.fonts.ui,
        fontSize: isPortrait ? '17px' : '18px',
        fontStyle: '700',
        color: THEME.colors.textLight,
        align: 'center',
        wordWrap: { width: pillW - 40 },
      })
      .setOrigin(0.5);

    const neededH = Math.max(52, txt.height + 22);
    if (neededH > 52) {
      bg.clear();
      bg.fillStyle(THEME.colors.surfaceSlate, 0.96);
      bg.fillRoundedRect(-pillW / 2, -neededH / 2, pillW, neededH, 16);
      bg.lineStyle(3, accentColor, 1);
      bg.strokeRoundedRect(-pillW / 2, -neededH / 2, pillW, neededH, 16);
    }

    c.add([bg, txt]);
    this.container = c;

    this.scene.tweens.add({
      targets: c,
      y: topY,
      alpha: 1,
      duration: 180,
      ease: 'Back.easeOut',
    });

    this._timer = this.scene.time.delayedCall(duration, () => this.hide());
  }

  hide() {
    if (this._timer) {
      this._timer.remove(false);
      this._timer = null;
    }
    if (this.container) {
      const target = this.container;
      this.container = null;
      this.scene.tweens.add({
        targets: target,
        alpha: 0,
        y: target.y - 14,
        duration: 150,
        onComplete: () => target.destroy(),
      });
    }
  }
}

