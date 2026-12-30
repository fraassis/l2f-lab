import Phaser from 'phaser';
import { AnimalType } from '../types';

function drawPixelGrid(
  scene: Phaser.Scene,
  key: string,
  grid: string[],
  palette: Record<string, string>,
  scale = 2
): void {
  if (scene.textures.exists(key)) return;
  const h = grid.length;
  const w = grid[0].length;
  const tex = scene.textures.createCanvas(key, w * scale, h * scale);
  if (!tex) return;
  const ctx = tex.getContext();

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ch = grid[y][x];
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
  tex.refresh();
}

export function registerPixelTextures(scene: Phaser.Scene, robotColor: string, animal: AnimalType): void {
  // Tiles 16x16 escalados 2x => 32x32
  drawPixelGrid(
    scene,
    'tile_grass',
    [
      'GGGGGGGGGGGGGGGG',
      'GGLGGGGGGGGGGGGG',
      'GGGGGGGGGDGGGGGG',
      'GGGGGGGGGGGGGGGG',
      'GGGDGGGGGGGGGGGG',
      'GGGGGGGGGGGLGGGG',
      'GGGGGGGGGGGGGGGG',
      'GGGGGLGGGGGGGGGG',
      'GGGGGGGGGGGGDGGG',
      'GGGGGGGGGGGGGGGG',
      'GGDGGGGGGGGGGGGG',
      'GGGGGGGGGGGGGGLG',
      'GGGGGGGGGGGGGGGG',
      'GGGGGGGDGGGGGGGG',
      'GGLGGGGGGGGGGGGG',
      'GGGGGGGGGGGGGGGG',
    ],
    { G: '#1E4631', L: '#295F42', D: '#163525' }
  );

  drawPixelGrid(
    scene,
    'tile_path',
    [
      'PPPPPPPPPPPPPPPP',
      'PPLPPPPPPPPPPPPP',
      'PPPPPPPPDPPPPPPP',
      'PPPPPPPPPPPPPPPP',
      'PPDPPPPPPPPPPPPP',
      'PPPPPPPPPPPLPPPP',
      'PPPPPPPPPPPPPPPP',
      'PPPPPLPPPPPPPPPP',
      'PPPPPPPPPPPPDPPP',
      'PPPPPPPPPPPPPPPP',
      'PPDPPPPPPPPPPPPP',
      'PPPPPPPPPPPPPLPP',
      'PPPPPPPPPPPPPPPP',
      'PPPPPPPDPPPPPPPP',
      'PPLPPPPPPPPPPPPP',
      'PPPPPPPPPPPPPPPP',
    ],
    { P: '#8D6E4B', L: '#A4835D', D: '#725638' }
  );

  drawPixelGrid(
    scene,
    'tile_water',
    [
      'WWWWWWWWWWWWWWWW',
      'WWLLWWWWWWWWWWWW',
      'WWWWWWWWWWLLWWWW',
      'WWWWWWWWWWWWWWWW',
      'WWWWWWDDWWWWWWWW',
      'WWWWWWWWWWWWWWWW',
      'WLLWWWWWWWWWWWWW',
      'WWWWWWWWLLWWWWWW',
      'WWWWWWWWWWWWWWWW',
      'WWWWDDWWWWWWWWWW',
      'WWWWWWWWWWWWLLWW',
      'WWWWWWWWWWWWWWWW',
      'WWWWWWWWDDWWWWWW',
      'WWLLWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWDDWW',
    ],
    { W: '#1D4ED8', L: '#60A5FA', D: '#1E3A8A' }
  );

  drawPixelGrid(
    scene,
    'tile_tree',
    [
      '....GGGGGGGG....',
      '..GGLLLLLLLLGG..',
      '.GLLLLGGGGLLLLG.',
      '.GLLGGGGGGGGLLG.',
      'GLLGGDDDDDDGGLLG',
      'GLLGGDDDDDDGGLLG',
      'GGGGGDDDDDDGGGGG',
      '.GGGGDDDDDDGGGG.',
      '..GGGDDDDDDGGG..',
      '.....TTTTTT.....',
      '.....TTTTTT.....',
      '.....TTDDTT.....',
      '.....TTDDTT.....',
      '.....TTDDTT.....',
      '....TTTTTTTT....',
      '................',
    ],
    { G: '#14532D', L: '#22C55E', D: '#0F3D21', T: '#78350F' }
  );

  drawPixelGrid(
    scene,
    'tile_wall',
    [
      'BBBBBBBBBBBBBBBB',
      'BLLLLLLLLLLLLLLB',
      'BDDDDDDDDDDDDDDB',
      'BBBBBBBBBBBBBBBB',
      'BBBBDBBBBBBBDBBB',
      'BBBBDBBBBBBBDBBB',
      'BBBBBBBBBBBBBBBB',
      'BDDDDDDDDDDDDDDB',
      'BBBBBBBBBBBBBBBB',
      'BBDBBBBBBBDBBBBB',
      'BBDBBBBBBBDBBBBB',
      'BBBBBBBBBBBBBBBB',
      'BLLLLLLLLLLLLLLB',
      'BDDDDDDDDDDDDDDB',
      'BBBBBBBBBBBBBBBB',
      'DDDDDDDDDDDDDDDD',
    ],
    { B: '#334155', L: '#475569', D: '#1E293B' }
  );

  drawPixelGrid(
    scene,
    'tile_floor',
    [
      'FFFFFFFFFFFFFFFF',
      'FLLLLLLLLLLLLLLF',
      'FLFFFFFFFFFFFFDF',
      'FLFFFFFFFFFFFFDF',
      'FLFFFFFFFFFFFFDF',
      'FLFFFFFFFFFFFFDF',
      'FLFFFFFFFFFFFFDF',
      'FLFFFFFFFFFFFFDF',
      'FLFFFFFFFFFFFFDF',
      'FLFFFFFFFFFFFFDF',
      'FLFFFFFFFFFFFFDF',
      'FLFFFFFFFFFFFFDF',
      'FLFFFFFFFFFFFFDF',
      'FLFFFFFFFFFFFFDF',
      'FDDDDDDDDDDDDDDF',
      'FFFFFFFFFFFFFFFF',
    ],
    { F: '#1E293B', L: '#334155', D: '#0F172A' }
  );

  drawPixelGrid(
    scene,
    'tile_bridge',
    [
      'RRRRRRRRRRRRRRRR',
      'BBBBBBBBBBBBBBBB',
      'BLBBBBBBBBBBBBDB',
      'BBBBBBBBBBBBBBBB',
      'BLBBBBBBBBBBBBDB',
      'BBBBBBBBBBBBBBBB',
      'BLBBBBBBBBBBBBDB',
      'BBBBBBBBBBBBBBBB',
      'BLBBBBBBBBBBBBDB',
      'BBBBBBBBBBBBBBBB',
      'BLBBBBBBBBBBBBDB',
      'BBBBBBBBBBBBBBBB',
      'BLBBBBBBBBBBBBDB',
      'BBBBBBBBBBBBBBBB',
      'BBBBBBBBBBBBBBBB',
      'RRRRRRRRRRRRRRRR',
    ],
    { R: '#78350F', B: '#B45309', L: '#D97706', D: '#92400E' }
  );

  // Personagem Explorador (2 frames de caminhada)
  const heroPalette = {
    O: '#0B1120',
    H: '#7C2D12',
    S: '#FDBA74',
    E: '#0F172A',
    C: robotColor,
    P: '#1E3A8A',
    B: '#F8FAFC',
  };

  drawPixelGrid(
    scene,
    'hero_0',
    [
      '.....OOOOOO.....',
      '....OHHHHHHO....',
      '...OHHHHHHHHO...',
      '...OSSSSSSSSO...',
      '...OSEOSSESO....',
      '...OSSSSSSSSO...',
      '....OOOOOOOO....',
      '...OCCCCCCCCO...',
      '..OCCCBCCBCCC...',
      '..OCCCCCCCCCCO..',
      '...OCCCCCCCCO...',
      '....OPPPPPPO....',
      '....OPO..OPO....',
      '....OPO..OPO....',
      '....OBO..OBO....',
      '....OOO..OOO....',
    ],
    heroPalette
  );

  drawPixelGrid(
    scene,
    'hero_1',
    [
      '.....OOOOOO.....',
      '....OHHHHHHO....',
      '...OHHHHHHHHO...',
      '...OSSSSSSSSO...',
      '...OSEOSSESO....',
      '...OSSSSSSSSO...',
      '....OOOOOOOO....',
      '...OCCCCCCCCO...',
      '..OCCCBCCBCCC...',
      '..OCCCCCCCCCCO..',
      '...OCCCCCCCCO...',
      '....OPPPPPPO....',
      '...OPO....OPO...',
      '...OBO....OBO...',
      '...OOO....OOO...',
      '................',
    ],
    heroPalette
  );

  // NPC Mestre / Pai da Oficina
  drawPixelGrid(
    scene,
    'npc_master',
    [
      '.....OOOOOO.....',
      '....OCCCCCCCO...',
      '...OCCCCCCCCCO..',
      '...OSSSSSSSSO...',
      '...OSEOSSESO....',
      '...OSSSSSSSSO...',
      '....OCCCCCCCO...',
      '...OWWWWWWWWO...',
      '..OWWWWWWWWWWO..',
      '..OWWCCCCCCWWO..',
      '...OWWWWWWWWO...',
      '....OOOOOOOO....',
      '....OEO..OEO....',
      '....OEO..OEO....',
      '....OOO..OOO....',
      '................',
    ],
    { O: '#0B1120', C: '#F59E0B', S: '#FDBA74', E: '#1E293B', W: '#E2E8F0' }
  );

  // Save Point (estilo Chrono Trigger)
  drawPixelGrid(
    scene,
    'obj_save',
    [
      '.......YY.......',
      '......YAAY......',
      '.....YAAAAY.....',
      '....YAAWWAAY....',
      '...YAAWWWWAAY...',
      '..YAAWWCCWWAAY..',
      '..YAAWWCCWWAAY..',
      '...YAAWWWWAAY...',
      '....YAAWWAAY....',
      '.....YAAAAY.....',
      '......YAAY......',
      '.......YY.......',
      '................',
      '..CCCCCCCCCCCC..',
      '.CCCCCCCCCCCCCC.',
      '................',
    ],
    { Y: '#F59E0B', A: '#FDE047', W: '#FFFFFF', C: '#38BDF8' }
  );

  // Bau / Artigo Tecnologico
  drawPixelGrid(
    scene,
    'obj_chest',
    [
      '................',
      '..OOOOOOOOOOOO..',
      '.OYYYYYYYYYYYYO.',
      '.OYBBBBBBBBBBYO.',
      '.OYYYYYOOYYYYYO.',
      '.OYYYYYWWYYYYYO.',
      '.OOOOOOOOOOOOOO.',
      '.OBBBBBBBBBBBBO.',
      '.OBBBBBBBBBBBBO.',
      '.OBBBBBBBBBBBBO.',
      '.OOOOOOOOOOOOOO.',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    { O: '#0B1120', Y: '#F59E0B', B: '#92400E', W: '#FFFFFF' }
  );

  // Terminal / Painel
  drawPixelGrid(
    scene,
    'obj_terminal',
    [
      '..OOOOOOOOOOOO..',
      '.OSSSSSSSSSSSSO.',
      '.OSCCCCCCCCCCSO.',
      '.OSCGGGGGGGGCSO.',
      '.OSCGCCCCCCCGSO.',
      '.OSCCCCCCCCCCSO.',
      '.OSSSSSSSSSSSSO.',
      '..OOOOOOOOOOOO..',
      '.....OSSSSO.....',
      '....OSSSSSSO....',
      '...OSSSSSSSSO...',
      '...OOOOOOOOOO...',
      '................',
      '................',
      '................',
      '................',
    ],
    { O: '#0B1120', S: '#475569', C: '#0F172A', G: '#38BDF8' }
  );

  // Sprite do Animal Robotico (adaptado por tipo)
  const animalColors: Record<AnimalType, { M: string; D: string }> = {
    dog: { M: '#D97706', D: '#92400E' },
    cat: { M: '#94A3B8', D: '#475569' },
    mouse: { M: '#CBD5E1', D: '#64748B' },
    frog: { M: '#22C55E', D: '#15803D' },
    bird: { M: '#38BDF8', D: '#0284C7' },
  };
  const ac = animalColors[animal] ?? animalColors.dog;

  drawPixelGrid(
    scene,
    'animal_bot',
    [
      '..OO........OO..',
      '.OMMO......OMMO.',
      '.OMMOOOOOOOOOMMO',
      '.OMMMMMMMMMMMMO.',
      '.OMMEEOMMMMEEMO.',
      '.OMMMMMMMMMMMMO.',
      '..OMMMCCCCMMMO..',
      '...OOOOOOOOOO...',
      '..OMMMMMMMMMMO..',
      '.OMMMCCCCCCMMMO.',
      '.OMMMMMMMMMMMMO.',
      '..OMMO....OMMO..',
      '..ODDO....ODDO..',
      '..OOOO....OOOO..',
      '................',
      '................',
    ],
    { O: '#0B1120', M: ac.M, D: ac.D, E: '#FDE047', C: robotColor }
  );

  // Particula 4x4 e Balao de Interacao (!)
  drawPixelGrid(
    scene,
    'fx_spark',
    [
      'WWWW',
      'WWWW',
      'WWWW',
      'WWWW',
    ],
    { W: '#FFFFFF' },
    1
  );

  drawPixelGrid(
    scene,
    'ui_alert',
    [
      '..OOOOOOOOOO..',
      '.OWWWWWWWWWWO.',
      '.OWWWWOOOWWWO.',
      '.OWWWWOOOWWWO.',
      '.OWWWWOOOWWWO.',
      '.OWWWWOOOWWWO.',
      '.OWWWWWWWWWWO.',
      '.OWWWWOOOWWWO.',
      '.OWWWWWWWWWWO.',
      '..OOOOOOOOOO..',
      '.....OYYO.....',
      '......OO......',
    ],
    { O: '#0B1120', W: '#FEF08A', Y: '#F59E0B' },
    2
  );
}
