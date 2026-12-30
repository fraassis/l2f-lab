import { AvatarConfig } from '../types';

export const SKIN_TONES = [
  { name: 'Claro', hex: '#FFE0BD' },
  { name: 'Pêssego', hex: '#FDBA74' },
  { name: 'Dourado', hex: '#E0AC69' },
  { name: 'Castanho', hex: '#A5694F' },
  { name: 'Escuro', hex: '#5C3826' },
];

export const HAIR_COLORS = [
  { name: 'Preto', hex: '#1E293B' },
  { name: 'Castanho', hex: '#7C2D12' },
  { name: 'Loiro', hex: '#FACC15' },
  { name: 'Ruivo', hex: '#EA580C' },
  { name: 'Azul Neon', hex: '#38BDF8' },
  { name: 'Rosa', hex: '#F472B6' },
];

export const OUTFIT_COLORS = [
  { name: 'Azul Sky', hex: '#38BDF8' },
  { name: 'Verde', hex: '#22C55E' },
  { name: 'Âmbar', hex: '#F59E0B' },
  { name: 'Violeta', hex: '#A78BFA' },
  { name: 'Vermelho', hex: '#EF4444' },
];

export const DEFAULT_AVATAR: AvatarConfig = {
  skin: '#FDBA74',
  hairStyle: 'spiky',
  hairColor: '#7C2D12',
  outfitColor: '#38BDF8',
  hat: 'none',
  glasses: false,
};

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string, scale: number) {
  ctx.fillStyle = color;
  ctx.fillRect(x * scale, y * scale, w * scale, h * scale);
}

export type AvatarDir = 'down' | 'up' | 'left' | 'right';

