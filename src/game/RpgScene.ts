import Phaser from 'phaser';
import { AnimalType, AvatarConfig } from '../types';
import { AvatarDir } from './avatarPainter';
import { MAP_COLS, MAP_ROWS, TILE_SIZE, TileId, buildWorldMap, isTileSolid } from './mapData';
import { registerPixelTextures } from './pixelSprites';

export interface RpgInteractEvent {
  id: 'master' | 'save_point' | 'chest_energy' | 'animal_bot' | 'bridge_panel' | 'logic_terminal' | 'pixel_terminal';
  label: string;
}

export interface RpgSceneConfig {
  robotColor: string;
  animalType: AnimalType;
  avatar: AvatarConfig;
  bridgeOpen: boolean;
  animalAwake: boolean;
  onInteract: (ev: RpgInteractEvent) => void;
  onNearbyChange: (ev: RpgInteractEvent | null) => void;
}

interface WorldObject {
  id: RpgInteractEvent['id'];
  label: string;
  col: number;
  row: number;
  sprite?: Phaser.GameObjects.Sprite;
}

export class RpgScene extends Phaser.Scene {
  private cfg: RpgSceneConfig;
  private grid: TileId[][] = [];
  private bridgeTiles: Phaser.GameObjects.Image[] = [];
  private player!: Phaser.GameObjects.Sprite;
  private follower!: Phaser.GameObjects.Sprite;
  private trail: { x: number; y: number }[] = [];
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: Record<string, Phaser.Input.Keyboard.Key>;
  private touchDir: { x: number; y: number } = { x: 0, y: 0 };
  private interactables: WorldObject[] = [];
  private currentNearby: RpgInteractEvent | null = null;
  private alertIcon!: Phaser.GameObjects.Sprite;
  private sparkEmitter?: Phaser.GameObjects.Particles.ParticleEmitter;
  private walkTick = 0;
  private facing: AvatarDir = 'down';

  constructor(cfg: RpgSceneConfig) {
    super('RpgScene');
    this.cfg = cfg;
  }

  public setTouchDir(dx: number, dy: number): void {
    this.touchDir = { x: dx, y: dy };
  }

  public triggerInteract(): void {
    if (this.currentNearby) {
      this.cfg.onInteract(this.currentNearby);
    }
  }

  public updateWorldState(bridgeOpen: boolean, animalAwake: boolean): void {
    const prevBridge = this.cfg.bridgeOpen;
    this.cfg.bridgeOpen = bridgeOpen;
    this.cfg.animalAwake = animalAwake;

    if (!prevBridge && bridgeOpen && this.scene.isActive()) {
      this.grid = buildWorldMap(true);
      this.bridgeTiles.forEach((t) => t.destroy());
      this.bridgeTiles = [];
      const bridgeCoords: [number, number][] = [
        [11, 19], [11, 20], [12, 19], [12, 20],
      ];
      bridgeCoords.forEach(([r, c]) => {
        const img = this.add.image(c * TILE_SIZE + 16, r * TILE_SIZE + 16, 'tile_bridge');
        img.setDepth(1);
        this.bridgeTiles.push(img);
      });
    }

    if (this.follower) {
      this.follower.setAlpha(animalAwake ? 1 : 0.72);
    }
    if (this.sparkEmitter) {
      this.sparkEmitter.emitting = !animalAwake;
    }
  }

