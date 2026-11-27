import { saveManager } from './SaveManager.js';

/**
 * Single active BGM & SFX controller synced with SaveManager audio settings.
 */
class AudioManagerService {
  constructor() {
    this._sound = null;
    this._currentBgm = null;
    this._currentBgmKey = null;
    this._unlockBound = false;
  }

  bindScene(scene) {
    this._sound = scene.sound;
    if (!this._unlockBound && scene.sound && scene.sound.locked) {
      this._unlockBound = true;
      scene.sound.once('unlocked', () => {
        if (this._currentBgmKey && (!this._currentBgm || !this._currentBgm.isPlaying)) {
          const key = this._currentBgmKey;
          this._currentBgmKey = null;
          this.playBgm(key, scene);
        }
      });
    }
  }

  playBgm(key, scene = null) {
    const sound = scene?.sound || this._sound;
    if (!sound || !sound.game?.cache?.audio?.exists(key)) return;
    this._sound = sound;

    if (this._currentBgmKey === key && this._currentBgm && this._currentBgm.isPlaying) {
      this._applyBgmVolume();
      return;
    }

    this.stopBgm();
    this._currentBgmKey = key;

    const settings = saveManager.getSettings();
    const vol = settings.bgmMuted ? 0 : settings.bgmVolume;

    this._currentBgm = sound.add(key, { loop: true, volume: vol });
    if (!sound.locked) {
      this._currentBgm.play();
    }
  }

  stopBgm() {
    if (this._currentBgm) {
      try {
        this._currentBgm.stop();
        this._currentBgm.destroy();
      } catch {
        // Ignore cleanup errors during context changes
      }
      this._currentBgm = null;
    }
    this._currentBgmKey = null;
  }

  playSfx(key, extra = {}) {
    const sound = this._sound;
    if (!sound || !sound.game?.cache?.audio?.exists(key)) return;
    const settings = saveManager.getSettings();
    if (settings.sfxMuted || settings.sfxVolume <= 0) return;

    sound.play(key, {
      volume: Math.min(1, settings.sfxVolume * (extra.gain ?? 1)),
      rate: extra.rate ?? 1,
    });
  }

  setBgmVolume(value) {
    const clamped = Math.max(0, Math.min(1, value));
    saveManager.updateSettings({ bgmVolume: clamped, bgmMuted: clamped === 0 ? true : false });
    this._applyBgmVolume();
  }

  setSfxVolume(value) {
    const clamped = Math.max(0, Math.min(1, value));
    saveManager.updateSettings({ sfxVolume: clamped, sfxMuted: clamped === 0 ? true : false });
  }

  toggleBgmMute() {
    const s = saveManager.getSettings();
    const nextMuted = !s.bgmMuted;
    const nextVol = !nextMuted && s.bgmVolume === 0 ? 0.6 : s.bgmVolume;
    saveManager.updateSettings({ bgmMuted: nextMuted, bgmVolume: nextVol });
    this._applyBgmVolume();
    return nextMuted;
  }

  toggleSfxMute() {
    const s = saveManager.getSettings();
    const nextMuted = !s.sfxMuted;
    const nextVol = !nextMuted && s.sfxVolume === 0 ? 0.8 : s.sfxVolume;
    saveManager.updateSettings({ sfxMuted: nextMuted, sfxVolume: nextVol });
    return nextMuted;
  }

  _applyBgmVolume() {
    if (!this._currentBgm) return;
    const s = saveManager.getSettings();
    this._currentBgm.setVolume(s.bgmMuted ? 0 : s.bgmVolume);
  }
}

export const audioManager = new AudioManagerService();

