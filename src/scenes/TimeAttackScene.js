import { THEME } from '../config/theme.tokens.js';
import { isTimeAttackUnlocked } from '../config/progression.config.js';
import { getEquippedSkinConfig, getEquippedCompanionConfig } from '../config/cosmetics.config.js';
import { i18n } from '../localization/index.js';
import { saveManager } from '../managers/SaveManager.js';
import { audioManager } from '../managers/AudioManager.js';
import { buildQuestion } from '../managers/QuestionGenerator.js';
import { learningStatsManager } from '../managers/LearningStatsManager.js';
import { rewardManager } from '../managers/RewardManager.js';
import { getLayoutProfile, fadeSceneIn } from '../ui/LayoutManager.js';
import { HudBar } from '../ui/HudBar.js';
import { AnswerCard } from '../ui/AnswerCard.js';
import { FantasyPanel } from '../ui/FantasyPanel.js';
import { FantasyButton } from '../ui/FantasyButton.js';
import { SettingsModal } from '../ui/SettingsModal.js';

export default class TimeAttackScene extends Phaser.Scene {
  constructor() {
    super('TimeAttackScene');
    this._unsubLocale = null;
  }

  init() {
    const saveData = saveManager.load();
    this.maxUnlockedTable = Math.max(2, saveData.adventure?.highestUnlockedRegion ?? 2);
    this.remainingSec = 60;
    this.score = 0;
    this.correctCount = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.recentPairs = [];
    this.questionStartedAt = 0;
    this.currentQuestion = null;
    this.isBusy = false;
    this.isPaused = false;
    this.isFinished = false;
    this.summaryData = null;
  }

  create() {
    const saveData = saveManager.load();
    if (!isTimeAttackUnlocked(saveData)) {
      this.scene.start('MainMenuScene');
      return;
    }

    audioManager.bindScene(this);
    audioManager.playBgm('audio_bgm_adventure', this);
    fadeSceneIn(this);

    this.settingsModal = new SettingsModal(this, {
      onLocaleChanged: () => this._refreshLocalizedLabels(),
    });

    this.worldLayer = this.add.container(0, 0);
    this.hudLayer = this.add.container(0, 0).setDepth(500);
    this.pauseLayer = null;
    this.summaryLayer = null;

    this._createArena();
    this._applyLayout();
    this._nextQuestion();

    this.keyHandler = (ev) => {
      if (this.isFinished) return;
      if (ev.key === 'Escape') {
        if (this.settingsModal.isOpen) this.settingsModal.close();
        else this._togglePause();
        return;
      }
      if (this.isPaused || this.isBusy || this.settingsModal.isOpen) return;
      const idx = ['1', '2', '3', '4'].indexOf(ev.key);
      if (idx !== -1 && this.answerCards[idx]) {
        this.answerCards[idx].triggerSelect();
      }
    };
    this.input.keyboard?.on('keydown', this.keyHandler);

    this._onResize = () => this.handleResize();
    this.scale.on('resize', this._onResize);
    this._unsubLocale = i18n.subscribe(() => this._refreshLocalizedLabels());

    this.events.once('shutdown', () => {
      this.scale.off('resize', this._onResize);
      this.input.keyboard?.off('keydown', this.keyHandler);
      this._unsubLocale?.();
      this._unsubLocale = null;
    });
  }

  update(_time, delta) {
    if (this.isPaused || this.isFinished || this.settingsModal.isOpen) return;
    this.remainingSec = Math.max(0, this.remainingSec - delta / 1000);
    this.hudBar?.setTimer(this.remainingSec);
    if (this.remainingSec <= 0) {
      this._finishRun();
    }
  }

