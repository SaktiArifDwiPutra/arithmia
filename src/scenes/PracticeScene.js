import { THEME } from '../config/theme.tokens.js';
import { isPracticeUnlocked } from '../config/progression.config.js';
import { getEquippedSkinConfig, getEquippedCompanionConfig } from '../config/cosmetics.config.js';
import { i18n } from '../localization/index.js';
import { saveManager } from '../managers/SaveManager.js';
import { audioManager } from '../managers/AudioManager.js';
import { buildQuestion } from '../managers/QuestionGenerator.js';
import { learningStatsManager } from '../managers/LearningStatsManager.js';
import { rewardManager } from '../managers/RewardManager.js';
import { getLayoutProfile, fadeSceneIn } from '../ui/LayoutManager.js';
import { FantasyPanel } from '../ui/FantasyPanel.js';
import { FantasyButton } from '../ui/FantasyButton.js';
import { HudBar } from '../ui/HudBar.js';
import { AnswerCard } from '../ui/AnswerCard.js';
import { ToastNotification } from '../ui/ToastNotification.js';
import { SettingsModal } from '../ui/SettingsModal.js';

function shuffleList(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default class PracticeScene extends Phaser.Scene {
  constructor() {
    super('PracticeScene');
    this._unsubLocale = null;
  }

  init(data) {
    const saveData = saveManager.load();
    this.highestTable = Math.max(1, saveData.adventure?.highestUnlockedRegion ?? 1);
    this.phase = data?.startMistakeReview ? 'playing' : 'setup';
    this.modeType = data?.startMistakeReview ? 'mistakes' : 'table'; // 'table' | 'mixed' | 'mistakes'
    this.selectedTable = Math.min(this.highestTable, data?.table ?? 1);
    this.arrayHelperOn = true;

    this.deck = [];
    this.qIndex = 0;
    this.firstTryCorrect = 0;
    this.missedThisQuestion = false;
    this.questionStartedAt = 0;
    this.isBusy = false;
    this.sessionSummary = null;
  }

  create() {
    const saveData = saveManager.load();
    if (!isPracticeUnlocked(saveData)) {
      this.scene.start('MainMenuScene');
      return;
    }

    audioManager.bindScene(this);
    audioManager.playBgm('audio_bgm_adventure', this);
    fadeSceneIn(this);

    this.toast = new ToastNotification(this);
    this.settingsModal = new SettingsModal(this, {
      onLocaleChanged: () => this._rebuild(),
    });

    this.rootLayer = this.add.container(0, 0);
    if (this.phase === 'playing') {
      this._buildDeck();
    }
    this._rebuild();

    this.keyHandler = (ev) => {
      if (this.phase !== 'playing' || this.isBusy || this.settingsModal.isOpen) return;
      const idx = ['1', '2', '3', '4'].indexOf(ev.key);
      if (idx !== -1 && this.answerCards?.[idx]) {
        this.answerCards[idx].triggerSelect();
      }
    };
    this.input.keyboard?.on('keydown', this.keyHandler);

    this._onResize = () => this.handleResize();
    this.scale.on('resize', this._onResize);
    this._unsubLocale = i18n.subscribe(() => this._rebuild());

    this.events.once('shutdown', () => {
      this.scale.off('resize', this._onResize);
      this.input.keyboard?.off('keydown', this.keyHandler);
      this._unsubLocale?.();
      this._unsubLocale = null;
      this.toast?.hide();
    });
  }

  handleResize() {
    if (!this.scene.isActive('PracticeScene')) return;
    this.cameras.main.setSize(this.scale.width, this.scale.height);
    this._rebuild();
    if (this.settingsModal?.isOpen) this.settingsModal.reposition();
  }

  _rebuild() {
    this.rootLayer.removeAll(true);
    this.answerCards = [];
    if (this.phase === 'setup') this._buildSetupView();
    else if (this.phase === 'playing') this._buildPlayingView();
    else this._buildSummaryView();
  }

  _buildSetupView() {
    const { width, height, isPortrait } = getLayoutProfile(this);
    const bg = this.add.image(width / 2, height / 2, isPortrait ? 'bg_region_01_portrait' : 'bg_region_01').setOrigin(0.5);
    const scrim = this.add.rectangle(width / 2, height / 2, width, height, THEME.colors.modalScrim, 0.58);

    const pw = isPortrait ? 650 : 760;
    const ph = isPortrait ? 900 : 540;
    const panel = new FantasyPanel(this, width / 2, height / 2, { width: pw, height: ph });
    this.rootLayer.add([bg, scrim, panel]);

    const title = this.add
      .text(0, -ph / 2 + 46, i18n.t('practice.setupTitle'), {
        fontFamily: THEME.fonts.display,
        fontSize: isPortrait ? '34px' : '32px',
        fontStyle: '700',
        color: THEME.colors.textGold,
        stroke: THEME.colors.inkHex,
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    const sub = this.add
      .text(0, -ph / 2 + 88, i18n.t('practice.setupSubtitle'), {
        fontFamily: THEME.fonts.ui,
        fontSize: '16px',
        fontStyle: '700',
        color: THEME.colors.textMuted,
        align: 'center',
        wordWrap: { width: pw - 90 },
      })
      .setOrigin(0.5);
    panel.add([title, sub]);

    // 1x..10x Table Selection Grid (5x2)
    const cols = 5;
    const chipW = isPortrait ? 106 : 118;
    const chipH = 54;
    const gapX = isPortrait ? 12 : 16;
    const gapY = 16;
    const startX = -((cols - 1) * (chipW + gapX)) / 2;
    const gridTopY = -ph / 2 + (isPortrait ? 170 : 162);

    for (let n = 1; n <= 10; n += 1) {
      const col = (n - 1) % cols;
      const row = Math.floor((n - 1) / cols);
      const cx = startX + col * (chipW + gapX);
      const cy = gridTopY + row * (chipH + gapY);
      const unlocked = n <= this.highestTable;
      const isSelected = this.modeType === 'table' && this.selectedTable === n;

      const chip = new FantasyButton(this, cx, cy, {
        width: chipW,
        height: chipH,
        variant: isSelected ? 'primary' : 'secondary',
        label: i18n.t('practice.tableChip', { n }),
        fontSize: 20,
        locked: !unlocked,
        onClick: () => {
          this.modeType = 'table';
          this.selectedTable = n;
          this._rebuild();
        },
      });
      panel.add(chip);
    }

    const rowAfterGrid = gridTopY + 132;
    const mixedBtn = new FantasyButton(this, isPortrait ? 0 : -160, rowAfterGrid, {
      width: isPortrait ? 520 : 296,
      height: 56,
      variant: this.modeType === 'mixed' ? 'primary' : 'secondary',
      label: i18n.t('practice.mixedUnlocked', { range: `1–${this.highestTable}×` }),
      fontSize: 18,
      onClick: () => {
        this.modeType = 'mixed';
        this._rebuild();
      },
    });
    panel.add(mixedBtn);

    const weakFacts = learningStatsManager.getWeakFacts(this.highestTable);
    const mistakeY = isPortrait ? rowAfterGrid + 74 : rowAfterGrid;
    const mistakeX = isPortrait ? 0 : 160;
    const mistakeBtn = new FantasyButton(this, mistakeX, mistakeY, {
      width: isPortrait ? 520 : 296,
      height: 56,
      variant: this.modeType === 'mistakes' ? 'primary' : 'secondary',
      label: i18n.t('practice.mistakeReviewBtn', { count: weakFacts.length }),
      fontSize: 18,
      locked: weakFacts.length === 0,
      onClick: () => {
        this.modeType = 'mistakes';
        this._rebuild();
      },
      onLockedClick: () => this.toast.show(i18n.t('practice.noMistakesBadge'), { accentColor: THEME.colors.success }),
    });
    panel.add(mistakeBtn);

    if (weakFacts.length === 0) {
      const clearNote = this.add
        .text(0, (isPortrait ? mistakeY : rowAfterGrid) + 46, i18n.t('practice.noMistakesBadge'), {
          fontFamily: THEME.fonts.ui,
          fontSize: '15px',
          fontStyle: '800',
          color: THEME.colors.successGlowHex,
        })
        .setOrigin(0.5);
      panel.add(clearNote);
    }

    // Array Helper Toggle
    const helperY = isPortrait ? ph / 2 - 208 : ph / 2 - 140;
    const helperBtn = new FantasyButton(this, 0, helperY, {
      width: isPortrait ? 440 : 320,
      height: 50,
      variant: 'secondary',
      label: i18n.t(this.arrayHelperOn ? 'practice.arrayHelperOn' : 'practice.arrayHelperOff'),
      fontSize: 17,
      onClick: () => {
        this.arrayHelperOn = !this.arrayHelperOn;
        this._rebuild();
      },
    });
    panel.add(helperBtn);

    // Start + Back
    const footerY = ph / 2 - (isPortrait ? 72 : 62);
    const startBtn = new FantasyButton(this, isPortrait ? 0 : 148, isPortrait ? footerY - 68 : footerY, {
      width: isPortrait ? 440 : 250,
      height: 58,
      variant: 'primary',
      label: i18n.t('practice.startPractice'),
      fontSize: 20,
      onClick: () => {
        this._buildDeck();
        this.phase = 'playing';
        this._rebuild();
      },
    });
    const backBtn = new FantasyButton(this, isPortrait ? 0 : -148, footerY, {
      width: isPortrait ? 440 : 220,
      height: 54,
      variant: 'secondary',
      label: i18n.t('common.back'),
      fontSize: 18,
      onClick: () => this.scene.start('MainMenuScene'),
    });
    panel.add([backBtn, startBtn]);
  }

  _buildDeck() {
    this.qIndex = 0;
    this.firstTryCorrect = 0;
    this.isBusy = false;

    if (this.modeType === 'mistakes') {
      const weak = learningStatsManager.getWeakFacts(this.highestTable);
      if (weak.length > 0) {
        const picked = weak.slice(0, 10);
        this.deck = picked.map((f) => buildQuestion(f.a, f.b));
        return;
      }
      this.modeType = 'mixed';
    }

    if (this.modeType === 'mixed') {
      const list = [];
      for (let i = 0; i < 10; i += 1) {
        const a = 1 + Math.floor(Math.random() * this.highestTable);
        const b = 1 + Math.floor(Math.random() * 10);
        list.push(buildQuestion(a, b));
      }
      this.deck = list;
      return;
    }

    const ops = shuffleList([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    this.deck = ops.map((m) => buildQuestion(this.selectedTable, m));
  }

  _buildPlayingView() {
    const profile = getLayoutProfile(this);
    const { width, height, isPortrait } = profile;

    const bg = this.add.image(width / 2, height / 2, isPortrait ? 'bg_region_01_portrait' : 'bg_region_01').setOrigin(0.5);
    this.rootLayer.add(bg);

    const saveData = saveManager.getData();
    this.skinKey = getEquippedSkinConfig(saveData).textureKey;
    this.compKey = getEquippedCompanionConfig(saveData).textureKey;

    this.piko = this.add.sprite(isPortrait ? 96 : 196, isPortrait ? 314 : 362, this.compKey).setScale(isPortrait ? 0.65 : 0.78);
    if (this.anims.exists(`${this.compKey}_idle`)) this.piko.play(`${this.compKey}_idle`);
    this.apprentice = this.add.sprite(isPortrait ? 202 : 346, isPortrait ? 366 : 412, this.skinKey).setScale(isPortrait ? 0.74 : 0.88);
    if (this.anims.exists(`${this.skinKey}_idle`)) this.apprentice.play(`${this.skinKey}_idle`);
    this.rootLayer.add([this.piko, this.apprentice]);

    // Equation Plaque
    const plaque = this.add.container(isPortrait ? 360 : 640, isPortrait ? 556 : 158);
    const pns = THEME.nineSlice.plaqueEquation;
    const pbg = this.add
      .nineslice(0, 0, 'ui_plaque_equation', 0, (isPortrait ? 620 : 520) * 2, 120 * 2, pns.left, pns.right, pns.top, pns.bottom)
      .setScale(pns.scale)
      .setOrigin(0.5);
    this.equationText = this.add
      .text(0, 0, '', {
        fontFamily: THEME.fonts.display,
        fontSize: isPortrait ? '50px' : '54px',
        fontStyle: '700',
        color: THEME.colors.textLight,
        stroke: THEME.colors.inkHex,
        strokeThickness: 6,
      })
      .setOrigin(0.5);
    this.hintCaption = this.add
      .text(0, 42, '', {
        fontFamily: THEME.fonts.ui,
        fontSize: '15px',
        fontStyle: '800',
        color: THEME.colors.successGlowHex,
        stroke: THEME.colors.inkHex,
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setVisible(false);
    plaque.add([pbg, this.equationText, this.hintCaption]);
    this.rootLayer.add(plaque);

    // Array Helper Container (visual grid of glowing gems)
    this.arrayContainer = this.add.container(isPortrait ? 506 : 944, isPortrait ? 344 : 368);
    this.rootLayer.add(this.arrayContainer);

    // Quick toggle pill for Array Helper
    const helperToggle = new FantasyButton(this, isPortrait ? 506 : 1120, isPortrait ? 470 : 158, {
      width: isPortrait ? 220 : 210,
      height: 44,
      variant: 'secondary',
      label: i18n.t(this.arrayHelperOn ? 'practice.arrayHelperOn' : 'practice.arrayHelperOff'),
      fontSize: 14,
      onClick: () => {
        this.arrayHelperOn = !this.arrayHelperOn;
        helperToggle.setLabel(i18n.t(this.arrayHelperOn ? 'practice.arrayHelperOn' : 'practice.arrayHelperOff'));
        this._renderArrayHelper();
      },
    });
    this.rootLayer.add(helperToggle);

    // 4 Answer Cards
    this.answerCards = [];
    for (let i = 0; i < 4; i += 1) {
      const cx = isPortrait ? 200 + (i % 2) * 320 : 236 + i * 268;
      const cy = isPortrait ? 745 + Math.floor(i / 2) * 170 : 610;
      const cw = isPortrait ? 296 : 240;
      const ch = isPortrait ? 140 : 110;
      const card = new AnswerCard(this, cx, cy, i, {
        width: cw,
        height: ch,
        onSelect: (val, cardObj) => this._handleAnswer(val, cardObj),
      });
      card.resize(cx, cy, cw, ch, isPortrait ? 44 : 42);
      this.answerCards.push(card);
      this.rootLayer.add(card);
    }

    const modeLabel =
      this.modeType === 'mixed'
        ? `1–${this.highestTable}×`
        : this.modeType === 'mistakes'
          ? 'Review'
          : `${this.selectedTable}×`;

    this.hudBar = new HudBar(this, {
      title: i18n.t('practice.hudTitle', { label: modeLabel }),
      maxHearts: 0,
      hearts: 0,
      showTimer: false,
      coins: saveManager.getData().player.coins ?? 0,
      progressRatio: this.qIndex / Math.max(1, this.deck.length),
      progressText: i18n.t('gameplay.progressLabel', { current: this.qIndex + 1, total: this.deck.length }),
      onPause: () => {
        this.phase = 'setup';
        this._rebuild();
      },
    });
    this.hudBar.applyProfile(profile);
    this.rootLayer.add(this.hudBar);

    this._displayCurrentQuestion();
  }

  _displayCurrentQuestion() {
    const q = this.deck[this.qIndex];
    this.missedThisQuestion = false;
    this.questionStartedAt = this.time.now;
    this.isBusy = false;

    this.equationText.setText(`${q.a} × ${q.b} = ?`);
    this.hintCaption.setVisible(false);
    this.answerCards.forEach((c, i) => c.setValue(q.options[i]));
    this.hudBar?.setProgress(
      this.qIndex / this.deck.length,
      i18n.t('gameplay.progressLabel', { current: this.qIndex + 1, total: this.deck.length })
    );
    this._renderArrayHelper();
  }

  _renderArrayHelper(forceShow = false) {
    this.arrayContainer.removeAll(true);
    if (!this.arrayHelperOn && !forceShow) return;
    const q = this.deck[this.qIndex];
    if (!q) return;

    const { isPortrait } = getLayoutProfile(this);
    const boxW = isPortrait ? 270 : 340;
    const boxH = isPortrait ? 196 : 230;
    const bg = this.add.graphics();
    bg.fillStyle(THEME.colors.surfaceSlate, 0.9);
    bg.fillRoundedRect(-boxW / 2, -boxH / 2, boxW, boxH, 16);
    bg.lineStyle(2.5, THEME.colors.gold, 1);
    bg.strokeRoundedRect(-boxW / 2, -boxH / 2, boxW, boxH, 16);
    this.arrayContainer.add(bg);

    const rows = q.a;
    const cols = q.b;
    const stepX = Math.min(26, Math.floor((boxW - 36) / Math.max(1, cols)));
    const stepY = Math.min(18, Math.floor((boxH - 54) / Math.max(1, rows)));
    const gemR = Math.max(4, Math.min(8, Math.floor(Math.min(stepX, stepY) * 0.36)));
    const originX = -((cols - 1) * stepX) / 2;
    const originY = -((rows - 1) * stepY) / 2 - 10;

    const gridGfx = this.add.graphics();
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        gridGfx.fillStyle(r % 2 === 0 ? THEME.colors.arcane : THEME.colors.gold, 1);
        gridGfx.fillCircle(originX + c * stepX, originY + r * stepY, gemR);
      }
    }
    this.arrayContainer.add(gridGfx);

    const cap = this.add
      .text(0, boxH / 2 - 18, i18n.t('practice.arrayCaption', { a: rows, b: cols }), {
        fontFamily: THEME.fonts.ui,
        fontSize: '13px',
        fontStyle: '800',
        color: THEME.colors.textGold,
      })
      .setOrigin(0.5);
    this.arrayContainer.add(cap);
  }

  _handleAnswer(val, cardObj) {
    if (this.isBusy) return;
    const q = this.deck[this.qIndex];
    const responseMs = Math.max(250, this.time.now - this.questionStartedAt);

    if (val === q.correct) {
      this.isBusy = true;
      this.answerCards.forEach((c) => c.setEnabled(false));
      cardObj.setFeedback('correct');
      audioManager.playSfx('audio_sfx_correct');

      if (!this.missedThisQuestion) this.firstTryCorrect += 1;
      learningStatsManager.recordAttempt(q.a, q.b, !this.missedThisQuestion, responseMs, { isPractice: true });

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

      this.time.delayedCall(420, () => {
        if (this.qIndex + 1 >= this.deck.length) {
          this.sessionSummary = rewardManager.awardPracticeComplete();
          this.phase = 'summary';
          this._rebuild();
        } else {
          this.qIndex += 1;
          this._displayCurrentQuestion();
        }
      });
    } else {
      this.isBusy = true;
      this.answerCards.forEach((c) => c.setEnabled(false));
      audioManager.playSfx('audio_sfx_wrong');
      cardObj.setFeedback('wrong');
      if (!this.missedThisQuestion) {
        this.missedThisQuestion = true;
        learningStatsManager.recordAttempt(q.a, q.b, false, responseMs, { isPractice: true });
      }
      const rightCard = this.answerCards.find((c) => c._value === q.correct);
      rightCard?.setFeedback('hint');
      this.equationText.setText(`${q.a} × ${q.b} = ${q.correct}`);
      this.hintCaption.setText(i18n.t('gameplay.teachingHint', { a: q.a, b: q.b, ans: q.correct })).setVisible(true);
      this._renderArrayHelper(true);

      this.time.delayedCall(1200, () => {
        if (!this.scene.isActive('PracticeScene') || this.phase !== 'playing') return;
        this.isBusy = false;
        this.answerCards.forEach((c) => {
          if (c._value !== q.correct) c.setFeedback('idle');
          c.setEnabled(true);
        });
      });
    }
  }

  _buildSummaryView() {
    const { width, height, isPortrait } = getLayoutProfile(this);
    audioManager.playSfx('audio_sfx_win');

    const bg = this.add.image(width / 2, height / 2, isPortrait ? 'bg_region_01_portrait' : 'bg_region_01').setOrigin(0.5);
    const scrim = this.add.rectangle(width / 2, height / 2, width, height, THEME.colors.modalScrim, 0.65);

    const pw = isPortrait ? 620 : 680;
    const ph = isPortrait ? 640 : 480;
    const panel = new FantasyPanel(this, width / 2, height / 2, { width: pw, height: ph });
    this.rootLayer.add([bg, scrim, panel]);

    const illus = this.add.image(0, -ph / 2 + 106, 'illus_result_stage_clear').setScale(0.75);
    const title = this.add
      .text(0, -ph / 2 + 196, i18n.t('practice.completeTitle'), {
        fontFamily: THEME.fonts.display,
        fontSize: '32px',
        fontStyle: '700',
        color: THEME.colors.textGold,
        stroke: THEME.colors.inkHex,
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    const coins = this.sessionSummary?.coinsEarned ?? 10;
    const stats = this.add
      .text(0, -ph / 2 + 252, i18n.t('practice.completeStats', { correct: this.firstTryCorrect, total: this.deck.length, coins }), {
        fontFamily: THEME.fonts.ui,
        fontSize: '19px',
        fontStyle: '800',
        color: THEME.colors.textLight,
        align: 'center',
        wordWrap: { width: pw - 70 },
      })
      .setOrigin(0.5);

    const footerY = ph / 2 - (isPortrait ? 90 : 68);
    const anotherBtn = new FantasyButton(this, isPortrait ? 0 : 148, isPortrait ? footerY - 72 : footerY, {
      width: isPortrait ? 380 : 250,
      height: 56,
      variant: 'primary',
      label: i18n.t('practice.anotherSet'),
      fontSize: 18,
      onClick: () => {
        this.phase = 'setup';
        this._rebuild();
      },
    });
    const menuBtn = new FantasyButton(this, isPortrait ? 0 : -148, footerY, {
      width: isPortrait ? 380 : 220,
      height: 54,
      variant: 'secondary',
      label: i18n.t('timeAttack.mainMenu'),
      fontSize: 18,
      onClick: () => this.scene.start('MainMenuScene'),
    });

    panel.add([illus, title, stats, menuBtn, anotherBtn]);
  }
}

