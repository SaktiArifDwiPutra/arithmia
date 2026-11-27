import { THEME } from '../config/theme.tokens.js';
import { REGIONS } from '../config/regions.config.js';
import { isPracticeUnlocked } from '../config/progression.config.js';
import { SKINS, COMPANIONS } from '../config/cosmetics.config.js';
import { ACHIEVEMENTS } from '../config/achievements.config.js';
import { i18n } from '../localization/index.js';
import { saveManager } from '../managers/SaveManager.js';
import { audioManager } from '../managers/AudioManager.js';
import { rewardManager } from '../managers/RewardManager.js';
import { learningStatsManager } from '../managers/LearningStatsManager.js';
import { getLayoutProfile, fadeSceneIn } from '../ui/LayoutManager.js';
import { FantasyPanel } from '../ui/FantasyPanel.js';
import { FantasyButton } from '../ui/FantasyButton.js';
import { ToastNotification } from '../ui/ToastNotification.js';

export default class CollectionScene extends Phaser.Scene {
  constructor() {
    super('CollectionScene');
    this.activeTab = 'relics'; // 'relics' | 'cosmetics' | 'achievements' | 'mastery'
    this._unsubLocale = null;
  }

  init(data) {
    this.selectedFact = { a: 1, b: 1 };
    if (data?.tab) {
      this.activeTab = data.tab;
    }
  }

  create() {
    saveManager.load();
    audioManager.bindScene(this);
    audioManager.playBgm('audio_bgm_menu', this);
    fadeSceneIn(this);

    this.toast = new ToastNotification(this);
    this.rootLayer = this.add.container(0, 0);
    this._buildScene();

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
    if (!this.scene.isActive('CollectionScene')) return;
    this.cameras.main.setSize(this.scale.width, this.scale.height);
    this.rootLayer.removeAll(true);
    this._buildScene();
  }

