/**
 * Visual Design System Tokens for Math Adventure: The Lost Kingdom of Numbers.
 * Mirrors docs/DESIGN_SYSTEM.md so all scenes and UI components share exact styling.
 */
export const THEME = {
  colors: {
    bgCanvas: 0x161426,
    bgCanvasHex: '#161426',
    surfaceSlate: 0x23203a,
    surfaceSlateHex: '#23203A',
    surfaceSlateLight: 0x322e52,
    surfaceSlateLightHex: '#322E52',
    parchment: 0xf9f2e1,
    parchmentHex: '#F9F2E1',
    parchmentHover: 0xfff9ec,
    gold: 0xf4b942,
    goldHex: '#F4B942',
    goldDark: 0xb87d14,
    inkHex: '#1E1B2E',
    ink: 0x1e1b2e,
    textLight: '#FFFDF7',
    textMuted: '#C5BFE0',
    textInk: '#241E38',
    textGold: '#FFD86B',
    success: 0x38c172,
    successHex: '#38C172',
    successGlowHex: '#74F2A8',
    warning: 0xf59e0b,
    warningHex: '#F59E0B',
    mistake: 0xe86a58,
    mistakeHex: '#E86A58',
    arcane: 0x5ac8fa,
    arcaneHex: '#5AC8FA',
    modalScrim: 0x0d0b18,
  },

  fonts: {
    display: 'Fredoka, "Trebuchet MS", sans-serif',
    ui: 'Nunito, "Segoe UI", sans-serif',
  },

  typeScale: {
    landscape: {
      title: 56,
      heading: 34,
      subheading: 24,
      equation: 64,
      answer: 42,
      button: 22,
      hud: 20,
      body: 18,
      caption: 14,
    },
    portrait: {
      title: 46,
      heading: 30,
      subheading: 22,
      equation: 56,
      answer: 44,
      button: 22,
      hud: 18,
      body: 20,
      caption: 16,
    },
  },

  nineSlice: {
    buttonPrimary: { left: 56, right: 56, top: 32, bottom: 36, scale: 0.5 },
    buttonSecondary: { left: 52, right: 52, top: 30, bottom: 34, scale: 0.5 },
    panelFrame: { left: 96, right: 96, top: 96, bottom: 96, scale: 0.5 },
    hudBar: { left: 40, right: 40, top: 20, bottom: 24, scale: 0.5 },
    cardAnswer: { left: 56, right: 56, top: 56, bottom: 64, scale: 0.5 },
    plaqueEquation: { left: 88, right: 88, top: 44, bottom: 48, scale: 0.5 },
  },

  timing: {
    buttonHoverMs: 90,
    modalPopMs: 200,
    toastDurationMs: 2600,
  },
};

