import { THEME } from '../config/theme.tokens.js';
import { getRegionById } from '../config/regions.config.js';
import { getEquippedSkinConfig, getEquippedCompanionConfig } from '../config/cosmetics.config.js';
import { i18n } from '../localization/index.js';
import { saveManager } from '../managers/SaveManager.js';
import { audioManager } from '../managers/AudioManager.js';
import { generateStageDeck } from '../managers/QuestionGenerator.js';
import { learningStatsManager } from '../managers/LearningStatsManager.js';
import { rewardManager } from '../managers/RewardManager.js';
import { achievementManager } from '../managers/AchievementManager.js';
import { ToastNotification } from '../ui/ToastNotification.js';
import { getLayoutProfile, fadeSceneIn } from '../ui/LayoutManager.js';
import { HudBar } from '../ui/HudBar.js';
import { AnswerCard } from '../ui/AnswerCard.js';
import { FantasyPanel } from '../ui/FantasyPanel.js';
import { FantasyButton } from '../ui/FantasyButton.js';
import { SettingsModal } from '../ui/SettingsModal.js';

export default class AdventureGameplayScene extends Phaser.Scene {
  constructor() {
    super('AdventureGameplayScene');
    this._unsubLocale = null;
  }

  init(data) {
    this.region = getRegionById(data?.regionId || 'region_01');
    const stageId = data?.stageId || `${this.region.id}_exploration`;
    this.stage = this.region.stages.find((s) => s.id === stageId) || this.region.stages[0];

    this.deck = generateStageDeck(this.region.table, this.stage.type);
    this.qIndex = 0;
    this.firstTryCorrect = 0;
    this.missedThisQuestion = false;
    this.missedFacts = [];
    this.totalResponseMs = 0;
    this.questionStartedAt = 0;

    this.streak = 0;
    this.streakBonusCoins = 0;
    this.isTimed = this.stage.type === 'challenge';
    this.maxHearts = this.isTimed ? 3 : 0;
    this.hearts = this.maxHearts;
    this.remainingSec = this.isTimed ? 90 : 0;

    this.isBusy = false;
    this.isPaused = false;
    this.isFinished = false;
  }

