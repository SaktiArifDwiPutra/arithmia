import { i18n } from '../localization/index.js';

const SAVE_KEY = 'numeria_save_v1';
const LEGACY_KEY = 'math_progress';

function createDefaultSave() {
  return {
    schemaVersion: 1,
    player: {
      coins: 0,
      equippedSkin: 'skin_apprentice',
      unlockedSkins: ['skin_apprentice'],
      equippedCompanion: 'comp_piko',
      unlockedCompanions: ['comp_piko'],
    },
    adventure: {
      highestUnlockedRegion: 1,
      stages: {},
      relics: [],
    },
    timeAttack: {
      bestScore: 0,
      bestStreak: 0,
      bestCorrect: 0,
    },
    achievements: [],
    learningStats: {
      totalAnswered: 0,
      totalCorrect: 0,
      practiceAnswered: 0,
      facts: {},
    },
    settings: {
      bgmVolume: 0.6,
      sfxVolume: 0.8,
      bgmMuted: false,
      sfxMuted: false,
      locale: 'en',
    },
  };
}

class SaveManagerService {
  constructor() {
    this._cache = null;
  }

  load() {
    if (this._cache) return this._cache;

    const defaults = createDefaultSave();
    let parsed = null;

    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        parsed = JSON.parse(raw);
      }
    } catch {
      parsed = null;
    }

    if (parsed && typeof parsed === 'object') {
      this._cache = this._mergeWithDefaults(defaults, parsed);
    } else {
      this._cache = defaults;
      this._migrateLegacyProgress(this._cache);
      this.save();
    }

    i18n.setLocale(this._cache.settings.locale, { notify: false });
    return this._cache;
  }

  getData() {
    return this._cache || this.load();
  }

  save() {
    const data = this.getData();
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors gracefully
    }
    return data;
  }

  getSettings() {
    return this.getData().settings;
  }

  updateSettings(partial) {
    const data = this.getData();
    Object.assign(data.settings, partial);
    if (partial.locale) {
      i18n.setLocale(partial.locale);
    }
    this.save();
    return data.settings;
  }

  resetProgress() {
    const prevSettings = { ...this.getSettings() };
    this._cache = createDefaultSave();
    this._cache.settings = prevSettings;
    this.save();
    return this._cache;
  }

  _migrateLegacyProgress(data) {
    try {
      const legacyRaw = localStorage.getItem(LEGACY_KEY);
      if (!legacyRaw) return;
      const legacyLevel = parseInt(legacyRaw, 10);
      if (Number.isInteger(legacyLevel) && legacyLevel >= 2) {
        data.adventure.highestUnlockedRegion = Math.min(10, Math.max(1, legacyLevel));
      }
    } catch {
      // Ignore malformed legacy state
    }
  }

  _mergeWithDefaults(defaults, parsed) {
    return {
      schemaVersion: 1,
      player: { ...defaults.player, ...(parsed.player || {}) },
      adventure: {
        ...defaults.adventure,
        ...(parsed.adventure || {}),
        stages: { ...(parsed.adventure?.stages || {}) },
        relics: Array.isArray(parsed.adventure?.relics) ? [...parsed.adventure.relics] : [],
      },
      timeAttack: { ...defaults.timeAttack, ...(parsed.timeAttack || {}) },
      achievements: Array.isArray(parsed.achievements) ? [...parsed.achievements] : [],
      learningStats: {
        ...defaults.learningStats,
        ...(parsed.learningStats || {}),
        facts: { ...(parsed.learningStats?.facts || {}) },
      },
      settings: { ...defaults.settings, ...(parsed.settings || {}) },
    };
  }
}

export const saveManager = new SaveManagerService();

