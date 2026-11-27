import { THEME } from '../config/theme.tokens.js';
import { getRegionById } from '../config/regions.config.js';
import { getEquippedSkinConfig, getEquippedCompanionConfig } from '../config/cosmetics.config.js';
import { i18n } from '../localization/index.js';
import { saveManager } from '../managers/SaveManager.js';
import { audioManager } from '../managers/AudioManager.js';
import { buildQuestion } from '../managers/QuestionGenerator.js';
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

/**
 * Parameterized Guardian Boss Battle Scene for Regions 1-10 (docs/GDD.md Section 8).
 */
export default class GuardianBattleScene extends Phaser.Scene {
  constructor() {
    super('GuardianBattleScene');
    this._unsubLocale = null;
  }

  init(data) {
    this.region = getRegionById(data?.regionId || 'region_01');
    this.stage = this.region.stages[2];

    this.maxBossHp = 100;
    this.bossHp = 100;
    this.maxHearts = 4;
    this.hearts = 4;
    this.remainingSec = 120;

    this.questionsAnswered = 0;
    this.firstTryCorrect = 0;
    this.missedThisQuestion = false;
    this.missedFacts = [];
    this.totalResponseMs = 0;
    this.questionStartedAt = 0;
    this.recentPairs = [];

    this.streak = 0;
    this.streakBonusCoins = 0;
    this.discordSurgeActive = false;

    this.isBusy = false;
    this.isPaused = false;
    this.isFinished = false;
    this.currentQuestion = null;
  }

