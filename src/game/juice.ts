import Phaser from 'phaser';

export function playSquashPop(
  scene: Phaser.Scene,
  target: Phaser.GameObjects.Components.Transform & Phaser.GameObjects.GameObject,
  reducedMotion = false,
  baseScale = 1
): void {
  if (reducedMotion || !scene.scene?.isActive()) return;
  scene.tweens.killTweensOf(target);
  target.setScale(baseScale * 1.24, baseScale * 0.8);
  scene.tweens.add({
    targets: target,
    scaleX: baseScale,
    scaleY: baseScale,
    duration: 180,
    ease: 'Back.Out',
  });
}

export function playPickupBurst(
  scene: Phaser.Scene,
  x: number,
  y: number,
  label = '+25 ★',
  reducedMotion = false
): void {
  if (!scene.scene?.isActive()) return;

  const txt = scene.add
    .text(x, y - 18, label, {
      fontFamily: '"IBM Plex Mono", monospace',
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#FDE047',
      stroke: '#0A0D12',
      strokeThickness: 3,
    })
    .setOrigin(0.5)
    .setDepth(2000);

  scene.tweens.add({
    targets: txt,
    y: y - 54,
    alpha: 0,
    duration: 850,
    ease: 'Cubic.Out',
    onComplete: () => txt.destroy(),
  });

  if (reducedMotion || !scene.textures.exists('hd_spark')) return;

  const emitter = scene.add
    .particles(x, y, 'hd_spark', {
      speed: { min: 45, max: 130 },
      lifespan: 420,
      scale: { start: 1.1, end: 0 },
      tint: [0xfde047, 0x38bdf8, 0xffffff],
      quantity: 12,
      emitting: false,
    })
    .setDepth(1995);

  emitter.explode(12, x, y);
  scene.time.delayedCall(500, () => emitter.destroy());
}

export function playCameraBump(
  scene: Phaser.Scene,
  intensity = 0.004,
  durationMs = 190,
  reducedMotion = false
): void {
  if (reducedMotion || !scene.cameras?.main) return;
  scene.cameras.main.shake(durationMs, intensity, true);
}

export function playDoorUnlockFlash(
  scene: Phaser.Scene,
  x: number,
  y: number,
  reducedMotion = false
): void {
  if (!scene.scene?.isActive()) return;
  playPickupBurst(scene, x, y, '🔓 PORTÃO ABERTO!', reducedMotion);
  playCameraBump(scene, 0.005, 210, reducedMotion);
}