  _buildScene() {
    const profile = getLayoutProfile(this);
    const { width, height, isPortrait } = profile;
    const saveData = saveManager.getData();

    const bg = this.add.image(width / 2, height / 2, isPortrait ? 'bg_menu_main_portrait' : 'bg_menu_main').setOrigin(0.5);
    const scrim = this.add.rectangle(width / 2, height / 2, width, height, THEME.colors.modalScrim, 0.72);
    this.rootLayer.add([bg, scrim]);

    // Top Header Strip
    const topY = isPortrait ? 64 : 40;
    const backBtn = new FantasyButton(this, isPortrait ? 86 : 98, topY, {
      width: 136,
      height: 46,
      variant: 'secondary',
      label: i18n.t('common.back'),
      fontSize: 17,
      onClick: () => this.scene.start('MainMenuScene'),
    });

    const title = this.add
      .text(width / 2, topY, i18n.t('collection.title'), {
        fontFamily: THEME.fonts.display,
        fontSize: isPortrait ? '24px' : '28px',
        fontStyle: '700',
        color: THEME.colors.textGold,
        stroke: THEME.colors.inkHex,
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    const coinX = width - (isPortrait ? 105 : 130);
    const coinIcon = this.add.image(coinX, topY, 'icon_coin').setScale(0.25);
    const coinTxt = this.add
      .text(coinX + 24, topY, String(saveData.player.coins ?? 0), {
        fontFamily: THEME.fonts.ui,
        fontSize: '20px',
        fontStyle: '800',
        color: THEME.colors.textGold,
        stroke: THEME.colors.inkHex,
        strokeThickness: 3,
      })
      .setOrigin(0, 0.5);

    this.rootLayer.add([backBtn, title, coinIcon, coinTxt]);

    // Tab Navigation Row
    const tabs = ['relics', 'cosmetics', 'achievements', 'mastery'];
    const tabY = isPortrait ? 124 : 96;
    const tabW = isPortrait ? 156 : 210;
    const tabGap = isPortrait ? 10 : 18;
    const tabStartX = width / 2 - ((tabs.length - 1) * (tabW + tabGap)) / 2;

    tabs.forEach((tKey, idx) => {
      const btn = new FantasyButton(this, tabStartX + idx * (tabW + tabGap), tabY, {
        width: tabW,
        height: 46,
        variant: this.activeTab === tKey ? 'primary' : 'secondary',
        label: i18n.t(`collection.tabs.${tKey}`),
        fontSize: isPortrait ? 14 : 17,
        onClick: () => {
          this.activeTab = tKey;
          this.handleResize();
        },
      });
      this.rootLayer.add(btn);
    });

    // Main Content Panel
    const pw = isPortrait ? 676 : 1160;
    const ph = isPortrait ? 1050 : 566;
    const py = isPortrait ? 710 : 418;
    const panel = new FantasyPanel(this, width / 2, py, { width: pw, height: ph });
    this.rootLayer.add(panel);

    if (this.activeTab === 'relics') this._renderRelicsTab(panel, pw, ph, isPortrait, saveData);
    else if (this.activeTab === 'cosmetics') this._renderCosmeticsTab(panel, pw, ph, isPortrait, saveData);
    else if (this.activeTab === 'achievements') this._renderAchievementsTab(panel, pw, ph, isPortrait, saveData);
    else if (this.activeTab === 'mastery') this._renderMasteryTab(panel, pw, ph, isPortrait, saveData);
  }

  _renderRelicsTab(panel, pw, ph, isPortrait, saveData) {
    const unlockedSet = new Set(saveData.adventure?.relics || []);
    const countTxt = this.add
      .text(0, -ph / 2 + 34, i18n.t('collection.relicCount', { count: unlockedSet.size }), {
        fontFamily: THEME.fonts.ui,
        fontSize: '18px',
        fontStyle: '800',
        color: THEME.colors.textGold,
      })
      .setOrigin(0.5);
    panel.add(countTxt);

    const cols = isPortrait ? 2 : 5;
    const cellW = isPortrait ? 300 : 210;
    const cellH = isPortrait ? 182 : 226;
    const gapX = isPortrait ? 18 : 16;
    const gapY = isPortrait ? 14 : 20;
    const startX = -((cols - 1) * (cellW + gapX)) / 2;
    const startY = -ph / 2 + (isPortrait ? 160 : 185);

    REGIONS.forEach((region, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx = startX + col * (cellW + gapX);
      const cy = startY + row * (cellH + gapY);
      const hasRelic = unlockedSet.has(region.relicId);

      const box = this.add.graphics();
      box.fillStyle(THEME.colors.surfaceSlateLight, hasRelic ? 0.95 : 0.45);
      box.fillRoundedRect(cx - cellW / 2, cy - cellH / 2, cellW, cellH, 14);
      box.lineStyle(2, hasRelic ? THEME.colors.gold : 0x4b4763, 1);
      box.strokeRoundedRect(cx - cellW / 2, cy - cellH / 2, cellW, cellH, 14);
      panel.add(box);

      const icon =
        region.index === 1
          ? this.add.image(cx, cy - 26, 'relic_01_unity').setScale(0.75)
          : this.add.image(cx, cy - 26, 'relic_set_02_10', region.relicSheetFrame).setScale(0.75);
      if (!hasRelic) {
        icon.setTint(0x2a273d).setAlpha(0.55);
      }

      const name = this.add
        .text(cx, cy + 44, i18n.t(region.relicNameKey), {
          fontFamily: THEME.fonts.ui,
          fontSize: '15px',
          fontStyle: '800',
          color: hasRelic ? THEME.colors.textLight : THEME.colors.textMuted,
          align: 'center',
          wordWrap: { width: cellW - 20 },
        })
        .setOrigin(0.5);

      const regLabel = this.add
        .text(cx, cy + 72, `${region.index}. ${i18n.t(region.nameKey)}`, {
          fontFamily: THEME.fonts.ui,
          fontSize: '12px',
          fontStyle: '700',
          color: THEME.colors.textGold,
        })
        .setOrigin(0.5)
        .setAlpha(hasRelic ? 1 : 0.65);

      panel.add([icon, name, regLabel]);
    });
  }

  _renderCosmeticsTab(panel, pw, ph, isPortrait, saveData) {
    const skins = SKINS;
    const comps = COMPANIONS;

    if (isPortrait) {
      this._renderCosmeticSection(panel, 'skins', skins, -ph / 2 + 36, -ph / 2 + 165, 2, 304, 190, saveData);
      this._renderCosmeticSection(panel, 'companions', comps, 28, 152, 2, 304, 190, saveData);
    } else {
      this._renderCosmeticSection(panel, 'skins', skins, -ph / 2 + 34, -ph / 2 + 150, 4, 260, 196, saveData);
      this._renderCosmeticSection(panel, 'companions', comps, 14, 134, 4, 260, 196, saveData);
    }
  }

  _renderCosmeticSection(panel, category, items, headerY, startY, cols, cardW, cardH, saveData) {
    const isSkin = category === 'skins';
    const header = this.add
      .text(0, headerY, i18n.t(isSkin ? 'cosmetics.skinsHeader' : 'cosmetics.companionsHeader'), {
        fontFamily: THEME.fonts.display,
        fontSize: '20px',
        fontStyle: '700',
        color: THEME.colors.textGold,
      })
      .setOrigin(0.5);
    panel.add(header);

    const gapX = 16;
    const gapY = 14;
    const startX = -((cols - 1) * (cardW + gapX)) / 2;
    const unlockedList = isSkin ? saveData.player.unlockedSkins : saveData.player.unlockedCompanions;
    const equippedId = isSkin ? saveData.player.equippedSkin : saveData.player.equippedCompanion;

    items.forEach((item, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx = startX + col * (cardW + gapX);
      const cy = startY + row * (cardH + gapY);

      const owned = unlockedList.includes(item.id);
      const equipped = equippedId === item.id;

      const box = this.add.graphics();
      box.fillStyle(THEME.colors.surfaceSlateLight, 0.92);
      box.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 14);
      box.lineStyle(2.5, equipped ? THEME.colors.success : owned ? THEME.colors.gold : 0x565173, 1);
      box.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 14);
      panel.add(box);

      const preview = this.add.sprite(cx - cardW / 2 + 54, cy - 12, item.textureKey).setScale(isSkin ? 0.42 : 0.72);
      if (this.anims.exists(`${item.textureKey}_idle`)) preview.play(`${item.textureKey}_idle`);

      const name = this.add
        .text(cx + 28, cy - 44, i18n.t(item.nameKey), {
          fontFamily: THEME.fonts.ui,
          fontSize: '15px',
          fontStyle: '800',
          color: THEME.colors.textLight,
          wordWrap: { width: cardW - 112 },
        })
        .setOrigin(0.5);

      const desc = this.add
        .text(cx + 28, cy - 6, i18n.t(item.descKey), {
          fontFamily: THEME.fonts.ui,
          fontSize: '12px',
          fontStyle: '600',
          color: THEME.colors.textMuted,
          align: 'center',
          wordWrap: { width: cardW - 110 },
        })
        .setOrigin(0.5);

      const btnLabel = equipped
        ? i18n.t('collection.equipped')
        : owned
          ? i18n.t('collection.equip')
          : i18n.t('collection.buyPrice', { price: item.price });

      const btn = new FantasyButton(this, cx + 22, cy + cardH / 2 - 30, {
        width: cardW - 76,
        height: 40,
        variant: equipped ? 'secondary' : 'primary',
        label: btnLabel,
        fontSize: 15,
        onClick: () => {
          if (equipped) return;
          const res = rewardManager.buyAndEquipCosmetic(category, item);
          if (!res.ok) {
            const need = item.price - (saveManager.getData().player.coins ?? 0);
            this.toast.show(i18n.t('collection.notEnoughCoins', { need }), { accentColor: THEME.colors.warning });
            return;
          }
          if (res.action === 'purchased') {
            this.toast.show(i18n.t('collection.purchasedToast', { name: i18n.t(item.nameKey) }), { accentColor: THEME.colors.success });
          }
          this.handleResize();
        },
      });

      panel.add([preview, name, desc, btn]);
    });
  }

