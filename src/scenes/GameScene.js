import Phaser from 'phaser';
import { W, H, GROUND_H } from './BootScene.js';
import Bird from '../objects/Bird.js';
import PipeManager from '../objects/PipeManager.js';

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    this.score    = 0;
    this.isDead   = false;
    this.canInput = true;  // evita inputs mientras se procesa la muerte

    // ── Fondo ────────────────────────────────────────────────────
    this.add.image(W / 2, H / 2, 'bg');

    // ── Suelo scrolleable ────────────────────────────────────────
    this.ground = this.add.tileSprite(W / 2, H - GROUND_H / 2, W, GROUND_H, 'ground')
      .setDepth(10);

    // ── Pájaro ───────────────────────────────────────────────────
    this.bird = new Bird(this, 100, H / 2);

    // ── Tuberías ─────────────────────────────────────────────────
    this.pipes = new PipeManager(this, () => this._addScore());
    this.pipes.addOverlapWith(this.bird.phaser, () => this._killBird());

    // ── Suelo como cuerpo de colisión estático ───────────────────
    this._groundCollider = this.physics.add.staticImage(W / 2, H - GROUND_H / 2, null)
      .setSize(W, GROUND_H)
      .setVisible(false);
    this.physics.add.overlap(this.bird.phaser, this._groundCollider, () => this._killBird());

    // ── HUD: puntaje ─────────────────────────────────────────────
    this.scoreText = this.add.text(W / 2, 55, '0', {
      fontFamily: 'Arial Black, Arial',
      fontSize: '52px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 6
    }).setOrigin(0.5).setDepth(20);

    // ── Textos "Listo / Tap" ──────────────────────────────────────
    this.readyGroup = this.add.group();

    const readyBg = this.add.rectangle(W / 2, H / 2 - 30, 240, 90, 0x000000, 0.4)
      .setDepth(15).setOrigin(0.5);

    const readyText = this.add.text(W / 2, H / 2 - 50, '¡LISTO!', {
      fontFamily: 'Arial Black',
      fontSize: '34px',
      color: '#FFD93D',
      stroke: '#000',
      strokeThickness: 5
    }).setOrigin(0.5).setDepth(16);

    const tapText = this.add.text(W / 2, H / 2 - 10, '← Toca o ESPACIO', {
      fontFamily: 'Arial',
      fontSize: '17px',
      color: '#ffffff',
      stroke: '#000',
      strokeThickness: 3
    }).setOrigin(0.5).setDepth(16);

    this.readyGroup.addMultiple([readyBg, readyText, tapText]);

    // Pulso del texto de tap
    this.tweens.add({
      targets: tapText,
      alpha: 0.2,
      duration: 500,
      yoyo: true,
      repeat: -1
    });

    // ── Input ─────────────────────────────────────────────────────
    this.input.keyboard.on('keydown-SPACE', this._handleInput, this);
    this.input.on('pointerdown', this._handleInput, this);

    // ── Fade in ───────────────────────────────────────────────────
    this.cameras.main.fadeIn(200);
  }

  // ── Primer tap: inicia el juego ───────────────────────────────────
  _handleInput() {
    if (!this.canInput || this.isDead) return;

    if (!this.bird.started) {
      // Primer input: arrancar todo
      this.bird.start();
      this.pipes.start();
      this.readyGroup.getChildren().forEach(obj => {
        this.tweens.add({ targets: obj, alpha: 0, duration: 200, onComplete: () => obj.setVisible(false) });
      });
    } else {
      this.bird.flap();
    }
  }

  // ── Sumar un punto ────────────────────────────────────────────────
  _addScore() {
    this.score++;
    this.scoreText.setText(this.score);

    // Pequeña animación del texto
    this.tweens.add({
      targets: this.scoreText,
      scaleX: 1.4,
      scaleY: 1.4,
      duration: 80,
      yoyo: true,
      ease: 'Power2'
    });

    // Flash de la pantalla
    this.cameras.main.flash(60, 255, 255, 255, false);
  }

  // ── Muerte del pájaro ─────────────────────────────────────────────
  _killBird() {
    if (this.isDead) return;

    this.isDead   = true;
    this.canInput = false;

    this.bird.die();
    this.pipes.stop();

    // Guardar mejor puntaje
    const prev = this.registry.get('bestScore') || 0;
    if (this.score > prev) {
      this.registry.set('bestScore', this.score);
    }

    // Ir a Game Over después de un momento
    this.time.delayedCall(1400, () => {
      this.cameras.main.fadeOut(300, 0, 0, 0);
      this.time.delayedCall(300, () => {
        this.scene.start('GameOverScene', {
          score: this.score,
          best:  this.registry.get('bestScore')
        });
      });
    });
  }

  // ── Loop principal ────────────────────────────────────────────────
  update() {
    if (this.isDead) return;

    // Scroll del suelo
    if (this.bird.started) {
      this.ground.tilePositionX += 3;
    }

    // Actualizar pájaro y tubos
    this.bird.update();
    this.pipes.update(this.bird.x);

    // Matar si el pájaro sale por arriba
    if (this.bird.y < -30) {
      this._killBird();
    }
  }
}
