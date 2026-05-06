import Phaser from 'phaser';
import { W, H, GROUND_H } from './BootScene.js';

// Umbrales de medalla
const MEDAL_THRESHOLDS = [
  { min: 40, key: 'medal_plat',   label: '✨ PLATINO' },
  { min: 20, key: 'medal_gold',   label: '🥇 ORO' },
  { min: 10, key: 'medal_silver', label: '🥈 PLATA' },
  { min: 1,  key: 'medal_bronze', label: '🥉 BRONCE' },
];

export default class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOverScene');
  }

  // Los datos se pasan desde GameScene.start('GameOverScene', { score, best })
  init(data) {
    this.finalScore = data.score || 0;
    this.bestScore  = data.best  || 0;
  }

  create() {
    // ── Fondo oscurecido ─────────────────────────────────────────
    this.add.image(W / 2, H / 2, 'bg').setTint(0x888888);
    this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.45);

    // Suelo
    this.add.image(W / 2, H - GROUND_H / 2, 'ground').setDepth(10);

    // ── Título GAME OVER ─────────────────────────────────────────
    const title = this.add.text(W / 2, 90, 'GAME OVER', {
      fontFamily: 'Arial Black, Arial',
      fontSize: '46px',
      color: '#FF6B35',
      stroke: '#000',
      strokeThickness: 7,
      shadow: { offsetX: 4, offsetY: 4, color: '#000', blur: 6, fill: true }
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({ targets: title, alpha: 1, duration: 400, ease: 'Power2' });

    // ── Panel de puntaje ─────────────────────────────────────────
    const panelY = 310;
    const panel  = this.add.rectangle(W / 2, panelY, 310, 160, 0x000000, 0.55)
      .setStrokeStyle(2, 0xFFD93D)
      .setAlpha(0);

    this.tweens.add({ targets: panel, alpha: 1, duration: 400, delay: 200 });

    // Puntaje actual
    this.add.text(W / 2 + 30, panelY - 35, 'PUNTAJE', {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#aaaaaa'
    }).setOrigin(0.5).setAlpha(0);

    const scoreVal = this.add.text(W / 2 + 30, panelY - 10, `${this.finalScore}`, {
      fontFamily: 'Arial Black',
      fontSize: '42px',
      color: '#ffffff',
      stroke: '#000',
      strokeThickness: 4
    }).setOrigin(0.5).setAlpha(0);

    // Mejor puntaje
    const isNew = this.finalScore >= this.bestScore && this.finalScore > 0;

    this.add.text(W / 2 + 30, panelY + 35, 'MEJOR', {
      fontFamily: 'Arial',
      fontSize: '13px',
      color: '#aaaaaa'
    }).setOrigin(0.5).setAlpha(0);

    const bestVal = this.add.text(W / 2 + 30, panelY + 58, `${this.bestScore}`, {
      fontFamily: 'Arial Black',
      fontSize: '28px',
      color: '#FFD93D',
      stroke: '#000',
      strokeThickness: 3
    }).setOrigin(0.5).setAlpha(0);

    // Etiqueta ¡NUEVO! si batió récord
    if (isNew && this.finalScore > 0) {
      const newBadge = this.add.text(W / 2 + 100, panelY + 55, '¡NUEVO!', {
        fontFamily: 'Arial Black',
        fontSize: '13px',
        color: '#FF6B35',
        stroke: '#000',
        strokeThickness: 2,
        backgroundColor: '#FFD93D22',
        padding: { x: 4, y: 2 }
      }).setOrigin(0.5).setAlpha(0);
      this.tweens.add({ targets: newBadge, alpha: 1, duration: 300, delay: 600 });
      this.tweens.add({
        targets: newBadge,
        scaleX: 1.15, scaleY: 1.15,
        duration: 400,
        yoyo: true,
        repeat: -1
      });
    }

    // Animar puntaje contando hacia arriba
    this.time.delayedCall(400, () => {
      this.tweens.addCounter({
        from: 0,
        to: this.finalScore,
        duration: Math.min(this.finalScore * 60, 1200),
        ease: 'Power1',
        onUpdate: (tween) => {
          scoreVal.setText(Math.floor(tween.getValue()));
        }
      });
      scoreVal.setAlpha(1);
      bestVal.setAlpha(1);
    });

    // ── Medalla ──────────────────────────────────────────────────
    const medal = MEDAL_THRESHOLDS.find(m => this.finalScore >= m.min);
    if (medal) {
      const medalImg = this.add.image(W / 2 - 95, panelY + 12, medal.key)
        .setScale(1.8)
        .setAlpha(0);

      const medalLabel = this.add.text(W / 2 - 95, panelY + 60, medal.label, {
        fontFamily: 'Arial Black',
        fontSize: '10px',
        color: '#FFD93D',
        stroke: '#000',
        strokeThickness: 2
      }).setOrigin(0.5).setAlpha(0);

      this.tweens.add({
        targets: [medalImg, medalLabel],
        alpha: 1,
        duration: 400,
        delay: 700
      });

      // Rotación de la medalla
      this.tweens.add({
        targets: medalImg,
        angle: 10,
        duration: 1000,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
        delay: 700
      });
    }

    // ── Botones ──────────────────────────────────────────────────
    this._createButton(W / 2 - 75, 450, '🔄  REINTENTAR', 0x4CAF50, () => {
      this.cameras.main.fadeOut(200, 0, 0, 0);
      this.time.delayedCall(200, () => this.scene.start('GameScene'));
    });

    this._createButton(W / 2 + 75, 450, '🏠  MENÚ', 0xFF6B35, () => {
      this.cameras.main.fadeOut(200, 0, 0, 0);
      this.time.delayedCall(200, () => this.scene.start('MenuScene'));
    });

    // ── También con teclado ───────────────────────────────────────
    this.input.keyboard.once('keydown-SPACE', () => {
      this.cameras.main.fadeOut(200, 0, 0, 0);
      this.time.delayedCall(200, () => this.scene.start('GameScene'));
    });

    this.input.keyboard.once('keydown-ESC', () => {
      this.cameras.main.fadeOut(200, 0, 0, 0);
      this.time.delayedCall(200, () => this.scene.start('MenuScene'));
    });

    // ── Fade in ───────────────────────────────────────────────────
    this.cameras.main.fadeIn(250);
  }

  _createButton(x, y, label, color, callback) {
    const btn = this.add.rectangle(x, y, 130, 44, color, 0.9)
      .setInteractive({ useHandCursor: true })
      .setStrokeStyle(2, 0xFFFFFF, 0.6)
      .setDepth(20);

    const txt = this.add.text(x, y, label, {
      fontFamily: 'Arial Black, Arial',
      fontSize: '13px',
      color: '#ffffff',
      stroke: '#000',
      strokeThickness: 2
    }).setOrigin(0.5).setDepth(21);

    btn.on('pointerover', () => {
      btn.setScale(1.07);
      txt.setScale(1.07);
    });
    btn.on('pointerout', () => {
      btn.setScale(1);
      txt.setScale(1);
    });
    btn.on('pointerdown', callback);
  }
}