  create() {
    fadeSceneIn(this);
    saveManager.load();
    audioManager.bindScene(this);
    audioManager.playBgm('audio_bgm_boss', this);

    this.toast = new ToastNotification(this);
    this.settingsModal = new SettingsModal(this, {
      onLocaleChanged: () => this._refreshLocalizedLabels(),
    });

    this.worldLayer = this.add.container(0, 0);
    this.hudLayer = this.add.container(0, 0).setDepth(500);
    this.pauseLayer = null;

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
      this._finishBattle(false);
    }
  }

  handleResize() {
    if (!this.scene.isActive('GuardianBattleScene')) return;
    this.cameras.main.setSize(this.scale.width, this.scale.height);
    this._applyLayout();
    if (this.settingsModal?.isOpen) this.settingsModal.reposition();
    if (this.pauseLayer) {
      this._destroyPauseOverlay();
      this._openPauseOverlay();
    }
  }

  _createArena() {
    this.bgImage = this.add.image(0, 0, this.region.bgKey).setOrigin(0.5);

    this.propMonolith = null;
    if (this.region.index === 1 && this.textures.exists('env_props_region_01')) {
      this.propMonolith = this.add.image(0, 0, 'env_props_region_01', 3).setOrigin(0.5);
    }

    const saveData = saveManager.getData();
    this.skinKey = getEquippedSkinConfig(saveData).textureKey;
    this.compKey = getEquippedCompanionConfig(saveData).textureKey;

    this.piko = this.add.sprite(0, 0, this.compKey);
    if (this.anims.exists(`${this.compKey}_idle`)) this.piko.play(`${this.compKey}_idle`);

    this.apprentice = this.add.sprite(0, 0, this.skinKey);
    if (this.anims.exists(`${this.skinKey}_idle`)) this.apprentice.play(`${this.skinKey}_idle`);

    this.surgeAura = this.add.circle(0, 0, 118, 0x8b5cf6, 0.24).setVisible(false);

    const bossKey = this.region.bossKey;
    this.boss = this.add.sprite(0, 0, bossKey);
    if (this.anims.exists(`${bossKey}_idle`)) this.boss.play(`${bossKey}_idle`);

    this.worldLayer.add([this.bgImage]);
    if (this.propMonolith) this.worldLayer.add(this.propMonolith);
    this.worldLayer.add([this.piko, this.apprentice, this.surgeAura, this.boss]);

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

    this.surgeBanner = this.add
      .text(0, 0, i18n.t('boss.discordSurge'), {
        fontFamily: THEME.fonts.display,
        fontSize: '18px',
        fontStyle: '700',
        color: '#E879F9',
        stroke: THEME.colors.inkHex,
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setVisible(false);
    this.worldLayer.add([this.streakText, this.surgeBanner]);

    this.answerCards = [];
    for (let i = 0; i < 4; i += 1) {
      const card = new AnswerCard(this, 0, 0, i, {
        onSelect: (val, cardObj) => this._handleAnswerSelected(val, cardObj),
      });
      this.answerCards.push(card);
      this.worldLayer.add(card);
    }

    const coins = (saveManager.getData().player.coins ?? 0) + this.streakBonusCoins;
    this.hudBar = new HudBar(this, {
      title: `${i18n.t(this.region.nameKey)} • ${this.region.table}×`,
      maxHearts: this.maxHearts,
      hearts: this.hearts,
      showTimer: true,
      timerSeconds: this.remainingSec,
      coins,
      barColor: THEME.colors.mistake,
      progressRatio: 1,
      progressText: this._bossHpLabel(),
      onPause: () => this._togglePause(),
    });
    this.hudLayer.add(this.hudBar);
  }

  _applyLayout() {
    const profile = getLayoutProfile(this);
    const { width, height, isPortrait } = profile;

    this.bgImage.setTexture(isPortrait ? this.region.bgPortraitKey : this.region.bgKey).setPosition(width / 2, height / 2);

    if (isPortrait) {
      if (this.propMonolith) this.propMonolith.setPosition(360, 405).setScale(0.75);
      this.piko.setPosition(88, 304).setScale(0.62);
      this.apprentice.setPosition(188, 360).setScale(0.74);
      this.boss.setPosition(540, 342).setScale(0.78);
      this.surgeAura.setPosition(540, 342).setScale(0.85);

      this.plaqueContainer.setPosition(360, 558);
      this.plaqueBg.setSize(620 * 2, 124 * 2);
      this.equationText.setFontSize(52);
      this.streakText.setPosition(360, 1046);
      this.surgeBanner.setPosition(540, 214);

      this.answerCards.forEach((card, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        card.resize(200 + col * 320, 745 + row * 170, 296, 140, 44);
      });
    } else {
      if (this.propMonolith) this.propMonolith.setPosition(1168, 438).setScale(0.78);
      this.piko.setPosition(195, 355).setScale(0.78);
      this.apprentice.setPosition(346, 406).setScale(0.88);
      this.boss.setPosition(950, 366).setScale(0.92);
      this.surgeAura.setPosition(950, 366).setScale(1.0);

      this.plaqueContainer.setPosition(640, 162);
      this.plaqueBg.setSize(520 * 2, 120 * 2);
      this.equationText.setFontSize(54);
      this.streakText.setPosition(640, 244);
      this.surgeBanner.setPosition(950, 200);

      this.answerCards.forEach((card, idx) => {
        card.resize(236 + idx * 268, 610, 240, 110, 42);
      });
    }

    this.hudBar.applyProfile(profile);
  }

  _nextQuestion() {
    this.missedThisQuestion = false;
    this.questionStartedAt = this.time.now;
    this.isBusy = false;

    const n = this.region.table;
    let a = n;
    if (n >= 2 && Math.random() < 0.3) {
      a = 1 + Math.floor(Math.random() * (n - 1));
    }
    let b = 1 + Math.floor(Math.random() * 10);
    let tries = 0;
    while (this.recentPairs.includes(`${a}x${b}`) && tries < 10) {
      b = 1 + Math.floor(Math.random() * 10);
      tries += 1;
    }
    this.recentPairs = [...this.recentPairs.slice(-1), `${a}x${b}`];

    this.currentQuestion = buildQuestion(a, b);
    this.equationText.setText(`${a} × ${b} = ?`);
    this.hintCaption.setVisible(false);

    this.answerCards.forEach((card, idx) => {
      card.setValue(this.currentQuestion.options[idx]);
      card.setObscured(this.isPaused);
    });

    this._updateStreakDisplay();
  }

  _handleAnswerSelected(val, cardObj) {
    if (this.isBusy || this.isPaused || this.isFinished) return;
    const q = this.currentQuestion;
    const responseMs = Math.max(250, this.time.now - this.questionStartedAt);

    if (val === q.correct) {
      this._onCorrectCast(q, cardObj, responseMs);
    } else {
      this._onGuardianCounter(q, cardObj, responseMs);
    }
  }

  _onCorrectCast(q, cardObj, responseMs) {
    this.isBusy = true;
    this.answerCards.forEach((c) => c.setEnabled(false));
    cardObj.setFeedback('correct');
    audioManager.playSfx('audio_sfx_correct');

    this.questionsAnswered += 1;
    if (!this.missedThisQuestion) {
      this.firstTryCorrect += 1;
    }
    this.totalResponseMs += responseMs;
    learningStatsManager.recordAttempt(q.a, q.b, !this.missedThisQuestion, responseMs);

    this.streak += 1;
    let dmg = 10;
    let callout = '-10';
    if (this.streak >= 5) {
      dmg = 20;
      callout = `-20 ${i18n.t('boss.arcaneBurst')}`;
    } else if (this.streak >= 3) {
      dmg = 15;
      callout = `-15 ${i18n.t('boss.criticalSpark')}`;
    }
    if (this.streak >= 3) {
      this.streakBonusCoins += 2;
      this.hudBar.setCoins((saveManager.getData().player.coins ?? 0) + this.streakBonusCoins);
    }
    this._updateStreakDisplay();
    achievementManager.evaluateAll({ streak: this.streak }, this.toast);

    if (this.anims.exists(`${this.skinKey}_cast`)) {
      this.apprentice.play(`${this.skinKey}_cast`);
      this.apprentice.once('animationcomplete', () => {
        if (this.apprentice?.scene && this.anims.exists(`${this.skinKey}_idle`)) this.apprentice.play(`${this.skinKey}_idle`);
      });
    }
    if (this.anims.exists(`${this.compKey}_cheer`)) {
      this.piko.play(`${this.compKey}_cheer`);
      this.piko.once('animationcomplete', () => {
        if (this.piko?.scene && this.anims.exists(`${this.compKey}_idle`)) this.piko.play(`${this.compKey}_idle`);
      });
    }

    const orb = this.add.sprite(this.apprentice.x + 50, this.apprentice.y - 24, 'vfx_spell_orb').setDepth(450);
    if (this.anims.exists('spell_orb_fly')) orb.play('spell_orb_fly');

    this.bossHp = Math.max(0, this.bossHp - dmg);
    const isPurified = this.bossHp <= 0;
    const bossKey = this.region.bossKey;

    this.tweens.add({
      targets: orb,
      x: this.boss.x - 20,
      y: this.boss.y - 10,
      duration: 260,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        orb.destroy();
        this._spawnDamagePopup(this.boss.x, this.boss.y - 96, callout, dmg >= 15);
        this._spawnSparks(this.boss.x - 10, this.boss.y, isPurified ? 28 : 14);
        this.hudBar.setProgress(this.bossHp / this.maxBossHp, this._bossHpLabel());

        if (isPurified) {
          this.surgeAura.setVisible(false);
          this.surgeBanner.setVisible(false);
          if (this.anims.exists(`${bossKey}_purified`)) this.boss.play(`${bossKey}_purified`);
          if (this.anims.exists('apprentice_cheer')) this.apprentice.play('apprentice_cheer');
          this.time.delayedCall(950, () => this._finishBattle(true));
        } else {
          if (this.anims.exists(`${bossKey}_hit`)) {
            this.boss.play(`${bossKey}_hit`);
            this.boss.once('animationcomplete', () => {
              if (this.boss?.scene && this.anims.exists(`${bossKey}_idle`)) this.boss.play(`${bossKey}_idle`);
            });
          }

          if (!this.discordSurgeActive && this.bossHp <= 50) {
            this._activateDiscordSurge();
          }

          this.time.delayedCall(430, () => {
            if (!this.isFinished) this._nextQuestion();
          });
        }
      },
    });
  }

  _onGuardianCounter(q, cardObj, responseMs) {
    this.isBusy = true;
    this.answerCards.forEach((c) => c.setEnabled(false));
    audioManager.playSfx('audio_sfx_wrong');

    cardObj.setFeedback('wrong');
    this.streak = 0;
    this._updateStreakDisplay();

    // Gentle guardian lunge animation
    const baseBossX = this.boss.x;
    this.tweens.add({
      targets: this.boss,
      x: baseBossX - 24,
      duration: 120,
      yoyo: true,
      onComplete: () => {
        if (this.boss?.scene) this.boss.x = baseBossX;
      },
    });

    if (!this.missedThisQuestion) {
      this.missedThisQuestion = true;
      learningStatsManager.recordAttempt(q.a, q.b, false, responseMs);
      if (!this.missedFacts.some((f) => f.a === q.a && f.b === q.b)) {
        this.missedFacts.push({ a: q.a, b: q.b, correct: q.correct });
      }
    }

    const rightCard = this.answerCards.find((c) => c._value === q.correct);
    rightCard?.setFeedback('hint');
    this.equationText.setText(`${q.a} × ${q.b} = ${q.correct}`);
    this.hintCaption.setText(i18n.t('gameplay.teachingHint', { a: q.a, b: q.b, ans: q.correct })).setVisible(true);

    this.hearts = Math.max(0, this.hearts - 1);
    this.hudBar.setHearts(this.hearts);
    if (this.hearts <= 0) {
      this.time.delayedCall(1100, () => this._finishBattle(false));
      return;
    }

    this.time.delayedCall(1200, () => {
      if (this.isFinished || !this.scene.isActive('GuardianBattleScene')) return;
      this.isBusy = false;
      this.answerCards.forEach((c) => {
        if (c._value !== q.correct) c.setFeedback('idle');
        c.setEnabled(true);
      });
    });
  }

  _activateDiscordSurge() {
    this.discordSurgeActive = true;
    this.surgeAura.setVisible(true);
    this.surgeBanner.setVisible(true).setAlpha(1);
    this.tweens.add({
      targets: this.surgeAura,
      scaleX: 1.15,
      scaleY: 1.15,
      alpha: 0.42,
      duration: 620,
      yoyo: true,
      repeat: -1,
    });
  }

  _spawnDamagePopup(x, y, text, isCrit) {
    const txt = this.add
      .text(x, y, text, {
        fontFamily: THEME.fonts.display,
        fontSize: isCrit ? '26px' : '22px',
        fontStyle: '700',
        color: isCrit ? THEME.colors.textGold : THEME.colors.textLight,
        stroke: THEME.colors.inkHex,
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(490);
    this.tweens.add({
      targets: txt,
      y: y - 48,
      alpha: 0,
      duration: 750,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  _spawnSparks(x, y, count) {
    if (!this.textures.exists('vfx_particle_spark')) return;
    const burst = this.add.particles(x, y, 'vfx_particle_spark', {
      frame: [0, 1, 3],
      speed: { min: 80, max: 230 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.65, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 520,
      blendMode: 'ADD',
      emitting: false,
    });
    burst.setDepth(480);
    burst.explode(count);
    this.time.delayedCall(600, () => burst.destroy());
  }

  _bossHpLabel() {
    return `${i18n.t(this.region.shortBossKey)}: ${this.bossHp} / ${this.maxBossHp} HP`;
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
    this.hudBar?.setProgress(this.bossHp / this.maxBossHp, this._bossHpLabel());
    this.surgeBanner?.setText(i18n.t('boss.discordSurge'));
    this._updateStreakDisplay();
    if (this.pauseLayer) {
      this._destroyPauseOverlay();
      this._openPauseOverlay();
    }
  }

  _finishBattle(won) {
    if (this.isFinished) return;
    this.isFinished = true;
    this.answerCards.forEach((c) => c.setEnabled(false));

    const total = Math.max(1, this.questionsAnswered);
    const avgResponseMs = this.totalResponseMs / total;

    let rewardSummary = null;
    if (won) {
      rewardSummary = rewardManager.awardStageClear({
        region: this.region,
        stage: this.stage,
        totalQuestions: total,
        firstTryCorrect: this.firstTryCorrect,
        streakBonusCoins: this.streakBonusCoins,
        avgResponseMs,
      });
    }

    this.scene.start('ResultScene', {
      won,
      isGuardianBattle: true,
      isKingdomFinale: won && this.region.index === 10,
      regionId: this.region.id,
      stageId: this.stage.id,
      totalQuestions: total,
      firstTryCorrect: this.firstTryCorrect,
      avgResponseMs,
      missedFacts: this.missedFacts,
      rewardSummary,
    });
  }
}