  create(): void {
    registerPixelTextures(this, this.cfg.robotColor, this.cfg.animalType, this.cfg.avatar);

    this.grid = buildWorldMap(this.cfg.bridgeOpen);
    const tileKeyMap: Record<TileId, string> = {
      0: 'tile_grass',
      1: 'tile_path',
      2: 'tile_water',
      3: 'tile_tree',
      4: 'tile_wall',
      5: 'tile_floor',
      6: 'tile_bridge',
    };

    for (let r = 0; r < MAP_ROWS; r++) {
      for (let c = 0; c < MAP_COLS; c++) {
        const tid = this.grid[r][c];
        const x = c * TILE_SIZE + 16;
        const y = r * TILE_SIZE + 16;
        if (tid === 3) {
          this.add.image(x, y, 'tile_grass').setDepth(0);
          this.add.image(x, y, 'tile_tree').setDepth(2);
        } else if (tid === 6) {
          this.add.image(x, y, 'tile_water').setDepth(0);
          const br = this.add.image(x, y, 'tile_bridge').setDepth(1);
          this.bridgeTiles.push(br);
        } else {
          this.add.image(x, y, tileKeyMap[tid]).setDepth(0);
        }
      }
    }

    // Objetos e NPCs do mundo RPG
    const defs: { id: RpgInteractEvent['id']; label: string; col: number; row: number; tex: string }[] = [
      { id: 'master', label: 'Falar com Mestre', col: 4, row: 5, tex: 'npc_master' },
      { id: 'save_point', label: 'Ponto de Salvamento (Save Point)', col: 7, row: 5, tex: 'obj_save' },
      { id: 'chest_energy', label: 'Baú: Célula de Energia', col: 3, row: 7, tex: 'obj_chest' },
      { id: 'bridge_panel', label: 'Painel da Ponte (0/1)', col: 18, row: 11, tex: 'obj_terminal' },
      { id: 'logic_terminal', label: 'Terminal Lógico', col: 25, row: 8, tex: 'obj_terminal' },
      { id: 'pixel_terminal', label: 'Fábrica de Pixels', col: 25, row: 14, tex: 'obj_chest' },
    ];

    this.interactables = defs.map((d) => {
      const sp = this.add.sprite(d.col * TILE_SIZE + 16, d.row * TILE_SIZE + 16, d.tex).setDepth(3);
      if (d.id === 'save_point') {
        this.tweens.add({ targets: sp, alpha: 0.65, duration: 700, yoyo: true, repeat: -1 });
      }
      return { id: d.id, label: d.label, col: d.col, row: d.row, sprite: sp };
    });

    // Animal Robotico na clareira (ou seguindo o jogador se ja acordado)
    const botStartX = 13 * TILE_SIZE + 16;
    const botStartY = 5 * TILE_SIZE + 16;
    this.follower = this.add.sprite(botStartX, botStartY, 'animal_bot').setDepth(4);
    this.follower.setAlpha(this.cfg.animalAwake ? 1 : 0.72);
    this.interactables.push({
      id: 'animal_bot',
      label: 'Examinar Animal Robótico',
      col: 13,
      row: 5,
      sprite: this.follower,
    });

    // Jogador inicia na Oficina
    this.player = this.add.sprite(5 * TILE_SIZE + 16, 7 * TILE_SIZE + 16, 'hero_down_0').setDepth(500);
    this.trail = [{ x: this.player.x, y: this.player.y }];

    // Particulas de faisca no animal robotico enquanto desativado
    this.sparkEmitter = this.add.particles(botStartX, botStartY, 'fx_spark', {
      speed: { min: 18, max: 45 },
      lifespan: 450,
      scale: { start: 1.4, end: 0 },
      tint: [0xfde047, 0x38bdf8],
      frequency: 260,
      emitting: !this.cfg.animalAwake,
    }).setDepth(900);

    // Balao flutuante (!) sobre objeto proximo
    this.alertIcon = this.add.sprite(0, 0, 'ui_alert').setDepth(950).setVisible(false);
    this.tweens.add({
      targets: this.alertIcon,
      y: '+=5',
      duration: 380,
      yoyo: true,
      repeat: -1,
    });

    // Camera seguindo o jogador suavemente
    this.cameras.main.setBounds(0, 0, MAP_COLS * TILE_SIZE, MAP_ROWS * TILE_SIZE);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);

    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        w: this.input.keyboard.addKey('W'),
        a: this.input.keyboard.addKey('A'),
        s: this.input.keyboard.addKey('S'),
        d: this.input.keyboard.addKey('D'),
        space: this.input.keyboard.addKey('SPACE'),
        enter: this.input.keyboard.addKey('ENTER'),
      };
      this.wasd.space.on('down', () => this.triggerInteract());
      this.wasd.enter.on('down', () => this.triggerInteract());
    }
  }

  private canWalkTo(nx: number, ny: number): boolean {
    const margin = 10;
    const points = [
      [nx - margin, ny - margin],
      [nx + margin, ny - margin],
      [nx - margin, ny + margin],
      [nx + margin, ny + margin],
    ];
    for (const [px, py] of points) {
      const c = Math.floor(px / TILE_SIZE);
      const r = Math.floor(py / TILE_SIZE);
      if (r < 0 || r >= MAP_ROWS || c < 0 || c >= MAP_COLS) return false;
      if (isTileSolid(this.grid[r][c])) return false;
    }
    return true;
  }

  update(_time: number, delta: number): void {
    if (!this.player) return;

    let vx = this.touchDir.x;
    let vy = this.touchDir.y;

    if (this.cursors) {
      if (this.cursors.left.isDown || this.wasd?.a.isDown) vx = -1;
      else if (this.cursors.right.isDown || this.wasd?.d.isDown) vx = 1;
      if (this.cursors.up.isDown || this.wasd?.w.isDown) vy = -1;
      else if (this.cursors.down.isDown || this.wasd?.s.isDown) vy = 1;
    }

    const speed = (155 * delta) / 1000;
    let moved = false;

    if (Math.abs(vx) > Math.abs(vy)) {
      if (vx < -0.1) this.facing = 'left';
      else if (vx > 0.1) this.facing = 'right';
    } else if (Math.abs(vy) > 0.1) {
      if (vy < -0.1) this.facing = 'up';
      else if (vy > 0.1) this.facing = 'down';
    }

    if (vx !== 0) {
      const nx = this.player.x + vx * speed;
      if (this.canWalkTo(nx, this.player.y)) {
        this.player.x = nx;
        moved = true;
      }
    }

    if (vy !== 0) {
      const ny = this.player.y + vy * speed;
      if (this.canWalkTo(this.player.x, ny)) {
        this.player.y = ny;
        moved = true;
      }
    }

    if (moved) {
      this.walkTick += delta;
      const frame = Math.floor(this.walkTick / 160) % 2;
      this.player.setTexture(`hero_${this.facing}_${frame}`);
      this.trail.unshift({ x: this.player.x, y: this.player.y });
      if (this.trail.length > 22) this.trail.pop();
    } else {
      this.player.setTexture(`hero_${this.facing}_0`);
    }

    // Seguidor (Chrono Trigger style!) quando acordado
    if (this.cfg.animalAwake && this.trail.length > 14) {
      const target = this.trail[this.trail.length - 1];
      this.follower.x = Phaser.Math.Linear(this.follower.x, target.x, 0.16);
      this.follower.y = Phaser.Math.Linear(this.follower.y, target.y, 0.16);
      const botObj = this.interactables.find((i) => i.id === 'animal_bot');
      if (botObj) {
        botObj.col = Math.floor(this.follower.x / TILE_SIZE);
        botObj.row = Math.floor(this.follower.y / TILE_SIZE);
      }
    }

    // Y-sort simples de profundidade
    this.player.setDepth(this.player.y);
    if (this.follower) this.follower.setDepth(this.follower.y);

    // Checar objeto proximo para interacao
    let found: RpgInteractEvent | null = null;
    let foundPos: { x: number; y: number } | null = null;
    for (const obj of this.interactables) {
      if (obj.id === 'animal_bot' && this.cfg.animalAwake) continue;
      const ox = obj.col * TILE_SIZE + 16;
      const oy = obj.row * TILE_SIZE + 16;
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, ox, oy) < 42) {
        found = { id: obj.id, label: obj.label };
        foundPos = { x: ox, y: oy };
        break;
      }
    }

    if (foundPos && this.alertIcon) {
      this.alertIcon.setPosition(foundPos.x, foundPos.y - 26).setVisible(true);
    } else if (this.alertIcon) {
      this.alertIcon.setVisible(false);
    }

    if (found?.id !== this.currentNearby?.id) {
      this.currentNearby = found;
      this.cfg.onNearbyChange(found);
    }
  }
}
