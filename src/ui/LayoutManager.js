/**
 * Responsive Orientation & Safe-Area Helper (docs/DESIGN_SYSTEM.md Section 4).
 * Uses canonical 1280x720 (Landscape) and 720x1280 (Portrait) game sizes.
 */
export const CANVAS_PROFILES = {
  desktopLandscape: { key: 'desktopLandscape', width: 1280, height: 720, isPortrait: false, isMobile: false },
  mobileLandscape: { key: 'mobileLandscape', width: 1280, height: 720, isPortrait: false, isMobile: true },
  mobilePortrait: { key: 'mobilePortrait', width: 720, height: 1280, isPortrait: true, isMobile: true },
};

export function getViewportTargetSize() {
  const w = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const h = typeof window !== 'undefined' ? window.innerHeight : 720;
  if (h > w) {
    return { width: 720, height: 1280, isPortrait: true };
  }
  return { width: 1280, height: 720, isPortrait: false };
}

export function getLayoutProfile(scene) {
  const vw = typeof window !== 'undefined' ? window.innerWidth : scene.scale.width;
  const vh = typeof window !== 'undefined' ? window.innerHeight : scene.scale.height;
  const isPortrait = scene.scale.height > scene.scale.width;

  let base;
  if (isPortrait) {
    base = CANVAS_PROFILES.mobilePortrait;
  } else if (vw < 1024) {
    base = CANVAS_PROFILES.mobileLandscape;
  } else {
    base = CANVAS_PROFILES.desktopLandscape;
  }

  const margins =
    base.key === 'mobilePortrait'
      ? { top: 48, bottom: 44, left: 28, right: 28 }
      : base.key === 'mobileLandscape'
        ? { top: 24, bottom: 24, left: 56, right: 56 }
        : { top: 24, bottom: 24, left: 32, right: 32 };

  return {
    ...base,
    viewportWidth: vw,
    viewportHeight: vh,
    margins,
    safeWidth: base.width - margins.left - margins.right,
    safeHeight: base.height - margins.top - margins.bottom,
  };
}

/**
 * Syncs Phaser logical game size when crossing landscape <-> portrait threshold.
 * Returns true if orientation actually changed.
 */
export function syncGameOrientation(game) {
  const { width, height } = getViewportTargetSize();
  if (game.scale.width !== width || game.scale.height !== height) {
    game.scale.setGameSize(width, height);
    game.scale.refresh();
    return true;
  }
  return false;
}

export function fadeSceneIn(scene, duration = 160) {
  if (scene?.cameras?.main) {
    scene.cameras.main.fadeIn(duration, 22, 20, 38);
  }
}

