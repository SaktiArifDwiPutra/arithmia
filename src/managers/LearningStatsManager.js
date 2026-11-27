import { saveManager } from './SaveManager.js';

/**
 * Tracks per-fact mastery across 1..10 x 1..10 multiplication facts (docs/GDD.md Section 11).
 */
class LearningStatsService {
  recordAttempt(a, b, isCorrect, responseTimeMs, { isPractice = false } = {}) {
    const data = saveManager.getData();
    const stats = data.learningStats;
    const key = `${a}x${b}`;

    if (!stats.facts[key]) {
      stats.facts[key] = {
        attempts: 0,
        correct: 0,
        totalTimeMs: 0,
        lastMissedAt: null,
        streak: 0,
      };
    }

    const fact = stats.facts[key];
    fact.attempts += 1;
    fact.totalTimeMs += Math.max(0, Math.round(responseTimeMs));
    stats.totalAnswered += 1;
    if (isPractice) {
      stats.practiceAnswered = (stats.practiceAnswered ?? 0) + 1;
    }

    if (isCorrect) {
      fact.correct += 1;
      fact.streak += 1;
      stats.totalCorrect += 1;
    } else {
      fact.streak = 0;
      fact.lastMissedAt = Date.now();
    }

    saveManager.save();
    return fact;
  }

  getFactMasteryTier(a, b) {
    const fact = saveManager.getData().learningStats.facts[`${a}x${b}`];
    if (!fact || fact.attempts === 0) return 'unseen';

    const acc = fact.correct / fact.attempts;
    const avgMs = fact.totalTimeMs / fact.attempts;

    if (acc < 0.7 || (fact.lastMissedAt && fact.streak < 2)) {
      return 'needs_practice';
    }
    if (fact.attempts >= 3 && acc >= 0.9 && avgMs <= 5000) {
      return 'mastered';
    }
    return 'learning';
  }

  getWeakFacts(maxTable = 10) {
    const facts = saveManager.getData().learningStats.facts || {};
    const list = [];
    for (const key of Object.keys(facts)) {
      const [aStr, bStr] = key.split('x');
      const a = parseInt(aStr, 10);
      const b = parseInt(bStr, 10);
      if (a >= 1 && a <= maxTable && b >= 1 && b <= 10) {
        if (this.getFactMasteryTier(a, b) === 'needs_practice') {
          list.push({ a, b, rec: facts[key] });
        }
      }
    }
    return list.sort((u, v) => (v.rec.lastMissedAt || 0) - (u.rec.lastMissedAt || 0));
  }

  getMasterySummary() {
    const counts = { unseen: 0, needs_practice: 0, learning: 0, mastered: 0 };
    for (let a = 1; a <= 10; a += 1) {
      for (let b = 1; b <= 10; b += 1) {
        counts[this.getFactMasteryTier(a, b)] += 1;
      }
    }
    const stats = saveManager.getData().learningStats;
    const total = stats.totalAnswered ?? 0;
    const correct = stats.totalCorrect ?? 0;
    return {
      ...counts,
      totalAnswered: total,
      overallAccuracy: total > 0 ? Math.round((correct / total) * 100) : 0,
    };
  }
}

export const learningStatsManager = new LearningStatsService();
