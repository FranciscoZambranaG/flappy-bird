import Phaser from 'phaser';

// Dimensiones compartidas (las importan las otras escenas también)
export const W = 400;
export const H = 600;
export const GROUND_H = 80;

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create() {
    this._createBird();
    this._createPipe();
    this._createBackground();
    this._createGround();
    this._createParticle();
    this._createMedal();

    this.scene.start('MenuScene');
  }

  // ── Pájaro amarillo con ojo y pico ──────────────────────────────
  _createBird() {
    const g = this.make.graphics({ add: false });

    // cuerpo
    g.fillStyle(0xFFD93D);
    g.fillEllipse(22, 20, 40, 30);

    // ala
    g.fillStyle(0xFFA500);
    g.fillEllipse(15, 25, 20, 10);

    // ojo blanco
    g.fillStyle(0xFFFFFF);
    g.fillCircle(30, 13, 8);

    // pupila
    g.fillStyle(0x1a1a2e);
    g.fillCircle(32, 13, 4);

    // brillo
    g.fillStyle(0xFFFFFF);
    g.fillCircle(34, 11, 2);

    // pico
    g.fillStyle(0xFF6B35);
    g.fillTriangle(37, 17, 46, 20, 37, 23);

    g.generateTexture('bird', 52, 42);
    g.destroy();
  }

  // ── Tubo verde con cabeza ────────────────────────────────────────
  _createPipe() {
    const g = this.make.graphics({ add: false });

    // cuerpo
    g.fillStyle(0x4CAF50);
    g.fillRect(4, 26, 52, 294);

    // sombra derecha
    g.fillStyle(0x388E3C);
    g.fillRect(48, 26, 8, 294);

    // brillo izquierdo
    g.fillStyle(0x81C784);
    g.fillRect(4, 26, 8, 294);

    // cabeza
    g.fillStyle(0x4CAF50);
    g.fillRect(0, 0, 60, 26);

    // sombra cabeza derecha
    g.fillStyle(0x388E3C);
    g.fillRect(52, 0, 8, 26);

    // brillo cabeza izquierda
    g.fillStyle(0x81C784);
    g.fillRect(0, 0, 8, 26);

    g.generateTexture('pipe', 60, 320);
    g.destroy();
  }

  // ── Cielo con nubes ─────────────────────────────────────────────
  _createBackground() {
    const g = this.make.graphics({ add: false });

    // degradado de cielo
    g.fillGradientStyle(0x56CCF2, 0x56CCF2, 0xB2E4F7, 0xB2E4F7, 1);
    g.fillRect(0, 0, W, H);

    // nubes
    const nubes = [
      [55, 80, 60, 28], [105, 65, 42, 22], [80, 95, 36, 18],
      [250, 110, 65, 30], [300, 92, 48, 24], [270, 130, 40, 18],
      [155, 175, 55, 26], [195, 158, 40, 20],
      [340, 200, 50, 22], [360, 185, 34, 16],
    ];
    g.fillStyle(0xFFFFFF, 0.88);
    nubes.forEach(([x, y, w, h]) => g.fillEllipse(x, y, w, h));

    g.generateTexture('bg', W, H);
    g.destroy();
  }

  // ── Suelo con franja verde ───────────────────────────────────────
  _createGround() {
    const g = this.make.graphics({ add: false });

    // tierra
    g.fillStyle(0xDEB887);
    g.fillRect(0, 0, W, GROUND_H);

    // franja verde encima
    g.fillStyle(0x7CB342);
    g.fillRect(0, 0, W, 16);

    // líneas decorativas
    g.lineStyle(1, 0xC8A870, 0.4);
    for (let x = 0; x < W; x += 22) {
      g.lineBetween(x, 16, x + 11, GROUND_H);
    }

    g.generateTexture('ground', W, GROUND_H);
    g.destroy();
  }

  // ── Partícula blanca (para efectos de muerte) ────────────────────
  _createParticle() {
    const g = this.make.graphics({ add: false });
    g.fillStyle(0xFFFFFF);
    g.fillCircle(4, 4, 4);
    g.generateTexture('particle', 10, 10);
    g.destroy();
  }

  // ── Medallas de puntaje ──────────────────────────────────────────
  _createMedal() {
    const colores = {
      bronze: 0xCD7F32,
      silver: 0xC0C0C0,
      gold:   0xFFD700,
      plat:   0xE5E4E2,
    };

    Object.entries(colores).forEach(([nombre, color]) => {
      const g = this.make.graphics({ add: false });
      g.fillStyle(color);
      g.fillCircle(20, 20, 20);
      g.fillStyle(0x00000022);
      g.fillCircle(22, 22, 14);
      g.fillStyle(0xFFFFFF44);
      g.fillCircle(15, 14, 7);
      g.generateTexture(`medal_${nombre}`, 40, 40);
      g.destroy();
    });
  }
}
