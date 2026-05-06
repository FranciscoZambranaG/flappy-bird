import Phaser from 'phaser';
import { W, H, GROUND_H } from './BootScene.js';

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    // Guardar mejor puntaje en el registro global del juego
    if (!this.registry.has('bestScore')) {
      this.registry.set('bestScore', 0);
    }

    // ── Fondo ────────────────────────────────────────────────────
    this.add.image(W / 2, H / 2, 'bg');

    // ── Suelo que se desplaza ────────────────────────────────────
    this.ground = this.add.tileSprite(W / 2, H - GROUND_H / 2, W, GROUND_H, 'ground')
      .setDepth(10);

    // ── Título ───────────────────────────────────────────────────
    this.add.text(W / 2, 130, 'FLAPPY', {
      fontFamily: 'Arial Black, Arial',
      fontSize: '56px',
      color: '#FFD93D',
      stroke: '#FF6B35',
      strokeThickness: 7,
      shadow: { offsetX: 4, offsetY: 4, color: '#000', blur: 6, fill: true }
    }).setOrigin(0.5);

    this.add.text(W / 2, 192, 'BIRD', {
      fontFamily: 'Arial Black, Arial',
      fontSize: '52px',
      color: '#ffffff',
      stroke: '#FF6B35',
      strokeThickness: 7,
      shadow: { offsetX: 4, offsetY: 4, color: '#000', blur: 6, fill: true }
    }).setOrigin(0.5);

    // ── Pájaro flotando ──────────────────────────────────────────
    this.menuBird = this.add.image(W / 2, 295, 'bird')
      .setOrigin(0.5)
      .setDepth(5)
      .setScale(1.3);

    this.tweens.add({
      targets: this.menuBird,
      y: 310,
      duration: 750,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Leve rotación de idle
    this.tweens.add({
      targets: this.menuBird,
      angle: -8,
      duration: 500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // ── Mejor puntaje ────────────────────────────────────────────
    const best = this.registry.get('bestScore');
    this.add.text(W / 2, 375, `🏆  Mejor: ${best}`, {
      fontFamily: 'Arial Black, Arial',
      fontSize: '22px',
      color: '#FFD93D',
      stroke: '#000',
      strokeThickness: 4
    }).setOrigin(0.5);

    // ── Instrucción pulsante ─────────────────────────────────────
    const tap = this.add.text(W / 2, 440, '¡Toca o pulsa ESPACIO!', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '19px',
      color: '#ffffff',
      stroke: '#000',
      strokeThickness: 3
    }).setOrigin(0.5);

    this.tweens.add({
      targets: tap,
      alpha: 0.15,
      duration: 550,
      yoyo: true,
      repeat: -1
    });

    // ── Crédito ──────────────────────────────────────────────────
    this.add.text(W / 2, H - 12, 'Hecho con Phaser 3 + Vite', {
      fontFamily: 'Arial',
      fontSize: '11px',
      color: '#88aacc'
    }).setOrigin(0.5);

    // ── Input ────────────────────────────────────────────────────
    this.input.keyboard.once('keydown-SPACE', this._start, this);
    this.input.once('pointerdown', this._start, this);
  }

  update() {
    // Scroll del suelo
    this.ground.tilePositionX += 2;
  }

  _start() {
    this.cameras.main.fadeOut(200, 0, 0, 0);
    this.time.delayedCall(200, () => {
      this.scene.start('GameScene');
    });
  }
}