export function drawAvatarFrame(
  ctx: CanvasRenderingContext2D,
  avatar: AvatarConfig,
  frame: 0 | 1,
  scale: number,
  dir: AvatarDir = 'down'
): void {
  ctx.clearRect(0, 0, 16 * scale, 16 * scale);
  const O = '#0B1120';

  // Cabelo longo (atras da cabeca na visao frontal)
  if (dir === 'down' && avatar.hairStyle === 'long') {
    px(ctx, 3, 3, 10, 8, avatar.hairColor, scale);
  } else if (dir === 'down' && avatar.hairStyle === 'ponytail') {
    px(ctx, 12, 3, 2, 5, avatar.hairColor, scale);
  }

  // Cabeca e pele
  if (dir === 'left' || dir === 'right') {
    px(ctx, 5, 2, 6, 6, O, scale);
    px(ctx, 6, 3, 4, 4, avatar.skin, scale);
    // Olho lateral
    const eyeX = dir === 'right' ? 9 : 6;
    px(ctx, eyeX, 4, 1, 2, '#0F172A', scale);
    if (avatar.glasses) {
      px(ctx, dir === 'right' ? 8 : 6, 4, 2, 2, '#0F172A', scale);
      px(ctx, eyeX, 4, 1, 1, '#38BDF8', scale);
    }
  } else {
    px(ctx, 4, 2, 8, 6, O, scale);
    px(ctx, 5, 3, 6, 4, avatar.skin, scale);
    if (dir === 'down') {
      px(ctx, 6, 4, 1, 2, '#0F172A', scale);
      px(ctx, 9, 4, 1, 2, '#0F172A', scale);
      if (avatar.glasses) {
        px(ctx, 5, 4, 3, 2, '#0F172A', scale);
        px(ctx, 8, 4, 3, 2, '#0F172A', scale);
        px(ctx, 6, 4, 1, 1, '#38BDF8', scale);
        px(ctx, 9, 4, 1, 1, '#38BDF8', scale);
      }
    } else {
      // De costas (up): cabelo cobre a nuca
      px(ctx, 4, 2, 8, 6, avatar.hairColor, scale);
      if (avatar.hairStyle === 'long') {
        px(ctx, 4, 6, 8, 4, avatar.hairColor, scale);
      } else if (avatar.hairStyle === 'ponytail') {
        px(ctx, 7, 5, 2, 4, avatar.hairColor, scale);
      }
    }
  }

  // Cabelo topo
  if (dir === 'left' || dir === 'right') {
    px(ctx, 5, 1, 6, 2, avatar.hairColor, scale);
    if (avatar.hairStyle === 'long') {
      px(ctx, dir === 'right' ? 4 : 10, 3, 2, 5, avatar.hairColor, scale);
    }
  } else if (avatar.hairStyle === 'short') {
    px(ctx, 4, 1, 8, 2, avatar.hairColor, scale);
    px(ctx, 4, 2, 1, 2, avatar.hairColor, scale);
    px(ctx, 11, 2, 1, 2, avatar.hairColor, scale);
  } else if (avatar.hairStyle === 'spiky') {
    px(ctx, 4, 1, 2, 2, avatar.hairColor, scale);
    px(ctx, 7, 0, 2, 3, avatar.hairColor, scale);
    px(ctx, 10, 1, 2, 2, avatar.hairColor, scale);
    px(ctx, 5, 2, 6, 1, avatar.hairColor, scale);
  } else if (avatar.hairStyle === 'curly') {
    px(ctx, 3, 1, 10, 2, avatar.hairColor, scale);
    px(ctx, 3, 2, 2, 3, avatar.hairColor, scale);
    px(ctx, 11, 2, 2, 3, avatar.hairColor, scale);
  } else {
    px(ctx, 4, 1, 8, 2, avatar.hairColor, scale);
  }

  // Chapeus / Acessorios de cabeca
  if (avatar.hat === 'cap') {
    px(ctx, 4, 1, 8, 2, '#EF4444', scale);
    if (dir === 'right') px(ctx, 9, 2, 5, 1, '#B91C1C', scale);
    else if (dir === 'left') px(ctx, 2, 2, 5, 1, '#B91C1C', scale);
    else px(ctx, 8, 2, 6, 1, '#B91C1C', scale);
  } else if (avatar.hat === 'crown') {
    px(ctx, 5, 0, 1, 2, '#FACC15', scale);
    px(ctx, 7, 0, 2, 2, '#FACC15', scale);
    px(ctx, 10, 0, 1, 2, '#FACC15', scale);
    px(ctx, 5, 1, 6, 1, '#EAB308', scale);
  } else if (avatar.hat === 'visor') {
    px(ctx, 4, 1, 8, 2, '#334155', scale);
    if (dir === 'down') px(ctx, 5, 4, 6, 1, '#38BDF8', scale);
  } else if (avatar.hat === 'star') {
    px(ctx, 7, 0, 2, 2, '#FDE047', scale);
    px(ctx, 4, 1, 8, 1, '#A78BFA', scale);
  }

  // Corpo / Roupa
  if (dir === 'left' || dir === 'right') {
    px(ctx, 5, 8, 6, 5, O, scale);
    px(ctx, 6, 8, 4, 4, avatar.outfitColor, scale);
    // Braco lateral animado
    const armX = frame === 0 ? 7 : 6;
    px(ctx, armX, 9, 2, 3, avatar.outfitColor, scale);
    px(ctx, armX, 11, 2, 1, avatar.skin, scale);
  } else {
    px(ctx, 4, 8, 8, 5, O, scale);
    px(ctx, 5, 8, 6, 4, avatar.outfitColor, scale);
    px(ctx, 3, 8, 2, 3, avatar.outfitColor, scale);
    px(ctx, 11, 8, 2, 3, avatar.outfitColor, scale);
    px(ctx, 3, 11, 1, 1, avatar.skin, scale);
    px(ctx, 12, 11, 1, 1, avatar.skin, scale);
    if (dir === 'down') {
      px(ctx, 7, 9, 2, 2, '#F8FAFC', scale);
    }
  }

  // Calca + Pernas (Frame 0 / Frame 1 passo)
  if (dir === 'left' || dir === 'right') {
    if (frame === 0) {
      px(ctx, 6, 12, 4, 3, '#1E3A8A', scale);
      px(ctx, 6, 15, 4, 1, '#F8FAFC', scale);
    } else {
      px(ctx, 5, 12, 2, 3, '#1E3A8A', scale);
      px(ctx, 9, 12, 2, 2, '#1E3A8A', scale);
      px(ctx, 5, 15, 2, 1, '#F8FAFC', scale);
      px(ctx, 9, 14, 2, 1, '#F8FAFC', scale);
    }
  } else if (frame === 0) {
    px(ctx, 5, 12, 2, 3, '#1E3A8A', scale);
    px(ctx, 9, 12, 2, 3, '#1E3A8A', scale);
    px(ctx, 5, 15, 2, 1, '#F8FAFC', scale);
    px(ctx, 9, 15, 2, 1, '#F8FAFC', scale);
  } else {
    px(ctx, 4, 12, 2, 2, '#1E3A8A', scale);
    px(ctx, 10, 12, 2, 3, '#1E3A8A', scale);
    px(ctx, 4, 14, 2, 1, '#F8FAFC', scale);
    px(ctx, 10, 15, 2, 1, '#F8FAFC', scale);
  }
}
