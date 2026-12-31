import Phaser from 'phaser';
import { AvatarConfig } from '../types';
import { AvatarDir, drawAvatarFrameHD, drawIllustratedAvatarFrame } from './avatarPainter';

/**
 * Contrato desacoplado de renderizacao do personagem.
 * Suporta 'pixel_hd' (48x48) e 'illustrated_hd' (128x128 estilo Avatar World).
 */
export type VisualMode = 'pixel_hd' | 'illustrated_hd';

export const CURRENT_VISUAL_MODE: VisualMode = 'illustrated_hd';

export function registerCharacterTextures(
  scene: Phaser.Scene,
  avatar: AvatarConfig,
  mode: VisualMode = CURRENT_VISUAL_MODE,
  prefix = 'hero'
): void {
  const dirs: AvatarDir[] = ['down', 'up', 'left', 'right'];
  const frames: (0 | 1 | 2)[] = [0, 1, 2];

  const size = mode === 'illustrated_hd' ? 128 : 48;
  const scale = size / 24;

  dirs.forEach((dir) => {
    frames.forEach((f) => {
      const key = `${prefix}_${dir}_${f}`;
      if (scene.textures.exists(key)) {
        scene.textures.remove(key);
      }
      const tex = scene.textures.createCanvas(key, size, size);
      if (!tex) return;
      const ctx = tex.getContext();
      if (mode === 'illustrated_hd') {
        drawIllustratedAvatarFrame(ctx, avatar, f, size, dir);
      } else {
        drawAvatarFrameHD(ctx, avatar, f, scale, dir);
      }
      tex.refresh();
    });
  });
}
