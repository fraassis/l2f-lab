import Phaser from 'phaser';
import { AvatarConfig } from '../types';
import { AvatarDir, drawAvatarFrameHD } from './avatarPainter';

/**
 * Contrato desacoplado de renderizacao do personagem.
 * Para migrar para 2D Ilustrado HD no futuro:
 * 1. Implemente `drawIllustratedAvatarFrame` (SVG/Canvas 128x128 ou spritesheet PNG externo).
 * 2. Altere `VISUAL_MODE` para `'illustrated_hd'` e `pixelArt: false` no Phaser.Game.
 * A RpgScene, fisica, dialogos e Supabase continuam intactos.
 */
export type VisualMode = 'pixel_hd' | 'illustrated_hd';

export const CURRENT_VISUAL_MODE: VisualMode = 'pixel_hd';

export function registerCharacterTextures(
  scene: Phaser.Scene,
  avatar: AvatarConfig,
  mode: VisualMode = CURRENT_VISUAL_MODE,
  prefix = 'hero'
): void {
  const dirs: AvatarDir[] = ['down', 'up', 'left', 'right'];
  const frames: (0 | 1 | 2)[] = [0, 1, 2];

  // Tamanho alvo: 48x48 no Pixel Art HD (ou 128x128 se migrar para Ilustrado HD)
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
      drawAvatarFrameHD(ctx, avatar, f, scale, dir);
      tex.refresh();
    });
  });
}
