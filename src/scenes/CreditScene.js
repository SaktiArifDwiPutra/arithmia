import { THEME } from '../config/theme.tokens.js';
import { i18n } from '../localization/index.js';
import { audioManager } from '../managers/AudioManager.js';
import { getLayoutProfile, fadeSceneIn } from '../ui/LayoutManager.js';
import { FantasyPanel } from '../ui/FantasyPanel.js';
import { FantasyButton } from '../ui/FantasyButton.js';

export default class CreditScene extends Phaser.Scene {
  constructor() {
    super('CreditScene');
    this._unsubLocale = null;
  }

  create() {
    audioManager.bindScene(this);
    audioManager.playBgm('audio_bgm_menu', this);
    fadeSceneIn(this);

    this.rootLayer = this.add.container(0, 0);
    this._buildScene();

    this._onResize = () => this.handleResize();
    this.scale.on('resize', this._onResize);
    this._unsubLocale = i18n.subscribe(() => this.handleResize());

    this.events.once('shutdown', () => {
      this.scale.off('resize', this._onResize);
      this._unsubLocale?.();
      this._unsubLocale = null;
    });
  }

  handleResize() {
    if (!this.scene.isActive('CreditScene')) return;
    this.cameras.main.setSize(this.scale.width, this.scale.height);
    this.rootLayer.removeAll(true);
    this._buildScene();
  }

  _buildScene() {
    const { width, height, isPortrait } = getLayoutProfile(this);
    const bg = this.add.image(width / 2, height / 2, isPortrait ? 'bg_menu_main_portrait' : 'bg_menu_main').setOrigin(0.5);
    const scrim = this.add.rectangle(width / 2, height / 2, width, height, THEME.colors.modalScrim, 0.55);

    const pw = isPortrait ? 620 : 680;
    const ph = isPortrait ? 720 : 500;
    const panel = new FantasyPanel(this, width / 2, height / 2, { width: pw, height: ph });

    const title = this.add
      .text(0, -ph / 2 + 48, i18n.t('credits.title'), {
        fontFamily: THEME.fonts.display,
        fontSize: isPortrait ? '36px' : '34px',
        fontStyle: '700',
        color: THEME.colors.textGold,
        stroke: THEME.colors.inkHex,
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    const sub = this.add
      .text(0, -ph / 2 + 88, i18n.t('credits.subtitle'), {
        fontFamily: THEME.fonts.ui,
        fontSize: '18px',
        fontStyle: '700',
        color: THEME.colors.textMuted,
      })
      .setOrigin(0.5);

    const body = this.add
      .text(0, 6, i18n.t('credits.body'), {
        fontFamily: THEME.fonts.ui,
        fontSize: isPortrait ? '20px' : '19px',
        fontStyle: '700',
        color: THEME.colors.textLight,
        align: 'center',
        lineSpacing: 8,
        wordWrap: { width: pw - 84 },
      })
      .setOrigin(0.5);

    const backBtn = new FantasyButton(this, 0, ph / 2 - 58, {
      width: 240,
      height: 56,
      variant: 'primary',
      label: i18n.t('common.back'),
      fontSize: 20,
      onClick: () => this.scene.start('MainMenuScene'),
    });

    panel.add([title, sub, body, backBtn]);
    this.rootLayer.add([bg, scrim, panel]);
  }
}
