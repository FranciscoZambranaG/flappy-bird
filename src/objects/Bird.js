import Phaser from 'phaser';

export const FLAP_VELOCITY  = -320;   // velocidad vertical al aletear
export const BIRD_GRAVITY   = 900;    // gravedad del pájaro
export const MAX_FALL_ANGLE = 70;     // grados máximos al caer
export const RISE_ANGLE     = -25;    // grados al subir

export default class Bird {
  /**
   * @param {Phaser.Scene} scene
   * @param {number} x
   * @param {number} y
   */
  constructor(scene, x, y) {
    this.scene = scene;
    this.alive = true;
    this.started = false;   // se activa con el primer flap

    // ── Sprite con física arcade ─────────────────────────────────
    this.sprite = scene.physics.add.image(x, y, 'bird')
      .setOrigin(0.5)
      .setDepth(5);

    // Hitbox más pequeño que el sprite visual para que sea más justo
    this.sprite.body.setSize(30, 24, true);

    // Sin gravedad hasta que el jugador haga el primer tap
    this.sprite.body.setGravityY(0);

    // ── Tween de flotación en el menú ────────────────────────────
    this._floatTween = scene.tweens.add({
      targets: this.sprite,
      y: `+=${10}`,
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  // ── Primer input del jugador ─────────────────────────────────────
  start() {
    if (this.started) return;
    this.started = true;

    // Activa la gravedad real
    this.sprite.body.setGravityY(BIRD_GRAVITY);

    // Detiene el tween de flotación
    this._floatTween.stop();

    this.flap();
  }

  // ── Aletear ──────────────────────────────────────────────────────
  flap() {
    if (!this.alive) return;
    this.sprite.body.setVelocityY(FLAP_VELOCITY);

    // Efecto visual: inclinar el pájaro hacia arriba
    this.scene.tweens.add({
      targets: this.sprite,
      angle: RISE_ANGLE,
      duration: 120,
      ease: 'Power2'
    });
  }

  // ── Matar el pájaro ──────────────────────────────────────────────
  die() {
    if (!this.alive) return;
    this.alive = false;

    // Para el movimiento
    this.sprite.body.setVelocityY(0);
    this.sprite.body.setGravityY(0);

    // Shake de cámara
    this.scene.cameras.main.shake(250, 0.015);

    // Parpadeo antes de morir
    this.scene.tweens.add({
      targets: this.sprite,
      alpha: 0,
      duration: 80,
      yoyo: true,
      repeat: 4,
      onComplete: () => {
        this.sprite.setAlpha(1);
      }
    });

    // Emitir partículas
    this._emitDeathParticles();
  }

  _emitDeathParticles() {
    const emitter = this.scene.add.particles(
      this.sprite.x,
      this.sprite.y,
      'particle',
      {
        speed: { min: 80, max: 200 },
        angle: { min: 0, max: 360 },
        scale: { start: 1, end: 0 },
        lifespan: 500,
        quantity: 18,
        tint: [0xFFD93D, 0xFF6B35, 0xFFFFFF],
        gravityY: 300,
        emitting: false
      }
    );
    emitter.explode();
  }

  // ── Update (llamado cada frame desde GameScene) ──────────────────
  update() {
    if (!this.alive || !this.started) return;

    const vy = this.sprite.body.velocity.y;

    // Rotar el sprite según la velocidad vertical
    const targetAngle = Phaser.Math.Clamp(
      Phaser.Math.Linear(RISE_ANGLE, MAX_FALL_ANGLE, (vy + 320) / 700),
      RISE_ANGLE,
      MAX_FALL_ANGLE
    );

    this.sprite.angle = Phaser.Math.Linear(
      this.sprite.angle,
      targetAngle,
      0.18
    );
  }

  // ── Getters convenientes ─────────────────────────────────────────
  get x()      { return this.sprite.x; }
  get y()      { return this.sprite.y; }
  get body()   { return this.sprite.body; }
  get phaser() { return this.sprite; }
}
