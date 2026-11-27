import { THEME } from './config/theme.tokens.js';
import { getViewportTargetSize, syncGameOrientation } from './ui/LayoutManager.js';
import BootScene from './scenes/BootScene.js';
import MainMenuScene from './scenes/MainMenuScene.js';
import WorldMapScene from './scenes/WorldMapScene.js';
import AdventureGameplayScene from './scenes/AdventureGameplayScene.js';
import GuardianBattleScene from './scenes/GuardianBattleScene.js';
import PracticeScene from './scenes/PracticeScene.js';
import TimeAttackScene from './scenes/TimeAttackScene.js';
import CollectionScene from './scenes/CollectionScene.js';
import ResultScene from './scenes/ResultScene.js';
import CreditScene from './scenes/CreditScene.js';

const Phaser = globalThis.Phaser;
const initialSize = getViewportTargetSize();

const config = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: initialSize.width,
  height: initialSize.height,
  backgroundColor: THEME.colors.bgCanvasHex,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0 },
      debug: false,
    },
  },
  scene: [
    BootScene,
    MainMenuScene,
    WorldMapScene,
    AdventureGameplayScene,
    GuardianBattleScene,
    PracticeScene,
    TimeAttackScene,
    CollectionScene,
    ResultScene,
    CreditScene,
  ],
};

const game = new Phaser.Game(config);

window.addEventListener('resize', () => {
  syncGameOrientation(game);
});