  _renderAchievementsTab(panel, _pw, ph, isPortrait, saveData) {
    const unlockedSet = new Set(saveData.achievements || []);
    const cols = isPortrait ? 2 : 4;
    const cellW = isPortrait ? 310 : 268;
    const cellH = isPortrait ? 148 : 158;
    const gapX = isPortrait ? 14 : 16;
    const gapY = isPortrait ? 14 : 16;
    const startX = -((cols - 1) * (cellW + gapX)) / 2;
    const startY = -ph / 2 + (isPortrait ? 112 : 112);

    ACHIEVEMENTS.forEach((ach, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx = startX + col * (cellW + gapX);
      const cy = startY + row * (cellH + gapY);
      const unlocked = unlockedSet.has(ach.id);

      const box = this.add.graphics();
      box.fillStyle(THEME.colors.surfaceSlateLight, unlocked ? 0.96 : 0.55);
      box.fillRoundedRect(cx - cellW / 2, cy - cellH / 2, cellW, cellH, 14);
      box.lineStyle(2, unlocked ? THEME.colors.gold : 0x4b4763, 1);
      box.strokeRoundedRect(cx - cellW / 2, cy - cellH / 2, cellW, cellH, 14);
      panel.add(box);

      const icon = unlocked
        ? this.add.image(cx - cellW / 2 + 44, cy - 6, 'ach_icons_sheet', ach.frame).setScale(0.72)
        : this.add.image(cx - cellW / 2 + 44, cy - 6, 'ach_badge_locked').setScale(0.36);

      const title = this.add
        .text(cx + 26, cy - 34, i18n.t(ach.titleKey), {
          fontFamily: THEME.fonts.ui,
          fontSize: '15px',
          fontStyle: '800',
          color: unlocked ? THEME.colors.textGold : THEME.colors.textMuted,
          align: 'center',
          wordWrap: { width: cellW - 96 },
        })
        .setOrigin(0.5);

      const desc = this.add
        .text(cx + 26, cy + 6, i18n.t(ach.descKey), {
          fontFamily: THEME.fonts.ui,
          fontSize: '12px',
          fontStyle: '600',
          color: THEME.colors.textLight,
          align: 'center',
          wordWrap: { width: cellW - 96 },
        })
        .setOrigin(0.5);

      const reward = this.add
        .text(cx + 26, cy + 44, i18n.t('achievements.rewardLabel', { coins: ach.coins }), {
          fontFamily: THEME.fonts.ui,
          fontSize: '13px',
          fontStyle: '800',
          color: unlocked ? THEME.colors.successGlowHex : THEME.colors.textGold,
        })
        .setOrigin(0.5);

      panel.add([icon, title, desc, reward]);
    });
  }

