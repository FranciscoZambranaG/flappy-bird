import Phaser from 'phaser';
import BootScene   from './scenes/BootScene.js';
import MenuScene   from './scenes/MenuScene.js';
import GameScene   from './scenes/GameScene.js';
import GameOverScene from './scenes/GameOverScene.js';

const config = {
  type: Phaser.AUTO,           // WebGL si está disponible, sino Canvas
  width: 400,
  height: 600,
  backgroundColor: '#1a1a2e',
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0 },       // la gravedad la manejamos por objeto
      debug: false              // ponlo en true si querés ver hitboxes
    }
  },
  scene: [BootScene, MenuScene, GameScene, GameOverScene]
};

new Phaser.Game(config);
