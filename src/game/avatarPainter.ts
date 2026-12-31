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

/**
 * 2D Ilustrado HD (128x128) estilo Avatar World / Toca Boca:
 * Proporcoes elegantes, cel-shading, roupas detalhadas, olhos expressivos, brilho no cabelo e mochilas.
 */
export function drawIllustratedAvatarFrame(
  ctx: CanvasRenderingContext2D,
  avatar: AvatarConfig,
  frame: 0 | 1 | 2,
  size = 128,
  dir: AvatarDir = 'down'
): void {
  const s = size / 128;
  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const bob = frame === 0 ? 0 : -2.2;
  const stepA = frame === 1 ? -5.5 : frame === 2 ? 5.5 : 0;
  const stepB = -stepA;
  const eyeStyle = avatar.eyeStyle || 'happy';
  const outfitStyle = avatar.outfitStyle || 'hoodie';
  const backpack = avatar.backpack || 'none';

  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2.6;

  // 1. Capa / Asas / Jetpack atras do corpo
  if (backpack === 'cape') {
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(40, 68 + bob);
    ctx.quadraticCurveTo(26, 98 + bob, 30, 114);
    ctx.lineTo(98, 114);
    ctx.quadraticCurveTo(102, 98 + bob, 88, 68 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (backpack === 'wings') {
    ctx.fillStyle = 'rgba(186, 230, 253, 0.85)';
    ctx.beginPath();
    ctx.ellipse(28, 78 + bob, 16, 11, -0.35, 0, Math.PI * 2);
    ctx.ellipse(100, 78 + bob, 16, 11, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (backpack === 'jetpack') {
    ctx.fillStyle = '#94A3B8';
    ctx.beginPath();
    ctx.roundRect(30, 68 + bob, 14, 28, 5);
    ctx.roundRect(84, 68 + bob, 14, 28, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.moveTo(33, 96 + bob); ctx.lineTo(37, 106 + (frame === 1 ? 3 : 0)); ctx.lineTo(41, 96 + bob);
    ctx.moveTo(87, 96 + bob); ctx.lineTo(91, 106 + (frame === 2 ? 3 : 0)); ctx.lineTo(95, 96 + bob);
    ctx.fill();
  }

  // 2. Pernas e Tenis estilosos
  const drawShoe = (x: number, y: number) => {
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.roundRect(x - 8, y - 13, 16, 13, 4);
    ctx.fill();
    ctx.stroke();
    // Tenis com sola branca
    ctx.fillStyle = avatar.outfitColor;
    ctx.beginPath();
    ctx.roundRect(x - 10, y - 3, 20, 10, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(x - 8, y + 3, 16, 3);
  };

  if (dir === 'left' || dir === 'right') {
    drawShoe(64 + stepA, 114);
    drawShoe(64 + stepB, 114);
  } else {
    drawShoe(52, 114 + stepA * 0.55);
    drawShoe(76, 114 + stepB * 0.55);
  }

  // 3. Corpo / Roupa estilizada
  ctx.fillStyle = outfitStyle === 'overalls' ? '#F8FAFC' : avatar.outfitColor;
  ctx.beginPath();
  ctx.roundRect(41, 68 + bob, 46, 36, 14);
  ctx.fill();
  ctx.stroke();

  if (outfitStyle === 'hoodie') {
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.beginPath();
    ctx.roundRect(49, 84 + bob, 30, 14, 6);
    ctx.fill();
    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(57, 72 + bob); ctx.lineTo(57, 81 + bob);
    ctx.moveTo(71, 72 + bob); ctx.lineTo(71, 81 + bob);
    ctx.stroke();
  } else if (outfitStyle === 'jacket') {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(62, 70 + bob, 4, 33);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(52, 76 + bob, 6, 4);
  } else if (outfitStyle === 'overalls') {
    ctx.fillStyle = avatar.outfitColor;
    ctx.beginPath();
    ctx.roundRect(43, 78 + bob, 42, 26, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(48, 69 + bob, 7, 12);
    ctx.fillRect(73, 69 + bob, 7, 12);
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(51.5, 81 + bob, 2.5, 0, Math.PI * 2);
    ctx.arc(76.5, 81 + bob, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Camiseta com estrela
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(64, 83 + bob, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2.6;

  // Bracos suaves
  const drawArm = (ax: number, ay: number) => {
    ctx.fillStyle = outfitStyle === 'overalls' ? '#F8FAFC' : avatar.outfitColor;
    ctx.beginPath();
    ctx.roundRect(ax - 6, ay, 12, 20, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = avatar.skin;
    ctx.beginPath();
    ctx.arc(ax, ay + 21, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };

  if (dir === 'down' || dir === 'up') {
    drawArm(35, 72 + bob + stepB * 0.5);
    drawArm(93, 72 + bob + stepA * 0.5);
  } else {
    drawArm(dir === 'left' ? 58 : 70, 72 + bob + stepA * 0.6);
  }

  // 4. Cabelo traseiro + Orelhas
  if (avatar.hairStyle === 'long' || avatar.hairStyle === 'curly') {
    ctx.fillStyle = avatar.hairColor;
    ctx.beginPath();
    ctx.roundRect(29, 30 + bob, 70, 50, 24);
    ctx.fill();
    ctx.stroke();
  }

  if (dir === 'down' || dir === 'up') {
    ctx.fillStyle = avatar.skin;
    ctx.beginPath();
    ctx.arc(36, 48 + bob, 6, 0, Math.PI * 2);
    ctx.arc(92, 48 + bob, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 5. Cabeca elegante estilo Avatar World
  ctx.fillStyle = avatar.skin;
  ctx.beginPath();
  ctx.roundRect(36, 20 + bob, 56, 52, 26);
  ctx.fill();
  ctx.stroke();

  // 6. Rosto expressivo
  if (dir !== 'up') {
    const ox = dir === 'left' ? -7 : dir === 'right' ? 7 : 0;

    // Bochechas coradas
    if (dir === 'down') {
      ctx.fillStyle = 'rgba(244, 114, 182, 0.36)';
      ctx.beginPath();
      ctx.ellipse(45, 55 + bob, 5.5, 3, 0, 0, Math.PI * 2);
      ctx.ellipse(83, 55 + bob, 5.5, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const drawExpressiveEye = (ex: number, isRight: boolean) => {
      // Sobrancelha
      ctx.strokeStyle = avatar.hairColor;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(ex - 5, 37 + bob);
      ctx.quadraticCurveTo(ex, 35 + bob, ex + 5, 37 + bob);
      ctx.stroke();

      if (eyeStyle === 'wink' && isRight) {
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(ex, 47 + bob, 5, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
        return;
      }

      if (eyeStyle === 'cool') {
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.ellipse(ex, 47 + bob, 5, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(ex - 2, 45 + bob, 2, 2);
        return;
      }

      // Olho grande com duplo brilho
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.ellipse(ex, 47 + bob, 5, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = eyeStyle === 'star' ? '#FDE047' : '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex - 1.6, 44.5 + bob, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex + 1.8, 49.5 + bob, 1.1, 0, Math.PI * 2);
      ctx.fill();
    };

    if (dir === 'down') {
      drawExpressiveEye(52, false);
      drawExpressiveEye(76, true);
      ctx.strokeStyle = '#7C2D12';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(64, 56 + bob, 5.5, 0.12 * Math.PI, 0.88 * Math.PI);
      ctx.stroke();
    } else {
      drawExpressiveEye(64 + ox * 1.6, false);
    }

    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.6;

    if (avatar.glasses) {
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.4;
      if (dir === 'down') {
        ctx.strokeRect(44, 40 + bob, 16, 13);
        ctx.strokeRect(68, 40 + bob, 16, 13);
        ctx.beginPath();
        ctx.moveTo(60, 46 + bob);
        ctx.lineTo(68, 46 + bob);
        ctx.stroke();
      } else {
        ctx.strokeRect(56 + ox * 1.5, 40 + bob, 15, 13);
      }
      ctx.lineWidth = 2.6;
    }
  }

  // 7. Cabelo em camadas + reflexo de brilho
  ctx.fillStyle = avatar.hairColor;
  if (dir === 'up') {
    ctx.beginPath();
    ctx.roundRect(35, 18 + bob, 58, 52, 26);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(64, 36 + bob, 29, Math.PI * 0.94, Math.PI * 2.06);
    if (avatar.hairStyle === 'spiky') {
      ctx.lineTo(86, 20 + bob);
      ctx.lineTo(74, 14 + bob);
      ctx.lineTo(64, 8 + bob);
      ctx.lineTo(52, 16 + bob);
      ctx.lineTo(40, 20 + bob);
    } else {
      ctx.quadraticCurveTo(64, 24 + bob, 35, 36 + bob);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Brilho curvo no cabelo
    ctx.strokeStyle = 'rgba(255,255,255,0.32)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(64, 32 + bob, 18, Math.PI * 1.2, Math.PI * 1.65);
    ctx.stroke();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.6;
  }

  if (avatar.hairStyle === 'ponytail') {
    ctx.fillStyle = avatar.hairColor;
    ctx.beginPath();
    ctx.arc(dir === 'left' ? 92 : dir === 'right' ? 36 : 90, 36 + bob, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 8. Chapeus & Fones Gamer
  if (avatar.hat === 'cap') {
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(64, 23 + bob, 23, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.roundRect(41, 19 + bob, 49, 8, 4);
    ctx.fill();
    ctx.stroke();
  } else if (avatar.hat === 'crown') {
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(44, 21 + bob);
    ctx.lineTo(46, 5 + bob);
    ctx.lineTo(56, 14 + bob);
    ctx.lineTo(64, 3 + bob);
    ctx.lineTo(72, 14 + bob);
    ctx.lineTo(82, 5 + bob);
    ctx.lineTo(84, 21 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(64, 15 + bob, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (avatar.hat === 'visor') {
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.roundRect(42, 38 + bob, 44, 14, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(46, 41 + bob, 14, 3);
  } else if (avatar.hat === 'star') {
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(64, 12 + bob, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (avatar.hat === 'headphones') {
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(64, 42 + bob, 31, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.6;
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.roundRect(28, 38 + bob, 10, 18, 4);
    ctx.roundRect(90, 38 + bob, 10, 18, 4);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}
