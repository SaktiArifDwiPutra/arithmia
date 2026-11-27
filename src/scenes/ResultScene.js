import { THEME } from '../config/theme.tokens.js';
import { REGIONS, getRegionById } from '../config/regions.config.js';
import { i18n } from '../localization/index.js';
import { audioManager } from '../managers/AudioManager.js';
import { getLayoutProfile, fadeSceneIn } from '../ui/LayoutManager.js';
import { FantasyPanel } from '../ui/FantasyPanel.js';
import { FantasyButton } from '../ui/FantasyButton.js';
import { StarRatingBar } from '../ui/StarRatingBar.js';
import { ToastNotification } from '../ui/ToastNotification.js';

export default class ResultScene extends Phaser.Scene {
  constructor() {
    super('ResultScene');
    this._unsubLocale = null;
  }

  init(data) {
    this.result = {
      won: true,
      isGuardianBattle: false,
      isKingdomFinale: false,
      regionId: 'region_01',
      stageId: 'region_01_exploration',
      totalQuestions: 6,
      firstTryCorrect: 6,
      avgResponseMs: 2500,
      missedFacts: [],
      rewardSummary: null,
      ...data,
    };
    this.region = getRegionById(this.result.regionId);
    this.stageIdx = Math.max(0, this.region.stages.findIndex((s) => s.id === this.result.stageId));
    this.stage = this.region.stages[this.stageIdx];
  }

  create() {
    audioManager.bindScene(this);
    audioManager.stopBgm();
    audioManager.playSfx(this.result.won ? 'audio_sfx_win' : 'audio_sfx_lose');
    fadeSceneIn(this);

    this.toast = new ToastNotification(this);
    this.rootLayer = this.add.container(0, 0);
    this._buildScene();

    const newAchs = this.result.rewardSummary?.newAchievements || [];
    if (newAchs.length > 0) {
      const first = newAchs[0];
      this.toast.show(
        i18n.t('achievements.unlockedToast', { title: i18n.t(first.titleKey), coins: first.coins }),
        { accentColor: THEME.colors.gold, duration: 3400 }
      );
    }

    this._onResize = () => this.handleResize();
    this.scale.on('resize', this._onResize);
    this._unsubLocale = i18n.subscribe(() => this.handleResize());

    this.events.once('shutdown', () => {
      this.scale.off('resize', this._onResize);
      this._unsubLocale?.();
      this._unsubLocale = null;
      this.toast?.hide();
    });
  }

  handleResize() {
    if (!this.scene.isActive('ResultScene')) return;
    this.cameras.main.setSize(this.scale.width, this.scale.height);
    this.rootLayer.removeAll(true);
    this._buildScene();
  }