  handleResize() {
    if (!this.scene.isActive('TimeAttackScene')) return;
    this.cameras.main.setSize(this.scale.width, this.scale.height);
    this._applyLayout();
    if (this.settingsModal?.isOpen) this.settingsModal.reposition();
    if (this.pauseLayer) {
      this._destroyPauseOverlay();
      this._openPauseOverlay();
    }
    if (this.summaryLayer) {
      this.summaryLayer.destroy(true);
      this.summaryLayer = null;
      this._showSummaryOverlay();
    }
  }

  _createArena() {
    const saveData = saveManager.getData();
    this.skinKey = getEquippedSkinConfig(saveData).textureKey;
    this.compKey = getEquippedCompanionConfig(saveData).textureKey;

    this.bgImage = this.add.image(0, 0, 'bg_region_02').setOrigin(0.5);
    this.piko = this.add.sprite(0, 0, this.compKey);
    if (this.anims.exists(`${this.compKey}_idle`)) this.piko.play(`${this.compKey}_idle`);
    this.apprentice = this.add.sprite(0, 0, this.skinKey);
    if (this.anims.exists(`${this.skinKey}_idle`)) this.apprentice.play(`${this.skinKey}_idle`);
    this.enemy = this.add.sprite(0, 0, 'enemy_astral_wisp');
    if (this.anims.exists('enemy_astral_wisp_idle')) this.enemy.play('enemy_astral_wisp_idle');
    this.worldLayer.add([this.bgImage, this.piko, this.apprentice, this.enemy]);

    // Equation Plaque
    this.plaqueContainer = this.add.container(0, 0);
    const pns = THEME.nineSlice.plaqueEquation;
    this.plaqueBg = this.add
      .nineslice(0, 0, 'ui_plaque_equation', 0, 520 * 2, 120 * 2, pns.left, pns.right, pns.top, pns.bottom)
      .setScale(pns.scale)
      .setOrigin(0.5);
    this.equationText = this.add
      .text(0, 0, '', {
        fontFamily: THEME.fonts.display,
        fontSize: '54px',
        fontStyle: '700',
        color: THEME.colors.textLight,
        stroke: THEME.colors.inkHex,
        strokeThickness: 6,
      })
      .setOrigin(0.5);
    this.plaqueContainer.add([this.plaqueBg, this.equationText]);
    this.worldLayer.add(this.plaqueContainer);

    this.scoreBanner = this.add
      .text(0, 0, '', {
        fontFamily: THEME.fonts.display,
        fontSize: '22px',
        fontStyle: '700',
        color: THEME.colors.textGold,
        stroke: THEME.colors.inkHex,
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.worldLayer.add(this.scoreBanner);

    this.answerCards = [];
    for (let i = 0; i < 4; i += 1) {
      const card = new AnswerCard(this, 0, 0, i, {
        onSelect: (val, cardObj) => this._handleAnswer(val, cardObj),
      });
      this.answerCards.push(card);
      this.worldLayer.add(card);
    }

    this.hudBar = new HudBar(this, {
      title: i18n.t('timeAttack.hudTitle'),
      maxHearts: 0,
      hearts: 0,
      showTimer: true,
      timerSeconds: this.remainingSec,
      coins: saveManager.getData().player.coins ?? 0,
      progressRatio: 0,
      progressText: i18n.t('timeAttack.multiplierLabel', { mult: 1 }),
      onPause: () => this._togglePause(),
    });
    this.hudLayer.add(this.hudBar);
  }

  _applyLayout() {
    const profile = getLayoutProfile(this);
    const { width, height, isPortrait } = profile;

    this.bgImage.setTexture(isPortrait ? 'bg_region_02_portrait' : 'bg_region_02').setPosition(width / 2, height / 2);

    if (isPortrait) {
      this.piko.setPosition(104, 314).setScale(0.68);
      this.apprentice.setPosition(218, 366).setScale(0.76);
      this.enemy.setPosition(518, 364).setScale(0.84);
      this.plaqueContainer.setPosition(360, 560);
      this.plaqueBg.setSize(620 * 2, 124 * 2);
      this.equationText.setFontSize(52);
      this.scoreBanner.setPosition(360, 1046);
      this.answerCards.forEach((card, idx) => {
        card.resize(200 + (idx % 2) * 320, 745 + Math.floor(idx / 2) * 170, 296, 140, 44);
      });
    } else {
      this.piko.setPosition(210, 358).setScale(0.78);
      this.apprentice.setPosition(364, 412).setScale(0.88);
      this.enemy.setPosition(895, 396).setScale(0.92);
      this.plaqueContainer.setPosition(640, 162);
      this.plaqueBg.setSize(520 * 2, 120 * 2);
      this.equationText.setFontSize(54);
      this.scoreBanner.setPosition(640, 244);
      this.answerCards.forEach((card, idx) => {
        card.resize(236 + idx * 268, 610, 240, 110, 42);
      });
    }

    this.hudBar.applyProfile(profile);
  }

  _nextQuestion() {
    this.questionStartedAt = this.time.now;
    this.isBusy = false;

    let a = 1 + Math.floor(Math.random() * this.maxUnlockedTable);
    let b = 1 + Math.floor(Math.random() * 10);
    let tries = 0;
    while (this.recentPairs.includes(`${a}x${b}`) && tries < 10) {
      a = 1 + Math.floor(Math.random() * this.maxUnlockedTable);
      b = 1 + Math.floor(Math.random() * 10);
      tries += 1;
    }
    this.recentPairs = [...this.recentPairs.slice(-1), `${a}x${b}`];

    this.currentQuestion = buildQuestion(a, b);
    this.equationText.setText(`${a} × ${b} = ?`);
    this.answerCards.forEach((c, idx) => {
      c.setValue(this.currentQuestion.options[idx]);
      c.setObscured(this.isPaused);
    });
    this._updateScoreHUD();
  }

  _handleAnswer(val, cardObj) {
    if (this.isBusy || this.isPaused || this.isFinished) return;
    const q = this.currentQuestion;
    const responseMs = Math.max(200, this.time.now - this.questionStartedAt);

    if (val === q.correct) {
      this.isBusy = true;
      this.answerCards.forEach((c) => c.setEnabled(false));
      cardObj.setFeedback('correct');
      audioManager.playSfx('audio_sfx_correct');
      learningStatsManager.recordAttempt(q.a, q.b, true, responseMs);

      this.correctCount += 1;
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      const mult = Math.min(4, 1 + Math.floor((this.streak - 1) / 3));
      this.score += 100 * mult;

      if (this.streak > 0 && this.streak % 5 === 0) {
        this.remainingSec = Math.min(99, this.remainingSec + 5);
        this.hudBar.setTimer(this.remainingSec);
        audioManager.playSfx('audio_sfx_star', { rate: 1.2 });
        this._spawnFloatingCallout(this.plaqueContainer.x, this.plaqueContainer.y + 62, i18n.t('timeAttack.chronoSpark'), THEME.colors.arcaneHex);
      }

      if (this.anims.exists(`${this.skinKey}_cast`)) {
        this.apprentice.play(`${this.skinKey}_cast`);
        this.apprentice.once('animationcomplete', () => {
          if (this.apprentice?.scene && this.anims.exists(`${this.skinKey}_idle`)) this.apprentice.play(`${this.skinKey}_idle`);
        });
      }
      if (this.anims.exists('enemy_astral_wisp_hit')) {
        this.enemy.play('enemy_astral_wisp_hit');
        this.enemy.once('animationcomplete', () => {
          if (this.enemy?.scene && this.anims.exists('enemy_astral_wisp_idle')) this.enemy.play('enemy_astral_wisp_idle');
        });
      }

      this._updateScoreHUD();
      this.time.delayedCall(260, () => {
        if (!this.isFinished) this._nextQuestion();
      });
    } else {
      this.isBusy = true;
      this.answerCards.forEach((c) => c.setEnabled(false));
      audioManager.playSfx('audio_sfx_wrong');
      cardObj.setFeedback('wrong');
      learningStatsManager.recordAttempt(q.a, q.b, false, responseMs);
      this.streak = 0;
      this._updateScoreHUD();

      const rightCard = this.answerCards.find((c) => c._value === q.correct);
      rightCard?.setFeedback('hint');
      this.equationText.setText(`${q.a} × ${q.b} = ${q.correct}`);

      this.time.delayedCall(780, () => {
        if (!this.isFinished && this.scene.isActive('TimeAttackScene')) {
          this._nextQuestion();
        }
      });
    }
  }

  _updateScoreHUD() {
    const mult = Math.min(4, 1 + Math.floor(Math.max(0, this.streak - 1) / 3));
    this.scoreBanner.setText(i18n.t('timeAttack.scoreLabel', { score: this.score }));
    this.hudBar?.setProgress((this.streak % 5) / 5, i18n.t('timeAttack.multiplierLabel', { mult }));
  }

  _spawnFloatingCallout(x, y, txtStr, hexColor) {
    const txt = this.add
      .text(x, y, txtStr, {
        fontFamily: THEME.fonts.display,
        fontSize: '24px',
        fontStyle: '700',
        color: hexColor,
        stroke: THEME.colors.inkHex,
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(490);
    this.tweens.add({
      targets: txt,
      y: y - 42,
      alpha: 0,
      duration: 900,
      onComplete: () => txt.destroy(),
    });
  }

  _togglePause() {
    if (this.isFinished) return;
    this.isPaused = !this.isPaused;
    // Anti-cheat: hide active equation & answer labels while Time Attack is paused
    this.answerCards.forEach((c) => c.setObscured(this.isPaused));
    this.equationText.setVisible(!this.isPaused);
    if (this.isPaused) this._openPauseOverlay();
    else this._destroyPauseOverlay();
  }

  _openPauseOverlay() {
    if (this.pauseLayer) return;
    const { width, height, isPortrait } = getLayoutProfile(this);
    const pw = isPortrait ? 560 : 500;
    const ph = isPortrait ? 450 : 380;

    this.pauseLayer = new FantasyPanel(this, width / 2, height / 2, { width: pw, height: ph, modal: true }).setDepth(1200);
    const title = this.add
      .text(0, -ph / 2 + 46, i18n.t('gameplay.pausedTitle'), {
        fontFamily: THEME.fonts.display,
        fontSize: '32px',
        fontStyle: '700',
        color: THEME.colors.textGold,
        stroke: THEME.colors.inkHex,
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    const notice = this.add
      .text(0, -ph / 2 + 94, i18n.t('gameplay.pausedNotice'), {
        fontFamily: THEME.fonts.ui,
        fontSize: '15px',
        fontStyle: '700',
        color: THEME.colors.textMuted,
        align: 'center',
        wordWrap: { width: pw - 70 },
      })
      .setOrigin(0.5);

    const resumeBtn = new FantasyButton(this, 0, -14, {
      width: 300,
      height: 58,
      variant: 'primary',
      label: i18n.t('gameplay.resume'),
      fontSize: 20,
      onClick: () => this._togglePause(),
    });
    const settingsBtn = new FantasyButton(this, 0, 58, {
      width: 300,
      height: 54,
      variant: 'secondary',
      label: i18n.t('menu.settings'),
      fontSize: 18,
      onClick: () => this.settingsModal.open(),
    });
    const quitBtn = new FantasyButton(this, 0, 128, {
      width: 300,
      height: 54,
      variant: 'danger',
      label: i18n.t('timeAttack.mainMenu'),
      fontSize: 18,
      onClick: () => this.scene.start('MainMenuScene'),
    });
    this.pauseLayer.add([title, notice, resumeBtn, settingsBtn, quitBtn]);
  }

  _destroyPauseOverlay() {
    if (this.pauseLayer) {
      this.pauseLayer.destroy(true);
      this.pauseLayer = null;
    }
  }

  _refreshLocalizedLabels() {
    this.hudBar?.setTitle(i18n.t('timeAttack.hudTitle'));
    this._updateScoreHUD();
    if (this.pauseLayer) {
      this._destroyPauseOverlay();
      this._openPauseOverlay();
    }
  }

  _finishRun() {
    if (this.isFinished) return;
    this.isFinished = true;
    this.answerCards.forEach((c) => c.setEnabled(false));
    audioManager.stopBgm();
    audioManager.playSfx('audio_sfx_win');

    this.summaryData = rewardManager.awardTimeAttackFinish({
      score: this.score,
      bestStreak: this.bestStreak,
      correctCount: this.correctCount,
    });
    this._showSummaryOverlay();
  }

  _showSummaryOverlay() {
    const { width, height, isPortrait } = getLayoutProfile(this);
    const pw = isPortrait ? 620 : 700;
    const ph = isPortrait ? 640 : 490;
    this.summaryLayer = new FantasyPanel(this, width / 2, height / 2, { width: pw, height: ph, modal: true }).setDepth(1400);

    const illus = this.add.image(0, -ph / 2 + 102, 'illus_result_stage_clear').setScale(0.74);
    const title = this.add
      .text(0, -ph / 2 + 190, i18n.t('timeAttack.finishTitle'), {
        fontFamily: THEME.fonts.display,
        fontSize: '32px',
        fontStyle: '700',
        color: THEME.colors.textGold,
        stroke: THEME.colors.inkHex,
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    this.summaryLayer.add([illus, title]);

    if (this.summaryData?.isNewRecord) {
      this.summaryLayer.add(
        this.add
          .text(0, -ph / 2 + 232, i18n.t('timeAttack.newRecordBanner'), {
            fontFamily: THEME.fonts.ui,
            fontSize: '18px',
            fontStyle: '800',
            color: THEME.colors.successGlowHex,
            stroke: THEME.colors.inkHex,
            strokeThickness: 4,
          })
          .setOrigin(0.5)
      );
    }

    const line1 = this.add
      .text(
        0,
        -ph / 2 + 276,
        i18n.t('timeAttack.summaryLine', {
          score: this.score,
          best: this.summaryData.bestScore,
          correct: this.correctCount,
        }),
        {
          fontFamily: THEME.fonts.ui,
          fontSize: '19px',
          fontStyle: '800',
          color: THEME.colors.textLight,
          align: 'center',
          wordWrap: { width: pw - 70 },
        }
      )
      .setOrigin(0.5);

    const line2 = this.add
      .text(
        0,
        -ph / 2 + 314,
        i18n.t('timeAttack.streakAndCoins', {
          streak: this.bestStreak,
          coins: this.summaryData.coinsEarned,
        }),
        {
          fontFamily: THEME.fonts.ui,
          fontSize: '18px',
          fontStyle: '800',
          color: THEME.colors.textGold,
        }
      )
      .setOrigin(0.5);

    const btnY = ph / 2 - (isPortrait ? 86 : 64);
    const againBtn = new FantasyButton(this, isPortrait ? 0 : 148, isPortrait ? btnY - 72 : btnY, {
      width: isPortrait ? 380 : 240,
      height: 56,
      variant: 'primary',
      label: i18n.t('timeAttack.playAgain'),
      fontSize: 19,
      onClick: () => this.scene.restart(),
    });
    const menuBtn = new FantasyButton(this, isPortrait ? 0 : -148, btnY, {
      width: isPortrait ? 380 : 220,
      height: 54,
      variant: 'secondary',
      label: i18n.t('timeAttack.mainMenu'),
      fontSize: 18,
      onClick: () => this.scene.start('MainMenuScene'),
    });

    this.summaryLayer.add([line1, line2, menuBtn, againBtn]);
  }
}

