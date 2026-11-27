import { THEME } from '../config/theme.tokens.js';
import { isPracticeUnlocked, isTimeAttackUnlocked } from '../config/progression.config.js';
import { getEquippedSkinConfig, getEquippedCompanionConfig } from '../config/cosmetics.config.js';
import { i18n } from '../localization/index.js';
import { saveManager } from '../managers/SaveManager.js';
import { audioManager } from '../managers/AudioManager.js';
import { getLayoutProfile, fadeSceneIn } from '../ui/LayoutManager.js';
import { FantasyPanel } from '../ui/FantasyPanel.js';
import { FantasyButton } from '../ui/FantasyButton.js';
import { SettingsModal } from '../ui/SettingsModal.js';
import { ToastNotification } from '../ui/ToastNotification.js';

export default class MainMenuScene extends Phaser.Scene {
  constructor() {
    super('MainMenuScene');
    this._unsubLocale = null;
  }

  create() {
    fadeSceneIn(this);
    saveManager.load();
    audioManager.bindScene(this);
    audioManager.playBgm('audio_bgm_menu', this);

    this.toast = new ToastNotification(this);
    this.settingsModal = new SettingsModal(this, {
      onLocaleChanged: () => this._refreshLocalization(),
      onProgressReset: () => {
        this._refreshModeStates();
        this.toast.show(i18n.t('settings.resetDone'), { accentColor: THEME.colors.success });
      },
    });

    this.rootLayer = this.add.container(0, 0);
    this._buildScene();

    this._onResize = () => this.handleResize();
    this.scale.on('resize', this._onResize);
    this._unsubLocale = i18n.subscribe(() => this._refreshLocalization());

    this.events.once('shutdown', () => {
      this.scale.off('resize', this._onResize);
      this._unsubLocale?.();
      this._unsubLocale = null;
      this.toast?.hide();
    });
  }

  handleResize() {
    if (!this.scene.isActive('MainMenuScene')) return;
    const wasSettingsOpen = this.settingsModal?.isOpen;
    this.cameras.main.setSize(this.scale.width, this.scale.height);
    this.rootLayer.removeAll(true);
    this._buildScene();
    if (wasSettingsOpen) {
      this.settingsModal.reposition();
    }
  }

