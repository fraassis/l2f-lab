import { AvatarConfig } from '../types';

export type AvatarDir = 'down' | 'up' | 'left' | 'right';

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

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  scale: number
) {
  ctx.fillStyle = color;
  ctx.fillRect(x * scale, y * scale, w * scale, h * scale);
}

/**
 * Pixel Art HD em grade 24x24 (renderizado em 48x48 no jogo e 192x192 no preview)
 * Estilo inspirado em Zelda: The Minish Cap (olhos expressivos, sombra e 3 frames de passo).
 */
export function drawAvatarFrameHD(
  ctx: CanvasRenderingContext2D,
  avatar: AvatarConfig,
  frame: 0 | 1 | 2,
  scale: number,
  dir: AvatarDir = 'down'
): void {
  ctx.clearRect(0, 0, 24 * scale, 24 * scale);
  const O = '#0B1120';
  const stepY = frame === 0 ? 0 : -1;

  // Sombra no chao
  px(ctx, 7, 21, 10, 2, 'rgba(0,0,0,0.35)', scale);

  // Cabelo longo (camada traseira)
  if (dir === 'down' && avatar.hairStyle === 'long') {
    px(ctx, 5, 5 + stepY, 14, 11, O, scale);
    px(ctx, 6, 6 + stepY, 12, 9, avatar.hairColor, scale);
  } else if (dir === 'down' && avatar.hairStyle === 'ponytail') {
    px(ctx, 17, 6 + stepY, 3, 7, O, scale);
    px(ctx, 17, 7 + stepY, 2, 5, avatar.hairColor, scale);
  }

  // Cabeca (contorno + pele + sombra leve no queixo)
  if (dir === 'left' || dir === 'right') {
    px(ctx, 7, 3 + stepY, 10, 9, O, scale);
    px(ctx, 8, 4 + stepY, 8, 7, avatar.skin, scale);
    px(ctx, 8, 10 + stepY, 8, 1, 'rgba(0,0,0,0.14)', scale);

    const eyeX = dir === 'right' ? 13 : 9;
    px(ctx, eyeX, 6 + stepY, 2, 3, '#0F172A', scale);
    px(ctx, eyeX, 6 + stepY, 1, 1, '#FFFFFF', scale);

    if (avatar.glasses) {
      px(ctx, eyeX - 1, 6 + stepY, 4, 3, '#0F172A', scale);
      px(ctx, eyeX, 7 + stepY, 2, 1, '#38BDF8', scale);
    }
  } else {
    px(ctx, 6, 3 + stepY, 12, 9, O, scale);
    px(ctx, 7, 4 + stepY, 10, 7, avatar.skin, scale);
    px(ctx, 7, 10 + stepY, 10, 1, 'rgba(0,0,0,0.14)', scale);

    if (dir === 'down') {
      // Olhos expressivos com brilho branco (estilo Minish Cap)
      px(ctx, 8, 6 + stepY, 2, 3, '#0F172A', scale);
      px(ctx, 14, 6 + stepY, 2, 3, '#0F172A', scale);
      px(ctx, 8, 6 + stepY, 1, 1, '#FFFFFF', scale);
      px(ctx, 14, 6 + stepY, 1, 1, '#FFFFFF', scale);

      if (avatar.glasses) {
        px(ctx, 7, 6 + stepY, 4, 3, '#0F172A', scale);
        px(ctx, 13, 6 + stepY, 4, 3, '#0F172A', scale);
        px(ctx, 11, 7 + stepY, 2, 1, '#0F172A', scale);
        px(ctx, 8, 7 + stepY, 2, 1, '#38BDF8', scale);
        px(ctx, 14, 7 + stepY, 2, 1, '#38BDF8', scale);
      }
    } else {
      // Visao de costas: cabelo cobrindo a nuca
      px(ctx, 7, 4 + stepY, 10, 8, avatar.hairColor, scale);
      if (avatar.hairStyle === 'long') {
        px(ctx, 6, 9 + stepY, 12, 6, avatar.hairColor, scale);
      } else if (avatar.hairStyle === 'ponytail') {
        px(ctx, 10, 8 + stepY, 4, 6, O, scale);
        px(ctx, 11, 9 + stepY, 2, 4, avatar.hairColor, scale);
      }
    }
  }

  // Cabelo topo
  if (dir === 'left' || dir === 'right') {
    px(ctx, 7, 2 + stepY, 10, 3, avatar.hairColor, scale);
    if (avatar.hairStyle === 'long') {
      px(ctx, dir === 'right' ? 7 : 14, 4 + stepY, 3, 7, avatar.hairColor, scale);
    }
  } else if (avatar.hairStyle === 'spiky') {
    px(ctx, 6, 2 + stepY, 3, 3, avatar.hairColor, scale);
    px(ctx, 10, 1 + stepY, 4, 4, avatar.hairColor, scale);
    px(ctx, 15, 2 + stepY, 3, 3, avatar.hairColor, scale);
    px(ctx, 7, 3 + stepY, 10, 2, avatar.hairColor, scale);
  } else if (avatar.hairStyle === 'curly') {
    px(ctx, 5, 2 + stepY, 14, 3, avatar.hairColor, scale);
    px(ctx, 5, 4 + stepY, 2, 4, avatar.hairColor, scale);
    px(ctx, 17, 4 + stepY, 2, 4, avatar.hairColor, scale);
  } else {
    px(ctx, 6, 2 + stepY, 12, 3, avatar.hairColor, scale);
  }

  // Chapeus / Acessorios
  if (avatar.hat === 'cap') {
    px(ctx, 6, 2 + stepY, 12, 3, '#EF4444', scale);
    if (dir === 'right') px(ctx, 13, 4 + stepY, 7, 1, '#B91C1C', scale);
    else if (dir === 'left') px(ctx, 4, 4 + stepY, 7, 1, '#B91C1C', scale);
    else px(ctx, 11, 4 + stepY, 8, 1, '#B91C1C', scale);
  } else if (avatar.hat === 'crown') {
    px(ctx, 7, 0 + stepY, 2, 3, '#FACC15', scale);
    px(ctx, 11, 0 + stepY, 2, 3, '#FACC15', scale);
    px(ctx, 15, 0 + stepY, 2, 3, '#FACC15', scale);
    px(ctx, 7, 2 + stepY, 10, 2, '#EAB308', scale);
  } else if (avatar.hat === 'visor') {
    px(ctx, 6, 2 + stepY, 12, 3, '#334155', scale);
    if (dir === 'down') px(ctx, 7, 6 + stepY, 10, 2, '#38BDF8', scale);
  } else if (avatar.hat === 'star') {
    px(ctx, 10, 0 + stepY, 4, 3, '#FDE047', scale);
    px(ctx, 6, 2 + stepY, 12, 2, '#A78BFA', scale);
  }

  // Tronco / Roupa
  if (dir === 'left' || dir === 'right') {
    px(ctx, 7, 12 + stepY, 10, 6, O, scale);
    px(ctx, 8, 12 + stepY, 8, 5, avatar.outfitColor, scale);
    // Cinto
    px(ctx, 8, 16 + stepY, 8, 1, '#1E293B', scale);
    // Braco oscilando nos frames
    const armShift = frame === 1 ? -1 : frame === 2 ? 1 : 0;
    px(ctx, 10 + armShift, 13 + stepY, 3, 4, avatar.outfitColor, scale);
    px(ctx, 10 + armShift, 16 + stepY, 3, 2, avatar.skin, scale);
  } else {
    px(ctx, 6, 12 + stepY, 12, 6, O, scale);
    px(ctx, 7, 12 + stepY, 10, 5, avatar.outfitColor, scale);
    px(ctx, 7, 16 + stepY, 10, 1, '#1E293B', scale);
    // Bracos
    const leftArmY = frame === 1 ? 12 : 13;
    const rightArmY = frame === 2 ? 12 : 13;
    px(ctx, 4, leftArmY + stepY, 3, 4, avatar.outfitColor, scale);
    px(ctx, 17, rightArmY + stepY, 3, 4, avatar.outfitColor, scale);
    px(ctx, 4, leftArmY + 3 + stepY, 2, 2, avatar.skin, scale);
    px(ctx, 18, rightArmY + 3 + stepY, 2, 2, avatar.skin, scale);
    if (dir === 'down') {
      px(ctx, 10, 13 + stepY, 4, 2, '#F8FAFC', scale);
    }
  }

  // Pernas + Tenis (3 frames fluidos)
  const leftLegY = frame === 1 ? 17 : 18;
  const rightLegY = frame === 2 ? 17 : 18;
  if (dir === 'left' || dir === 'right') {
    const spread = frame === 0 ? 0 : frame === 1 ? 2 : -2;
    px(ctx, 9 + spread, 18, 3, 3, '#1E3A8A', scale);
    px(ctx, 12 - spread, 18, 3, 3, '#1E3A8A', scale);
    px(ctx, 9 + spread, 20, 3, 2, '#F8FAFC', scale);
    px(ctx, 12 - spread, 20, 3, 2, '#F8FAFC', scale);
  } else {
    px(ctx, 7, leftLegY, 4, 3, '#1E3A8A', scale);
    px(ctx, 13, rightLegY, 4, 3, '#1E3A8A', scale);
    px(ctx, 7, leftLegY + 2, 4, 2, '#F8FAFC', scale);
    px(ctx, 13, rightLegY + 2, 4, 2, '#F8FAFC', scale);
  }
}
