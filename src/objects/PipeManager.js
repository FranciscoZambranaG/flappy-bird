import Phaser from 'phaser';
import { W, H, GROUND_H } from '../scenes/BootScene.js';

export const PIPE_SPEED    = 220;   // px/s hacia la izquierda
export const PIPE_GAP      = 155;   // espacio vertical entre tubos
export const PIPE_INTERVAL = 1700;  // ms entre spawns
const PIPE_X_SPAWN = W + 40;        // fuera de pantalla a la derecha
const PIPE_MIN_Y   = 80;            // mínimo y del tubo inferior
const PIPE_MAX_Y   = H - GROUND_H - PIPE_GAP - 60; // máximo y inferior

export default class PipeManager {
  /**
   * @param {Phaser.Scene} scene
   * @param {Function} onScore  — callback cuando el pájaro pasa un par
   */
  constructor(scene, onScore) {
    this.scene   = scene;
    this.onScore = onScore;
    this.active  = false;

    // Grupo de physics para los tubos
    this.group = scene.physics.add.group();

    // Cada par tiene una "zona de puntaje" invisible
    this._pairs = [];   // [{ top, bottom, scored }]

    // Timer de spawn
    this._timer = scene.time.addEvent({
      delay: PIPE_INTERVAL,
      callback: this._spawn,
      callbackScope: this,
      loop: true,
      paused: true
    });
  }

  // ── Iniciar generación ───────────────────────────────────────────
  start() {
    this.active = true;
    this._timer.paused = false;
    // Primer par inmediato después de un breve delay
    this.scene.time.delayedCall(600, this._spawn, [], this);
  }

  // ── Detener todo ─────────────────────────────────────────────────
  stop() {
    this.active = false;
    this._timer.paused = true;

    // Congelar velocidad de todos los tubos
    this.group.getChildren().forEach(pipe => {
      pipe.body.setVelocityX(0);
    });
  }

  // ── Spawn de un par de tubos ─────────────────────────────────────
  _spawn() {
    if (!this.active) return;

    // Posición Y aleatoria del espacio
    const gapY = Phaser.Math.Between(PIPE_MIN_Y + PIPE_GAP / 2, PIPE_MAX_Y + PIPE_GAP / 2);

    // ── Tubo inferior ────────────────────────────────────────────
    const bottom = this.group.create(PIPE_X_SPAWN, gapY + PIPE_GAP / 2, 'pipe');
    bottom.setOrigin(0.5, 0)
          .setDepth(3)
          .body.setVelocityX(-PIPE_SPEED);
    bottom.body.setAllowGravity(false);
    bottom.body.setImmovable(true);

    // ── Tubo superior (volteado) ─────────────────────────────────
    const top = this.group.create(PIPE_X_SPAWN, gapY - PIPE_GAP / 2, 'pipe');
    top.setOrigin(0.5, 1)
       .setFlipY(true)
       .setDepth(3)
       .body.setVelocityX(-PIPE_SPEED);
    top.body.setAllowGravity(false);
    top.body.setImmovable(true);

    this._pairs.push({ top, bottom, scored: false });
  }

  // ── Update: score detection y limpieza ──────────────────────────
  update(birdX) {
    if (!this.active) return;

    this._pairs = this._pairs.filter(pair => {
      const { top, bottom, scored } = pair;

      // Dar punto cuando el pájaro supera el centro del tubo
      if (!scored && birdX > top.x + 20) {
        pair.scored = true;
        this.onScore();
      }

      // Eliminar tubos que salieron por la izquierda
      if (top.x < -80) {
        top.destroy();
        bottom.destroy();
        return false;   // quitar del array
      }

      return true;
    });
  }

  // ── Colisiones con el pájaro ─────────────────────────────────────
  addOverlapWith(birdSprite, callback) {
    this.scene.physics.add.overlap(birdSprite, this.group, callback);
  }

  // ── Destruir todo ────────────────────────────────────────────────
  destroy() {
    this._timer.remove();
    this.group.clear(true, true);
    this._pairs = [];
  }
}
