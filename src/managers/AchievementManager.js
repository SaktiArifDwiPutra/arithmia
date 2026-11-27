import { ACHIEVEMENTS } from '../config/achievements.config.js';
import { saveManager } from './SaveManager.js';
import { audioManager } from './AudioManager.js';
import { i18n } from '../localization/index.js';
import { THEME } from '../config/theme.tokens.js';

/**
 * Evaluates all 12 Numeria achievement criteria, prevents duplicate claims, and triggers toasts.
 */
class AchievementService {
  evaluateAll(context = {}, toast = null) {
    const data = saveManager.getData();
    const unlockedSet = new Set(data.achievements || []);
    const stages = data.adventure?.stages || {};
    const facts = data.learningStats?.facts || {};

    const totalStars = Object.values(stages).reduce((sum, s) => sum + (s?.stars || 0), 0);
    const guardianCount = Object.entries(stages).filter(([id, s]) => id.endsWith('_guardian') && s?.cleared).length;
    const masteredMistakes = Object.values(facts).filter((f) => f.lastMissedAt && f.streak >= 2 && f.correct / Math.max(1, f.attempts) >= 0.7).length;

    const checks = {
      ach_first_step: Boolean(stages.region_01_exploration?.cleared),
      ach_first_guardian: guardianCount >= 1,
      ach_streak_5: (context.streak ?? 0) >= 5 || (data.timeAttack?.bestStreak ?? 0) >= 5,
      ach_streak_15: (context.streak ?? 0) >= 15 || (data.timeAttack?.bestStreak ?? 0) >= 15,
      ach_perfect_stage: Boolean(context.won && context.stars === 3 && context.accuracy === 1),
      ach_halfway: (data.adventure?.highestUnlockedRegion ?? 1) >= 5,
      ach_savior: Boolean(stages.region_10_guardian?.cleared),
      ach_star_collector_45: totalStars >= 45,
      ach_star_collector_90: totalStars >= 90,
      ach_time_attack_1500: (data.timeAttack?.bestScore ?? 0) >= 1500,
      ach_practice_50: (data.learningStats?.practiceAnswered ?? 0) >= 50,
      ach_mistake_crusher: masteredMistakes >= 5,
    };

    const newlyUnlocked = [];
    for (const ach of ACHIEVEMENTS) {
      if (!unlockedSet.has(ach.id) && checks[ach.id]) {
        unlockedSet.add(ach.id);
        data.achievements.push(ach.id);
        data.player.coins = (data.player.coins ?? 0) + ach.coins;
        newlyUnlocked.push(ach);
      }
    }

    if (newlyUnlocked.length > 0) {
      saveManager.save();
      audioManager.playSfx('audio_sfx_unlock');
      if (toast) {
        const first = newlyUnlocked[0];
        toast.show(
          i18n.t('achievements.unlockedToast', {
            title: i18n.t(first.titleKey),
            coins: first.coins,
          }),
          { accentColor: THEME.colors.gold, duration: 3200 }
        );
      }
    }

    return newlyUnlocked;
  }
}

export const achievementManager = new AchievementService();