  _buildScene() {
    const profile = getLayoutProfile(this);
    const { width, height, isPortrait } = profile;

    // 1. Dedicated orientation background
    const bgKey = isPortrait ? 'bg_menu_main_portrait' : 'bg_menu_main';
    const bg = this.add.image(width / 2, height / 2, bgKey).setOrigin(0.5);
    this.rootLayer.add(bg);

    // Subtle floating magic motes
    if (this.textures.exists('vfx_particle_spark')) {
      const particles = this.add.particles(0, 0, 'vfx_particle_spark', {
        frame: [0, 1, 2],
        x: { min: 40, max: width - 40 },
        y: { min: 80, max: isPortrait ? 580 : 660 },
        lifespan: { min: 2600, max: 4200 },
        speedY: { min: -22, max: -8 },
        speedX: { min: -8, max: 8 },
        scale: { start: 0.25, end: 0.06 },
        alpha: { start: 0.75, end: 0 },
        frequency: 420,
        blendMode: 'ADD',
      });
      this.rootLayer.add(particles);
    }

    // 2. Title Crest + Localized Subtitle inside bottom parchment ribbon
    const logoContainer = this.add.container(
      isPortrait ? width / 2 : 346,
      isPortrait ? 168 : 138
    );
    const logoScale = isPortrait ? 0.92 : 0.9;
    const logoImg = this.add.image(0, 0, 'logo_game_title').setScale(logoScale).setOrigin(0.5);
    this.subtitleText = this.add
      .text(0, 58 * logoScale, i18n.t('common.subtitle'), {
        fontFamily: THEME.fonts.ui,
        fontSize: `${Math.round(17 * logoScale)}px`,
        fontStyle: '800',
        color: THEME.colors.textInk,
        align: 'center',
      })
      .setOrigin(0.5);
    logoContainer.add([logoImg, this.subtitleText]);
    this.rootLayer.add(logoContainer);

    this.tweens.add({
      targets: logoContainer,
      y: logoContainer.y - 6,
      duration: 2400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // 3. Animated Equipped Protagonist & Companion
    const appX = isPortrait ? 390 : 352;
    const appY = isPortrait ? 495 : 510;
    const pikoX = isPortrait ? 232 : 196;
    const pikoY = isPortrait ? 462 : 458;

    const saveData = saveManager.getData();
    const skinKey = getEquippedSkinConfig(saveData).textureKey;
    const compKey = getEquippedCompanionConfig(saveData).textureKey;

    const piko = this.add.sprite(pikoX, pikoY, compKey).setScale(isPortrait ? 0.85 : 0.94);
    if (this.anims.exists(`${compKey}_idle`)) piko.play(`${compKey}_idle`);
    this.tweens.add({
      targets: piko,
      y: pikoY - 10,
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    const apprentice = this.add.sprite(appX, appY, skinKey).setScale(isPortrait ? 0.86 : 1.0);
    if (this.anims.exists(`${skinKey}_idle`)) apprentice.play(`${skinKey}_idle`);

    this.rootLayer.add([piko, apprentice]);

    // 4. Mode Action Panel
    const panelW = isPortrait ? 620 : 440;
    const panelH = isPortrait ? 520 : 450;
    const panelX = isPortrait ? width / 2 : 1010;
    const panelY = isPortrait ? 892 : 422;

    const actionPanel = new FantasyPanel(this, panelX, panelY, { width: panelW, height: panelH });
    this.rootLayer.add(actionPanel);

    this.menuHeading = this.add
      .text(0, -panelH / 2 + 40, i18n.t('menu.heading'), {
        fontFamily: THEME.fonts.display,
        fontSize: isPortrait ? '20px' : '19px',
        fontStyle: '700',
        color: THEME.colors.textGold,
        stroke: THEME.colors.inkHex,
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    actionPanel.add(this.menuHeading);

    const btnW = isPortrait ? 520 : 368;
    const btnPrimaryH = isPortrait ? 80 : 72;
    const btnSecH = isPortrait ? 70 : 60;
    const firstY = -panelH / 2 + (isPortrait ? 104 : 98);
    const gapY = isPortrait ? 90 : 76;

    this.playBtn = new FantasyButton(this, 0, firstY, {
      width: btnW,
      height: btnPrimaryH,
      variant: 'primary',
      label: i18n.t('menu.playAdventure'),
      fontSize: isPortrait ? 24 : 22,
      iconKey: 'icon_modes',
      iconFrame: 0,
      onClick: () => this.scene.start('WorldMapScene'),
    });

    const practiceUnlocked = isPracticeUnlocked(saveData);
    this.practiceBtn = new FantasyButton(this, 0, firstY + gapY, {
      width: btnW,
      height: btnSecH,
      variant: 'secondary',
      label: i18n.t('menu.practiceMode'),
      subLabel: practiceUnlocked ? '' : i18n.t('modes.practice.shortHint'),
      fontSize: isPortrait ? 21 : 19,
      iconKey: 'icon_modes',
      iconFrame: 1,
      locked: !practiceUnlocked,
      onClick: () => this.scene.start('PracticeScene'),
      onLockedClick: () => this.toast.show(i18n.t('modes.practice.lockedHint'), { accentColor: THEME.colors.warning }),
    });

    const taUnlocked = isTimeAttackUnlocked(saveData);
    this.timeAttackBtn = new FantasyButton(this, 0, firstY + gapY * 2, {
      width: btnW,
      height: btnSecH,
      variant: 'secondary',
      label: i18n.t('menu.timeAttack'),
      subLabel: taUnlocked ? '' : i18n.t('modes.timeAttack.shortHint'),
      fontSize: isPortrait ? 21 : 19,
      iconKey: 'icon_modes',
      iconFrame: 2,
      locked: !taUnlocked,
      onClick: () => this.scene.start('TimeAttackScene'),
      onLockedClick: () => this.toast.show(i18n.t('modes.timeAttack.lockedHint'), { accentColor: THEME.colors.warning }),
    });

    this.collectionBtn = new FantasyButton(this, 0, firstY + gapY * 3, {
      width: btnW,
      height: btnSecH,
      variant: 'secondary',
      label: i18n.t('menu.collection'),
      fontSize: isPortrait ? 21 : 19,
      iconKey: 'icon_modes',
      iconFrame: 3,
      onClick: () => this.scene.start('CollectionScene'),
    });

    actionPanel.add([this.playBtn, this.practiceBtn, this.timeAttackBtn, this.collectionBtn]);

    // 5. Utility Navigation: Settings & Credits
    if (isPortrait) {
      this.settingsBtn = new FantasyButton(this, -135, panelH / 2 - 48, {
        width: 240,
        height: 58,
        variant: 'secondary',
        label: i18n.t('menu.settings'),
        fontSize: 18,
        onClick: () => this.settingsModal.open(),
      });
      this.creditsBtn = new FantasyButton(this, 135, panelH / 2 - 48, {
        width: 240,
        height: 58,
        variant: 'secondary',
        label: i18n.t('menu.credits'),
        fontSize: 18,
        onClick: () => this.scene.start('CreditScene'),
      });
      actionPanel.add([this.settingsBtn, this.creditsBtn]);
    } else {
      const topRightX = width - profile.margins.right - 28;
      this.settingsBtn = new FantasyButton(this, topRightX, 46, {
        width: 52,
        height: 52,
        variant: 'secondary',
        iconKey: 'icon_hud_controls',
        iconFrame: 3,
        onClick: () => this.settingsModal.open(),
      });
      this.creditsBtn = new FantasyButton(this, topRightX - 114, 46, {
        width: 146,
        height: 48,
        variant: 'secondary',
        label: i18n.t('menu.credits'),
        fontSize: 17,
        onClick: () => this.scene.start('CreditScene'),
      });
      this.rootLayer.add([this.settingsBtn, this.creditsBtn]);
    }
  }

  _refreshModeStates() {
    const data = saveManager.getData();
    const pOk = isPracticeUnlocked(data);
    const tOk = isTimeAttackUnlocked(data);
    this.practiceBtn?.setLocked(!pOk, pOk ? '' : i18n.t('modes.practice.shortHint'));
    this.timeAttackBtn?.setLocked(!tOk, tOk ? '' : i18n.t('modes.timeAttack.shortHint'));
  }

  _refreshLocalization() {
    this.subtitleText?.setText(i18n.t('common.subtitle'));
    this.menuHeading?.setText(i18n.t('menu.heading'));
    this.playBtn?.setLabel(i18n.t('menu.playAdventure'));

    const data = saveManager.getData();
    const pOk = isPracticeUnlocked(data);
    const tOk = isTimeAttackUnlocked(data);
    this.practiceBtn?.setLabel(i18n.t('menu.practiceMode'), pOk ? '' : i18n.t('modes.practice.shortHint'));
    this.timeAttackBtn?.setLabel(i18n.t('menu.timeAttack'), tOk ? '' : i18n.t('modes.timeAttack.shortHint'));
    this.collectionBtn?.setLabel(i18n.t('menu.collection'));
    if (this.settingsBtn?._opts?.label) {
      this.settingsBtn.setLabel(i18n.t('menu.settings'));
    }
    this.creditsBtn?.setLabel(i18n.t('menu.credits'));
  }
}

