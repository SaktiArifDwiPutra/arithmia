/**
 * Centralized Mode & Feature Progression Rules (docs/GDD.md Section 9).
 */
export const PROGRESSION_RULES = {
  adventure: {
    id: 'adventure',
    alwaysUnlocked: true,
  },
  practice: {
    id: 'practice',
    requiredStageId: 'region_01_exploration',
    lockDescriptionKey: 'modes.practice.lockedHint',
  },
  mistakeReview: {
    id: 'mistakeReview',
    requiresPracticeUnlocked: true,
    minMissedFacts: 1,
  },
  timeAttack: {
    id: 'timeAttack',
    requiredStageId: 'region_02_guardian',
    lockDescriptionKey: 'modes.timeAttack.lockedHint',
  },
  collection: {
    id: 'collection',
    alwaysUnlocked: true,
  },
};

export function isStageCleared(saveData, stageId) {
  const rec = saveData?.adventure?.stages?.[stageId];
  return Boolean(rec && rec.cleared);
}

export function isPracticeUnlocked(saveData) {
  return isStageCleared(saveData, PROGRESSION_RULES.practice.requiredStageId);
}

export function isTimeAttackUnlocked(saveData) {
  return isStageCleared(saveData, PROGRESSION_RULES.timeAttack.requiredStageId);
}

export function isRegionUnlocked(saveData, regionIndex) {
  if (regionIndex <= 1) return true;
  const highest = saveData?.adventure?.highestUnlockedRegion ?? 1;
  return regionIndex <= highest;
}

export function isStageUnlockedInRegion(saveData, region, stageIdx) {
  if (!isRegionUnlocked(saveData, region.index)) return false;
  if (stageIdx === 0) return true;
  const prevStage = region.stages[stageIdx - 1];
  return isStageCleared(saveData, prevStage.id);
}