  _buildScene() {
    const { width, height, isPortrait } = getLayoutProfile(this);
    const { won, isGuardianBattle, isKingdomFinale } = this.result;

    const bgKey = isKingdomFinale
      ? isPortrait
        ? 'illus_result_kingdom_win_portrait'
        : 'illus_result_kingdom_win'
      : isPortrait
        ? this.region.bgPortraitKey
        : this.region.bgKey;

    const bg = this.add.image(width / 2, height / 2, bgKey).setOrigin(0.5);
    const scrim = this.add.rectangle(width / 2, height / 2, width, height, THEME.colors.modalScrim, isKingdomFinale ? 0.5 : 0.65);

    const pw = isPortrait ? 640 : 760;
    const ph = isPortrait ? 940 : 590;
    const panel = new FantasyPanel(this, width / 2, height / 2, { width: pw, height: ph });
    this.rootLayer.add([bg, scrim, panel]);

    if (won && this.textures.exists('vfx_particle_spark')) {
      const sparks = this.add.particles(0, 0, 'vfx_particle_spark', {
        frame: [0, 1],
        x: { min: 100, max: width - 100 },
        y: { min: 60, max: height - 100 },
        lifespan: { min: 1800, max: 3000 },
        speedY: { min: -40, max: -15 },
        scale: { start: 0.45, end: 0.05 },
        alpha: { start: 0.9, end: 0 },
        frequency: isKingdomFinale ? 120 : 240,
        blendMode: 'ADD',
      });
      this.rootLayer.add(sparks);
    }

    // Banner / Prime Seal Relic
    if (won && isGuardianBattle) {
      const relicImg =
        this.region.index === 1
          ? this.add.image(0, -ph / 2 + (isPortrait ? 116 : 96), 'relic_01_unity').setScale(isPortrait ? 1.05 : 0.92)
          : this.add
              .image(0, -ph / 2 + (isPortrait ? 116 : 96), 'relic_set_02_10', this.region.relicSheetFrame)
              .setScale(isPortrait ? 1.05 : 0.92);
      panel.add(relicImg);
    } else {
      const illusKey = won ? 'illus_result_stage_clear' : 'illus_result_regroup';
      const illus = this.add
        .image(0, -ph / 2 + (isPortrait ? 126 : 104), illusKey)
        .setScale(isPortrait ? 0.92 : 0.78)
        .setOrigin(0.5);
      panel.add(illus);
    }

    const titleKey = !won
      ? 'result.regroupTitle'
      : isKingdomFinale
        ? 'result.kingdomRestoredTitle'
        : isGuardianBattle
          ? 'result.guardianPurifiedTitle'
          : 'result.victoryTitle';

    const titleTxt = this.add
      .text(0, -ph / 2 + (isPortrait ? 236 : 192), i18n.t(titleKey), {
        fontFamily: THEME.fonts.display,
        fontSize: isPortrait ? '36px' : '32px',
        fontStyle: '700',
        color: won ? THEME.colors.textGold : THEME.colors.textLight,
        stroke: THEME.colors.inkHex,
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    const subLabel = !won
      ? i18n.t('result.regroupSubtitle')
      : isGuardianBattle
        ? i18n.t('result.relicClaimedLabel', { name: i18n.t(this.region.relicNameKey) })
        : `${i18n.t(this.region.nameKey)} — ${i18n.t(this.stage.nameKey)}`;

    const subTxt = this.add
      .text(0, -ph / 2 + (isPortrait ? 280 : 228), subLabel, {
        fontFamily: THEME.fonts.ui,
        fontSize: '16px',
        fontStyle: '800',
        color: isGuardianBattle && won ? THEME.colors.successGlowHex : THEME.colors.textMuted,
        align: 'center',
        wordWrap: { width: pw - 90 },
      })
      .setOrigin(0.5);
    panel.add([titleTxt, subTxt]);

    if (won && this.result.rewardSummary) {
      const rw = this.result.rewardSummary;
      const starBar = new StarRatingBar(this, 0, -ph / 2 + (isPortrait ? 352 : 288), {
        starSize: isPortrait ? 64 : 54,
        gap: isPortrait ? 26 : 22,
      });
      panel.add(starBar);
      starBar.reveal(rw.stars);

      const accPct = Math.round(rw.accuracy * 100);
      const avgSec = (rw.avgResponseMs / 1000).toFixed(1);
      const statsY = -ph / 2 + (isPortrait ? 430 : 356);

      const statsLine = this.add
        .text(
          0,
          statsY,
          `${i18n.t('result.accuracyLabel')}: ${accPct}%   •   ${i18n.t('result.avgSpeedLabel')}: ${avgSec}s   •   +${rw.totalCoinsEarned} ${i18n.t('result.coinsEarnedLabel')}`,
          {
            fontFamily: THEME.fonts.ui,
            fontSize: isPortrait ? '18px' : '17px',
            fontStyle: '800',
            color: THEME.colors.textLight,
            align: 'center',
            wordWrap: { width: pw - 76 },
          }
        )
        .setOrigin(0.5);
      panel.add(statsLine);

      let bannerOffset = 38;
      if (rw.unlockedPractice) {
        panel.add(
          this.add
            .text(0, statsY + bannerOffset, i18n.t('result.practiceUnlockedBanner'), {
              fontFamily: THEME.fonts.ui,
              fontSize: '16px',
              fontStyle: '800',
              color: THEME.colors.successGlowHex,
              stroke: THEME.colors.inkHex,
              strokeThickness: 4,
            })
            .setOrigin(0.5)
        );
        bannerOffset += 30;
      }
      if (rw.unlockedTimeAttack) {
        panel.add(
          this.add
            .text(0, statsY + bannerOffset, i18n.t('result.timeAttackUnlockedBanner'), {
              fontFamily: THEME.fonts.ui,
              fontSize: '16px',
              fontStyle: '800',
              color: THEME.colors.textGold,
              stroke: THEME.colors.inkHex,
              strokeThickness: 4,
            })
            .setOrigin(0.5)
        );
      }
    }

    const missed = this.result.missedFacts || [];
    const missedY = won ? (isPortrait ? 80 : 124) : isPortrait ? -10 : 52;
    const missedStr =
      missed.length === 0
        ? i18n.t('result.allPerfect')
        : `${i18n.t('result.missedHeader')}  ${missed.map((f) => `${f.a}×${f.b}=${f.correct}`).join('   •   ')}`;

    const missedText = this.add
      .text(0, missedY, missedStr, {
        fontFamily: THEME.fonts.ui,
        fontSize: isPortrait ? '17px' : '16px',
        fontStyle: '800',
        color: missed.length === 0 ? THEME.colors.successGlowHex : THEME.colors.textGold,
        align: 'center',
        wordWrap: { width: pw - 92 },
      })
      .setOrigin(0.5);
    panel.add(missedText);

    const btnY = ph / 2 - (isPortrait ? 92 : 66);
    const nextStage = this.region.stages[this.stageIdx + 1];
    const nextRegion = REGIONS.find((r) => r.index === this.region.index + 1) || null;

    if (won && (nextStage || nextRegion)) {
      const nextBtn = new FantasyButton(this, isPortrait ? 0 : 168, isPortrait ? btnY - 76 : btnY, {
        width: isPortrait ? 420 : 250,
        height: 58,
        variant: 'primary',
        label: i18n.t('common.continue'),
        fontSize: 19,
        onClick: () => {
          if (nextStage) {
            const targetScene = nextStage.type === 'guardian' ? 'GuardianBattleScene' : 'AdventureGameplayScene';
            this.scene.start(targetScene, { regionId: this.region.id, stageId: nextStage.id });
          } else if (nextRegion) {
            this.scene.start('AdventureGameplayScene', {
              regionId: nextRegion.id,
              stageId: nextRegion.stages[0].id,
            });
          }
        },
      });
      const mapBtn = new FantasyButton(this, isPortrait ? 0 : -168, btnY, {
        width: isPortrait ? 420 : 220,
        height: 54,
        variant: 'secondary',
        label: i18n.t('common.worldMap'),
        fontSize: 18,
        onClick: () => this.scene.start('WorldMapScene', { selectedRegionId: nextRegion && !nextStage ? nextRegion.id : this.region.id }),
      });
      panel.add([mapBtn, nextBtn]);
    } else {
      const retryBtn = new FantasyButton(this, isPortrait ? 0 : 156, isPortrait ? btnY - 76 : btnY, {
        width: isPortrait ? 420 : 240,
        height: 58,
        variant: 'primary',
        label: i18n.t(won ? 'result.replay' : 'common.retry'),
        fontSize: 19,
        onClick: () => {
          const targetScene = isGuardianBattle ? 'GuardianBattleScene' : 'AdventureGameplayScene';
          this.scene.start(targetScene, { regionId: this.region.id, stageId: this.stage.id });
        },
      });
      const mapBtn = new FantasyButton(this, isPortrait ? 0 : -156, btnY, {
        width: isPortrait ? 420 : 220,
        height: 54,
        variant: 'secondary',
        label: i18n.t('common.worldMap'),
        fontSize: 18,
        onClick: () => this.scene.start('WorldMapScene', { selectedRegionId: this.region.id }),
      });
      panel.add([mapBtn, retryBtn]);
    }
  }
}