  _renderMasteryTab(panel, pw, ph, isPortrait, saveData) {
    const summary = learningStatsManager.getMasterySummary();
    const weakFacts = learningStatsManager.getWeakFacts(10);
    const tierColors = {
      unseen: 0x322e52,
      needs_practice: THEME.colors.mistake,
      learning: THEME.colors.gold,
      mastered: THEME.colors.success,
    };

    const summaryLine = this.add
      .text(
        isPortrait ? 0 : 275,
        -ph / 2 + (isPortrait ? 34 : 52),
        i18n.t('collection.mastery.summaryHeader', {
          mastered: summary.mastered,
          acc: summary.overallAccuracy,
        }),
        {
          fontFamily: THEME.fonts.ui,
          fontSize: '18px',
          fontStyle: '800',
          color: THEME.colors.textGold,
        }
      )
      .setOrigin(0.5);
    panel.add(summaryLine);

    // 10x10 Tap-Friendly Heatmap Grid (44x44+ touch targets)
    const cellSz = isPortrait ? 48 : 44;
    const gap = 4;
    const pitch = cellSz + gap;
    const gridCenterX = isPortrait ? 12 : -250;
    const gridCenterY = isPortrait ? -ph / 2 + 340 : 14;
    const originX = gridCenterX - (9 * pitch) / 2;
    const originY = gridCenterY - (9 * pitch) / 2;

    const selRing = this.add.graphics();

    // Row & column headers 1..10
    for (let i = 1; i <= 10; i += 1) {
      panel.add(
        this.add
          .text(originX + (i - 1) * pitch, originY - cellSz * 0.72, String(i), {
            fontFamily: THEME.fonts.ui,
            fontSize: '13px',
            fontStyle: '800',
            color: THEME.colors.textMuted,
          })
          .setOrigin(0.5)
      );
      panel.add(
        this.add
          .text(originX - cellSz * 0.72, originY + (i - 1) * pitch, `${i}×`, {
            fontFamily: THEME.fonts.ui,
            fontSize: '13px',
            fontStyle: '800',
            color: THEME.colors.textMuted,
          })
          .setOrigin(0.5)
      );
    }

    // Detail Card container (below grid on Portrait, right column on Landscape)
    const detX = isPortrait ? 0 : 275;
    const detY = isPortrait ? ph / 2 - 220 : 0;
    const detW = isPortrait ? 580 : 470;
    const detH = isPortrait ? 196 : 240;

    const detBox = this.add.graphics();
    detBox.fillStyle(THEME.colors.surfaceSlateLight, 0.94);
    detBox.fillRoundedRect(detX - detW / 2, detY - detH / 2, detW, detH, 16);
    detBox.lineStyle(2.5, THEME.colors.gold, 1);
    detBox.strokeRoundedRect(detX - detW / 2, detY - detH / 2, detW, detH, 16);
    panel.add(detBox);

    const detFact = this.add
      .text(detX, detY - detH / 2 + 38, '', {
        fontFamily: THEME.fonts.display,
        fontSize: '30px',
        fontStyle: '700',
        color: THEME.colors.textLight,
        stroke: THEME.colors.inkHex,
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    const detTier = this.add
      .text(detX, detY - detH / 2 + 80, '', {
        fontFamily: THEME.fonts.ui,
        fontSize: '16px',
        fontStyle: '800',
        color: THEME.colors.textGold,
      })
      .setOrigin(0.5);

    const detStats = this.add
      .text(detX, detY - detH / 2 + 126, '', {
        fontFamily: THEME.fonts.ui,
        fontSize: '15px',
        fontStyle: '700',
        color: THEME.colors.textMuted,
        align: 'center',
        wordWrap: { width: detW - 44 },
      })
      .setOrigin(0.5);
    panel.add([detFact, detTier, detStats]);

    const selectCell = (a, b, cx, cy) => {
      this.selectedFact = { a, b };
      selRing.clear();
      selRing.lineStyle(3, 0xfffdf7, 1);
      selRing.strokeRoundedRect(cx - cellSz / 2 - 1, cy - cellSz / 2 - 1, cellSz + 2, cellSz + 2, 7);

      const tier = learningStatsManager.getFactMasteryTier(a, b);
      const rec = saveData.learningStats?.facts?.[`${a}x${b}`];
      detFact.setText(i18n.t('collection.mastery.factDetail', { a, b, ans: a * b }));
      detTier.setText(i18n.t(`collection.mastery.tiers.${tier}`));
      if (!rec || rec.attempts === 0) {
        detStats.setText(i18n.t('collection.mastery.unseenDetail'));
      } else {
        const acc = Math.round((rec.correct / rec.attempts) * 100);
        const avg = (rec.totalTimeMs / rec.attempts / 1000).toFixed(1);
        detStats.setText(i18n.t('collection.mastery.attemptsLine', { attempts: rec.attempts, acc, avg }));
      }
    };

    for (let a = 1; a <= 10; a += 1) {
      for (let b = 1; b <= 10; b += 1) {
        const cx = originX + (b - 1) * pitch;
        const cy = originY + (a - 1) * pitch;
        const tier = learningStatsManager.getFactMasteryTier(a, b);
        const cellRect = this.add
          .rectangle(cx, cy, cellSz, cellSz, tierColors[tier], 1)
          .setStrokeStyle(1.5, THEME.colors.ink)
          .setInteractive({ useHandCursor: true });

        const prodTxt = this.add
          .text(cx, cy, String(a * b), {
            fontFamily: THEME.fonts.ui,
            fontSize: '13px',
            fontStyle: '800',
            color: tier === 'unseen' ? THEME.colors.textMuted : THEME.colors.inkHex,
          })
          .setOrigin(0.5);

        cellRect.on('pointerup', () => {
          audioManager.playSfx('audio_sfx_click');
          selectCell(a, b, cx, cy);
        });

        panel.add([cellRect, prodTxt]);
        if (this.selectedFact.a === a && this.selectedFact.b === b) {
          selectCell(a, b, cx, cy);
        }
      }
    }
    panel.add(selRing);

    // Legend Row
    const tiersOrder = ['unseen', 'needs_practice', 'learning', 'mastered'];
    const legY = isPortrait ? ph / 2 - 344 : -detH / 2 - 34;
    const legBaseX = isPortrait ? 0 : 275;
    tiersOrder.forEach((tk, idx) => {
      const lx = legBaseX - (isPortrait ? 204 : 165) + idx * (isPortrait ? 136 : 112);
      const sw = this.add.rectangle(lx - 32, legY, 14, 14, tierColors[tk]).setStrokeStyle(1, THEME.colors.ink);
      const lb = this.add
        .text(lx - 20, legY, i18n.t(`collection.mastery.tiers.${tk}`), {
          fontFamily: THEME.fonts.ui,
          fontSize: '12px',
          fontStyle: '700',
          color: THEME.colors.textLight,
        })
        .setOrigin(0, 0.5);
      panel.add([sw, lb]);
    });

    // 1-Click Mistake Review Launcher
    const practiceOk = isPracticeUnlocked(saveData);
    const drillBtn = new FantasyButton(this, isPortrait ? 0 : 275, isPortrait ? ph / 2 - 64 : detY + detH / 2 + 54, {
      width: isPortrait ? 440 : 340,
      height: 54,
      variant: weakFacts.length > 0 && practiceOk ? 'primary' : 'secondary',
      label:
        weakFacts.length > 0
          ? i18n.t('collection.mastery.drillMistakesBtn', { count: weakFacts.length })
          : i18n.t('practice.noMistakesBadge'),
      fontSize: 17,
      locked: !practiceOk || weakFacts.length === 0,
      onClick: () => this.scene.start('PracticeScene', { startMistakeReview: true }),
      onLockedClick: () => {
        if (!practiceOk) {
          this.toast.show(i18n.t('collection.mastery.practiceRequiredToast'), { accentColor: THEME.colors.warning });
        } else {
          this.toast.show(i18n.t('practice.noMistakesBadge'), { accentColor: THEME.colors.success });
        }
      },
    });
    panel.add(drillBtn);
  }
}

