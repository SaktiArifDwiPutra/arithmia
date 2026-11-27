/**
 * Adventurer Skins & Companion Cosmetics Catalog (docs/GDD.md Section 10).
 */
export const SKINS = [
  { id: 'skin_apprentice', textureKey: 'char_skin_apprentice', price: 0, nameKey: 'cosmetics.skins.skin_apprentice.name', descKey: 'cosmetics.skins.skin_apprentice.desc' },
  { id: 'skin_coral', textureKey: 'char_skin_coral', price: 150, nameKey: 'cosmetics.skins.skin_coral.name', descKey: 'cosmetics.skins.skin_coral.desc' },
  { id: 'skin_ember', textureKey: 'char_skin_ember', price: 350, nameKey: 'cosmetics.skins.skin_ember.name', descKey: 'cosmetics.skins.skin_ember.desc' },
  { id: 'skin_archmage', textureKey: 'char_skin_archmage', price: 700, nameKey: 'cosmetics.skins.skin_archmage.name', descKey: 'cosmetics.skins.skin_archmage.desc' },
];

export const COMPANIONS = [
  { id: 'comp_piko', textureKey: 'comp_piko', price: 0, nameKey: 'cosmetics.companions.comp_piko.name', descKey: 'cosmetics.companions.comp_piko.desc' },
  { id: 'comp_lumi', textureKey: 'comp_lumi', price: 200, nameKey: 'cosmetics.companions.comp_lumi.name', descKey: 'cosmetics.companions.comp_lumi.desc' },
  { id: 'comp_pip', textureKey: 'comp_pip', price: 450, nameKey: 'cosmetics.companions.comp_pip.name', descKey: 'cosmetics.companions.comp_pip.desc' },
  { id: 'comp_astrel', textureKey: 'comp_astrel', price: 800, nameKey: 'cosmetics.companions.comp_astrel.name', descKey: 'cosmetics.companions.comp_astrel.desc' },
];

export function getEquippedSkinConfig(saveData) {
  const id = saveData?.player?.equippedSkin || 'skin_apprentice';
  return SKINS.find((s) => s.id === id) || SKINS[0];
}

export function getEquippedCompanionConfig(saveData) {
  const id = saveData?.player?.equippedCompanion || 'comp_piko';
  return COMPANIONS.find((c) => c.id === id) || COMPANIONS[0];
}

