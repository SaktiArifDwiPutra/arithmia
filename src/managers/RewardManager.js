import { saveManager } from './SaveManager.js';
import { isPracticeUnlocked, isTimeAttackUnlocked } from '../config/progression.config.js';
import { audioManager } from './AudioManager.js';
import { achievementManager } from './AchievementManager.js';

/**
 * Evaluates 3-Star ratings, Coin payouts, and Adventure unlocks (docs/GDD.md Section 10).
 */
export function evaluateStars(accuracyRatio, avgResponseMs) {
  if (accuracyRatio >= 0.9 && avgResponseMs <= 6000) {
    return 3;
  }
  if (accuracyRatio >= 0.75) {
    return 2;
  }
  return 1;
}

class RewardService {
  awardStageClear({ region, stage, totalQuestions, firstTryCorrect, streakBonusCoins, avgResponseMs }) {
    const data = saveManager.getData();
    const hadPracticeBefore = isPracticeUnlocked(data);
    const hadTimeAttackBefore = isTimeAttackUnlocked(data);

    const accuracy = totalQuestions > 0 ? firstTryCorrect / totalQuestions : 1;
    const stars = evaluateStars(accuracy, avgResponseMs);

    const prevRecord = data.adventure.stages[stage.id] || {
      cleared: false,
      stars: 0,
      bestAccuracy: 0,
      bestAvgTimeMs: null,
    };

    const newStars = Math.max(0, stars - prevRecord.stars);
    const baseCoins = 15 + region.index * 5;
    const starBonusCoins = newStars * 10;
    const guardianFirstClearCoins = stage.type === 'guardian' && !prevRecord.cleared ? 50 : 0;
    const totalCoinsEarned = baseCoins + starBonusCoins + streakBonusCoins + guardianFirstClearCoins;

    data.adventure.stages[stage.id] = {
      cleared: true,
      stars: Math.max(prevRecord.stars, stars),
      bestAccuracy: Math.max(prevRecord.bestAccuracy ?? 0, accuracy),
      bestAvgTimeMs:
        prevRecord.bestAvgTimeMs == null ? Math.round(avgResponseMs) : Math.min(prevRecord.bestAvgTimeMs, Math.round(avgResponseMs)),
    };

    if (stage.type === 'guardian') {
      if (region.relicId && !data.adventure.relics.includes(region.relicId)) {
        data.adventure.relics.push(region.relicId);
      }
      if (region.index < 10 && data.adventure.highestUnlockedRegion < region.index + 1) {
        data.adventure.highestUnlockedRegion = region.index + 1;
      }
    }

    data.player.coins = (data.player.coins ?? 0) + totalCoinsEarned;
    saveManager.save();
    const newAchievements = achievementManager.evaluateAll({ won: true, stars, accuracy });

    return {
      stars,
      newStars,
      accuracy,
      avgResponseMs,
      baseCoins,
      starBonusCoins,
      streakBonusCoins,
      guardianFirstClearCoins,
      totalCoinsEarned,
      unlockedPractice: !hadPracticeBefore && isPracticeUnlocked(data),
      unlockedTimeAttack: !hadTimeAttackBefore && isTimeAttackUnlocked(data),
      newAchievements,
    };
  }

  awardPracticeComplete() {
    const data = saveManager.getData();
    const coinsEarned = 10;
    data.player.coins = (data.player.coins ?? 0) + coinsEarned;
    saveManager.save();
    const newAchievements = achievementManager.evaluateAll({});
    return { coinsEarned, newAchievements };
  }

  awardTimeAttackFinish({ score, bestStreak, correctCount }) {
    const data = saveManager.getData();
    const prev = data.timeAttack || { bestScore: 0, bestStreak: 0, bestCorrect: 0 };
    const isNewRecord = score > (prev.bestScore ?? 0);

    data.timeAttack = {
      bestScore: Math.max(prev.bestScore ?? 0, score),
      bestStreak: Math.max(prev.bestStreak ?? 0, bestStreak),
      bestCorrect: Math.max(prev.bestCorrect ?? 0, correctCount),
    };

    const coinsEarned = Math.floor(score / 10);
    data.player.coins = (data.player.coins ?? 0) + coinsEarned;
    saveManager.save();
    const newAchievements = achievementManager.evaluateAll({ streak: bestStreak });

    return {
      isNewRecord,
      coinsEarned,
      bestScore: data.timeAttack.bestScore,
      bestStreak: data.timeAttack.bestStreak,
      newAchievements,
    };
  }

  buyAndEquipCosmetic(category, item) {
    const data = saveManager.getData();
    const isSkin = category === 'skins';
    const unlockedList = isSkin ? data.player.unlockedSkins : data.player.unlockedCompanions;

    if (unlockedList.includes(item.id)) {
      if (isSkin) data.player.equippedSkin = item.id;
      else data.player.equippedCompanion = item.id;
      saveManager.save();
      audioManager.playSfx('audio_sfx_click');
      return { ok: true, action: 'equipped' };
    }

    const coins = data.player.coins ?? 0;
    if (coins < item.price) {
      return { ok: false, reason: 'insufficient_coins' };
    }

    data.player.coins = coins - item.price;
    unlockedList.push(item.id);
    if (isSkin) data.player.equippedSkin = item.id;
    else data.player.equippedCompanion = item.id;
    saveManager.save();
    audioManager.playSfx('audio_sfx_unlock');
    return { ok: true, action: 'purchased' };
  }
}

export const rewardManager = new RewardService();

