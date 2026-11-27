import en from './translations/en.js';
import id from './translations/id.js';

const DICTIONARIES = { en, id };

class LocaleManager {
  constructor() {
    this._locale = 'en';
    this._listeners = new Set();
  }

  getLocale() {
    return this._locale;
  }

  setLocale(locale, { notify = true } = {}) {
    const normalized = DICTIONARIES[locale] ? locale : 'en';
    const changed = this._locale !== normalized;
    this._locale = normalized;
    if (typeof document !== 'undefined') {
      document.documentElement.lang = normalized;
    }
    if (changed && notify) {
      for (const cb of this._listeners) {
        cb(normalized);
      }
    }
    return this._locale;
  }

  subscribe(callback) {
    this._listeners.add(callback);
    return () => this._listeners.delete(callback);
  }

  t(key, params = {}) {
    const dict = DICTIONARIES[this._locale] || DICTIONARIES.en;
    const raw = this._lookup(dict, key) ?? this._lookup(DICTIONARIES.en, key) ?? key;
    if (typeof raw !== 'string') return String(raw);
    return raw.replace(/\{(\w+)\}/g, (_, k) => (k in params ? String(params[k]) : `{${k}}`));
  }

  _lookup(obj, key) {
    return key.split('.').reduce((acc, part) => (acc && part in acc ? acc[part] : undefined), obj);
  }
}

export const i18n = new LocaleManager();
export { DICTIONARIES };