  create() {
    fadeSceneIn(this);
    saveManager.load();
    audioManager.bindScene(this);
    audioManager.playBgm('audio_bgm_adventure', this);

    this.toast = new ToastNotification(this);
    this.settingsModal = new SettingsModal(this, {
      onLocaleChanged: () => this._refreshLocalizedLabels(),
    });

    this.worldLayer = this.add.container(0, 0);
    this.hudLayer = this.add.container(0, 0).setDepth(500);
    this.pauseLayer = null;

    this._createActorsAndUI();
    this._applyLayout();
    this._showQuestion();

    this.keyHandler = (ev) => {
      if (this.isFinished) return;
      if (ev.key === 'Escape') {
        if (this.settingsModal.isOpen) {
          this.settingsModal.close();
        } else {
          this._togglePause();
        }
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
    if (!this.isTimed || this.isPaused || this.isFinished || this.settingsModal.isOpen) return;
    this.remainingSec = Math.max(0, this.remainingSec - delta / 1000);
    this.hudBar?.setTimer(this.remainingSec);
    if (this.remainingSec <= 0) {
      this._finishStage(false);
    }
  }

  handleResize() {
    if (!this.scene.isActive('AdventureGameplayScene')) return;
    this.cameras.main.setSize(this.scale.width, this.scale.height);
    this._applyLayout();
    if (this.settingsModal?.isOpen) {
      this.settingsModal.reposition();
    }
    if (this.pauseLayer) {
      this._destroyPauseOverlay();
      this._openPauseOverlay();
    }
  }

  _createActorsAndUI() {
    this.bgImage = this.add.image(0, 0, this.region.bgKey).setOrigin(0.5);
    const hasProps = this.region.index === 1 && this.textures.exists('env_props_region_01');
    this.propPrimary = this.add
      .image(0, 0, 'env_props_region_01', this.stage.type === 'challenge' ? 2 : 0)
      .setOrigin(0.5)
      .setVisible(hasProps);
    this.propAccent = this.add.image(0, 0, 'env_props_region_01', 1).setOrigin(0.5).setVisible(hasProps);

    const saveData = saveManager.getData();
    this.skinKey = getEquippedSkinConfig(saveData).textureKey;
    this.compKey = getEquippedCompanionConfig(saveData).textureKey;

    this.piko = this.add.sprite(0, 0, this.compKey);
    if (this.anims.exists(`${this.compKey}_idle`)) this.piko.play(`${this.compKey}_idle`);

    this.apprentice = this.add.sprite(0, 0, this.skinKey);
    if (this.anims.exists(`${this.skinKey}_idle`)) this.apprentice.play(`${this.skinKey}_idle`);

    const enemyKey = this.region.enemyKey;
    this.slime = this.add.sprite(0, 0, enemyKey);
    if (this.anims.exists(`${enemyKey}_idle`)) this.slime.play(`${enemyKey}_idle`);

    this.worldLayer.add([this.bgImage, this.propPrimary, this.propAccent, this.piko, this.apprentice, this.slime]);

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
    this.hintCaption = this.add
      .text(0, 44, '', {
        fontFamily: THEME.fonts.ui,
        fontSize: '15px',
        fontStyle: '800',
        color: THEME.colors.successGlowHex,
        stroke: THEME.colors.inkHex,
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setVisible(false);
    this.plaqueContainer.add([this.plaqueBg, this.equationText, this.hintCaption]);
    this.worldLayer.add(this.plaqueContainer);

    // Streak Banner
    this.streakText = this.add
      .text(0, 0, '', {
        fontFamily: THEME.fonts.ui,
        fontSize: '18px',
        fontStyle: '800',
        color: THEME.colors.textGold,
        stroke: THEME.colors.inkHex,
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setVisible(false);
    this.worldLayer.add(this.streakText);

    // 4 Answer Cards
    this.answerCards = [];
    for (let i = 0; i < 4; i += 1) {
      const card = new AnswerCard(this, 0, 0, i, {
        onSelect: (val, cardObj) => this._handleAnswerSelected(val, cardObj),
      });
      this.answerCards.push(card);
      this.worldLayer.add(card);
    }

    // HUD Bar
    const coins = (saveManager.getData().player.coins ?? 0) + this.streakBonusCoins;
    this.hudBar = new HudBar(this, {
      title: `${i18n.t(this.region.nameKey)} • ${this.region.table}×`,
      maxHearts: this.maxHearts,
      hearts: this.hearts,
      showTimer: this.isTimed,
      timerSeconds: this.remainingSec,
      coins,
      progressRatio: 0,
      progressText: i18n.t('gameplay.progressLabel', { current: 1, total: this.deck.length }),
      onPause: () => this._togglePause(),
    });
    this.hudLayer.add(this.hudBar);
  }

  _applyLayout() {
    const profile = getLayoutProfile(this);
    const { width, height, isPortrait } = profile;
    const hasProps = this.region.index === 1;

    this.bgImage.setTexture(isPortrait ? this.region.bgPortraitKey : this.region.bgKey).setPosition(width / 2, height / 2);

    if (isPortrait) {
      this.propPrimary.setPosition(360, 405).setScale(0.74).setVisible(hasProps);
      this.propAccent.setPosition(632, 430).setScale(0.45).setVisible(false);

      this.piko.setPosition(104, 314).setScale(0.68);
      this.apprentice.setPosition(218, 366).setScale(0.76);
      this.slime.setPosition(518, 384).setScale(0.78);

      this.plaqueContainer.setPosition(360, 560);
      this.plaqueBg.setSize(620 * 2, 124 * 2);
      this.equationText.setFontSize(52);

      this.streakText.setPosition(360, 1046);

      this.answerCards.forEach((card, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        card.resize(200 + col * 320, 745 + row * 170, 296, 140, 44);
      });
    } else {
      this.propPrimary.setPosition(132, 444).setScale(0.72).setVisible(hasProps);
      this.propAccent.setPosition(1152, 452).setScale(0.74).setVisible(hasProps);

      this.piko.setPosition(210, 358).setScale(0.78);
      this.apprentice.setPosition(364, 412).setScale(0.88);
      this.slime.setPosition(895, 428).setScale(0.86);

      this.plaqueContainer.setPosition(640, 162);
      this.plaqueBg.setSize(520 * 2, 120 * 2);
      this.equationText.setFontSize(54);

      this.streakText.setPosition(640, 244);

      this.answerCards.forEach((card, idx) => {
        card.resize(236 + idx * 268, 610, 240, 110, 42);
      });
    }

    this.hudBar.applyProfile(profile);
  }

  _showQuestion() {
    const q = this.deck[this.qIndex];
    this.missedThisQuestion = false;
    this.questionStartedAt = this.time.now;
    this.isBusy = false;

    this.equationText.setText(`${q.a} × ${q.b} = ?`);
    this.hintCaption.setVisible(false);

    this.answerCards.forEach((card, idx) => {
      card.setValue(q.options[idx]);
      card.setObscured(this.isPaused);
    });

    this.hudBar.setProgress(
      this.qIndex / this.deck.length,
      i18n.t('gameplay.progressLabel', { current: this.qIndex + 1, total: this.deck.length })
    );
    this._updateStreakDisplay();
  }

  _handleAnswerSelected(val, cardObj) {
    if (this.isBusy || this.isPaused || this.isFinished) return;
    const q = this.deck[this.qIndex];
    const responseMs = Math.max(250, this.time.now - this.questionStartedAt);

    if (val === q.correct) {
      this._onCorrectAnswer(q, cardObj, responseMs);
    } else {
      this._onWrongAnswer(q, cardObj, responseMs);
    }
  }

  _onCorrectAnswer(q, cardObj, responseMs) {
    this.isBusy = true;
    this.answerCards.forEach((c) => c.setEnabled(false));
    cardObj.setFeedback('correct');
    audioManager.playSfx('audio_sfx_correct');

    if (!this.missedThisQuestion) {
      this.firstTryCorrect += 1;
    }
    this.totalResponseMs += responseMs;
    learningStatsManager.recordAttempt(q.a, q.b, !this.missedThisQuestion, responseMs);

    this.streak += 1;
    if (this.streak >= 3) {
      this.streakBonusCoins += 2;
      this.hudBar.setCoins((saveManager.getData().player.coins ?? 0) + this.streakBonusCoins);
    }
    this._updateStreakDisplay();
    achievementManager.evaluateAll({ streak: this.streak }, this.toast);

    // Animate Apprentice cast -> Spell Orb projectile -> Slime hit/purify & Piko cheer
    if (this.anims.exists(`${this.skinKey}_cast`)) {
      this.apprentice.play(`${this.skinKey}_cast`);
      this.apprentice.once('animationcomplete', () => {
        if (this.apprentice?.scene && this.anims.exists(`${this.skinKey}_idle`)) {
          this.apprentice.play(`${this.skinKey}_idle`);
        }
      });
    }
    if (this.anims.exists(`${this.compKey}_cheer`)) {
      this.piko.play(`${this.compKey}_cheer`);
      this.piko.once('animationcomplete', () => {
        if (this.piko?.scene && this.anims.exists(`${this.compKey}_idle`)) {
          this.piko.play(`${this.compKey}_idle`);
        }
      });
    }

    const orb = this.add.sprite(this.apprentice.x + 48, this.apprentice.y - 24, 'vfx_spell_orb').setDepth(450);
    if (this.anims.exists('spell_orb_fly')) orb.play('spell_orb_fly');

    const isFinal = this.qIndex + 1 >= this.deck.length;

    this.tweens.add({
      targets: orb,
      x: this.slime.x,
      y: this.slime.y - 12,
      duration: 260,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        orb.destroy();
        this._spawnImpactSparks(this.slime.x, this.slime.y - 12);

        const enemyKey = this.region.enemyKey;
        if (isFinal && this.anims.exists(`${enemyKey}_purify`)) {
          this.slime.play(`${enemyKey}_purify`);
          if (this.anims.exists('apprentice_cheer')) this.apprentice.play('apprentice_cheer');
        } else if (this.anims.exists(`${enemyKey}_hit`)) {
          this.slime.play(`${enemyKey}_hit`);
          this.slime.once('animationcomplete', () => {
            if (this.slime?.scene && this.anims.exists(`${enemyKey}_idle`)) {
              this.slime.play(`${enemyKey}_idle`);
            }
          });
        }

        this.hudBar.setProgress(
          (this.qIndex + 1) / this.deck.length,
          i18n.t('gameplay.progressLabel', { current: Math.min(this.qIndex + 2, this.deck.length), total: this.deck.length })
        );

        this.time.delayedCall(isFinal ? 680 : 380, () => {
          if (this.isFinished) return;
          if (isFinal) {
            this._finishStage(true);
          } else {
            this.qIndex += 1;
            this._showQuestion();
          }
        });
      },
    });
  }

  _onWrongAnswer(q, cardObj, responseMs) {
    this.isBusy = true;
    this.answerCards.forEach((c) => c.setEnabled(false));
    audioManager.playSfx('audio_sfx_wrong');

    cardObj.setFeedback('wrong');
    this.streak = 0;
    this._updateStreakDisplay();

    if (!this.missedThisQuestion) {
      this.missedThisQuestion = true;
      learningStatsManager.recordAttempt(q.a, q.b, false, responseMs);
      if (!this.missedFacts.some((f) => f.a === q.a && f.b === q.b)) {
        this.missedFacts.push({ a: q.a, b: q.b, correct: q.correct });
      }
    }

    // Non-punitive 1.2s teaching flash: highlight the right card & show completed equation
    const rightCard = this.answerCards.find((c) => c._value === q.correct);
    rightCard?.setFeedback('hint');
    this.equationText.setText(`${q.a} × ${q.b} = ${q.correct}`);
    this.hintCaption.setText(i18n.t('gameplay.teachingHint', { a: q.a, b: q.b, ans: q.correct })).setVisible(true);

    if (this.isTimed) {
      this.hearts = Math.max(0, this.hearts - 1);
      this.hudBar.setHearts(this.hearts);
      if (this.hearts <= 0) {
        this.time.delayedCall(1050, () => this._finishStage(false));
        return;
      }
    }

    this.time.delayedCall(1200, () => {
      if (this.isFinished || !this.scene.isActive('AdventureGameplayScene')) return;
      this.isBusy = false;
      this.answerCards.forEach((c) => {
        if (c._value !== q.correct) {
          c.setFeedback('idle');
          c.setEnabled(true);
        } else {
          // Keep emerald guide active until learner confirms the correct rune
          c.setEnabled(true);
        }
      });
    });
  }

  _spawnImpactSparks(x, y) {
    if (!this.textures.exists('vfx_particle_spark')) return;
    const burst = this.add.particles(x, y, 'vfx_particle_spark', {
      frame: [0, 1, 3],
      speed: { min: 70, max: 190 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.55, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 420,
      blendMode: 'ADD',
      emitting: false,
    });
    burst.setDepth(480);
    burst.explode(14);
    this.time.delayedCall(500, () => burst.destroy());
  }

  _updateStreakDisplay() {
    if (this.streak >= 3) {
      this.streakText.setText(i18n.t('gameplay.streakLabel', { count: this.streak })).setVisible(true);
    } else if (this.streak === 2) {
      this.streakText.setText(i18n.t('gameplay.streakPlain', { count: this.streak })).setVisible(true);
    } else {
      this.streakText.setVisible(false);
    }
  }

  _togglePause() {
    if (this.isFinished) return;
    this.isPaused = !this.isPaused;
    this.answerCards.forEach((c) => c.setObscured(this.isPaused));
    this.equationText.setVisible(!this.isPaused);
    this.hintCaption.setVisible(false);

    if (this.isPaused) {
      this._openPauseOverlay();
    } else {
      this._destroyPauseOverlay();
    }
  }

  _openPauseOverlay() {
    if (this.pauseLayer) return;
    const { width, height, isPortrait } = getLayoutProfile(this);
    const pw = isPortrait ? 560 : 500;
    const ph = isPortrait ? 450 : 380;

    this.pauseLayer = new FantasyPanel(this, width / 2, height / 2, {
      width: pw,
      height: ph,
      modal: true,
    }).setDepth(1200);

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
      label: i18n.t('gameplay.quitToMap'),
      fontSize: 18,
      onClick: () => this.scene.start('WorldMapScene', { selectedRegionId: this.region.id }),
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
    this.hudBar?.setTitle(`${i18n.t(this.region.nameKey)} • ${this.region.table}×`);
    this.hudBar?.setProgress(
      this.qIndex / this.deck.length,
      i18n.t('gameplay.progressLabel', { current: Math.min(this.qIndex + 1, this.deck.length), total: this.deck.length })
    );
    this._updateStreakDisplay();
    if (this.pauseLayer) {
      this._destroyPauseOverlay();
      this._openPauseOverlay();
    }
  }

  _finishStage(won) {
    if (this.isFinished) return;
    this.isFinished = true;
    this.answerCards.forEach((c) => c.setEnabled(false));

    const totalQuestions = this.deck.length;
    const avgResponseMs = totalQuestions > 0 ? this.totalResponseMs / Math.max(1, this.qIndex + (won ? 1 : 0)) : 0;

    let rewardSummary = null;
    if (won) {
      rewardSummary = rewardManager.awardStageClear({
        region: this.region,
        stage: this.stage,
        totalQuestions,
        firstTryCorrect: this.firstTryCorrect,
        streakBonusCoins: this.streakBonusCoins,
        avgResponseMs,
      });
    }

    this.scene.start('ResultScene', {
      won,
      regionId: this.region.id,
      stageId: this.stage.id,
      totalQuestions,
      firstTryCorrect: this.firstTryCorrect,
      avgResponseMs,
      missedFacts: this.missedFacts,
      rewardSummary,
    });
  }
}

