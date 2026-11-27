/**
 * Canonical 10 Regions of Numeria configuration (docs/GDD.md & all M4 expansion assets).
 */
function createRegion({ index, relicId, accentColor, enemyKey, bossKey, landPos, portPos }) {
  const num = String(index).padStart(2, '0');
  const id = `region_${num}`;
  return {
    id,
    index,
    table: index,
    nameKey: `regions.${id}.name`,
    subtitleKey: `regions.${id}.subtitle`,
    guardianKey: `regions.${id}.guardian`,
    shortBossKey: `regions.${id}.bossShort`,
    relicId,
    relicNameKey: `regions.${id}.relic`,
    relicSheetFrame: index >= 2 ? index - 2 : null,
    bgKey: `bg_${id}`,
    bgPortraitKey: `bg_${id}_portrait`,
    enemyKey,
    bossKey,
    accentColor,
    verticalSliceImplemented: true,
    mapPos: {
      landscape: landPos,
      portrait: portPos,
    },
    stages: [
      { id: `${id}_exploration`, type: 'exploration', nameKey: 'stages.exploration' },
      { id: `${id}_challenge`, type: 'challenge', nameKey: 'stages.challenge' },
      { id: `${id}_guardian`, type: 'guardian', nameKey: 'stages.guardian' },
    ],
  };
}

export const REGIONS = [
  createRegion({
    index: 1,
    relicId: 'relic_01_unity',
    accentColor: 0x4caf50,
    enemyKey: 'enemy_discord_slime',
    bossKey: 'boss_01_bramblehorn',
    landPos: { x: 165, y: 520 },
    portPos: { x: 195, y: 1410 },
  }),
  createRegion({
    index: 2,
    relicId: 'relic_02',
    accentColor: 0x0ea5e9,
    enemyKey: 'enemy_discord_slime',
    bossKey: 'boss_02_coralia',
    landPos: { x: 335, y: 572 },
    portPos: { x: 495, y: 1355 },
  }),
  createRegion({
    index: 3,
    relicId: 'relic_03',
    accentColor: 0xd97706,
    enemyKey: 'enemy_discord_slime',
    bossKey: 'boss_03_ignisprout',
    landPos: { x: 245, y: 400 },
    portPos: { x: 200, y: 1190 },
  }),
  createRegion({
    index: 4,
    relicId: 'relic_04',
    accentColor: 0x93c5fd,
    enemyKey: 'enemy_rune_construct',
    bossKey: 'boss_04_glacius',
    landPos: { x: 270, y: 235 },
    portPos: { x: 515, y: 1070 },
  }),
  createRegion({
    index: 5,
    relicId: 'relic_05',
    accentColor: 0xf59e0b,
    enemyKey: 'enemy_rune_construct',
    bossKey: 'boss_05_solankh',
    landPos: { x: 545, y: 520 },
    portPos: { x: 215, y: 950 },
  }),
  createRegion({
    index: 6,
    relicId: 'relic_06',
    accentColor: 0x8b5cf6,
    enemyKey: 'enemy_rune_construct',
    bossKey: 'boss_06_umbramoth',
    landPos: { x: 565, y: 355 },
    portPos: { x: 495, y: 815 },
  }),
  createRegion({
    index: 7,
    relicId: 'relic_07',
    accentColor: 0xdc2626,
    enemyKey: 'enemy_rune_construct',
    bossKey: 'boss_07_pyroclast',
    landPos: { x: 800, y: 475 },
    portPos: { x: 225, y: 665 },
  }),
  createRegion({
    index: 8,
    relicId: 'relic_08',
    accentColor: 0x38bdf8,
    enemyKey: 'enemy_astral_wisp',
    bossKey: 'boss_08_aetherion',
    landPos: { x: 1055, y: 370 },
    portPos: { x: 505, y: 515 },
  }),
  createRegion({
    index: 9,
    relicId: 'relic_09',
    accentColor: 0x6366f1,
    enemyKey: 'enemy_astral_wisp',
    bossKey: 'boss_09_nyxara',
    landPos: { x: 815, y: 205 },
    portPos: { x: 220, y: 365 },
  }),
  createRegion({
    index: 10,
    relicId: 'relic_10',
    accentColor: 0xf4b942,
    enemyKey: 'enemy_astral_wisp',
    bossKey: 'boss_10_archon_null',
    landPos: { x: 1105, y: 178 },
    portPos: { x: 360, y: 210 },
  }),
];

export function getRegionById(id) {
  return REGIONS.find((r) => r.id === id) || REGIONS[0];
}
