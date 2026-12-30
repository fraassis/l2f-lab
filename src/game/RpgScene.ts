import Phaser from 'phaser';
import { AnimalType, AvatarConfig } from '../types';
import { AvatarDir } from './avatarPainter';
import { MAP_COLS, MAP_ROWS, TILE_SIZE, TileId, buildWorldMap, isTileSolid } from './mapData';
import { registerPixelTextures } from './pixelSprites';
import { registerCharacterTextures } from './characterAdapter';

export interface RpgInteractEvent {
  id:
    | 'master'
    | 'save_point'
    | 'chest_energy'
    | 'animal_bot'
    | 'bridge_panel'
    | 'logic_terminal'
    | 'pixel_terminal'
    | 'sub_gear'
    | 'sub_cable'
    | 'sub_bolt'
    | 'sub_disk';
  label: string;
}

export interface RemotePlayerState {
  name: string;
  x: number;
  y: number;
  dir: AvatarDir;
  moving: boolean;
  avatar?: AvatarConfig;
}

export interface RpgSceneConfig {
  robotColor: string;
  animalType: AnimalType;
  avatar: AvatarConfig;
  bridgeOpen: boolean;
  animalAwake: boolean;
  collectedSubs: string[];
  onInteract: (ev: RpgInteractEvent) => void;
  onNearbyChange: (ev: RpgInteractEvent | null) => void;
  onMoveEmit?: (st: { x: number; y: number; dir: AvatarDir; moving: boolean }) => void;
}

interface WorldObject {
  id: RpgInteractEvent['id'];
  label: string;
  col: number;
  row: number;
  sprite?: Phaser.GameObjects.Sprite;
}

const SL_BASE = '/assets/Sprout%20Lands%20-%20Sprites%20-%20Basic%20pack';

export class RpgScene extends Phaser.Scene {
  private cfg: RpgSceneConfig;
  private grid: TileId[][] = [];
  private bridgeSprites: Phaser.GameObjects.Sprite[] = [];
  private gateSprite?: Phaser.GameObjects.Image;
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
  private facing: AvatarDir = 'down';
  private lastEmitTime = 0;
  private wasMoving = false;
  private remoteSprite?: Phaser.GameObjects.Sprite;
  private remoteLabel?: Phaser.GameObjects.Text;
  private remoteTarget?: RemotePlayerState | null;
  private remoteAvatarKey = '';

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

  public updateWorldState(bridgeOpen: boolean, animalAwake: boolean, collectedSubs: string[] = []): void {
    const prevBridge = this.cfg.bridgeOpen;
    this.cfg.bridgeOpen = bridgeOpen;
    this.cfg.animalAwake = animalAwake;
    this.cfg.collectedSubs = collectedSubs;

    const gateOpen = animalAwake || collectedSubs.length > 0;
    if (this.scene?.isActive()) {
      this.grid = buildWorldMap(bridgeOpen, gateOpen);
      if (gateOpen && this.gateSprite) {
        this.gateSprite.destroy();
        this.gateSprite = undefined;
      }
      // Esconder sub-itens ja coletados
      this.interactables.forEach((obj) => {
        if (obj.id.startsWith('sub_') && collectedSubs.includes(obj.id)) {
          obj.sprite?.setVisible(false);
        }
      });
    }

    if (!prevBridge && bridgeOpen && this.scene?.isActive()) {
      this.spawnBridgeSprites();
    }

    if (this.follower) {
      this.follower.setAlpha(animalAwake ? 1 : 0.78);
    }
    if (this.sparkEmitter) {
      this.sparkEmitter.emitting = !animalAwake;
    }
  }

  public updateRemotePlayer(data: RemotePlayerState | null): void {
    this.remoteTarget = data;
    if (!this.scene?.isActive()) return;

    if (!data) {
      this.remoteSprite?.setVisible(false);
      this.remoteLabel?.setVisible(false);
      return;
    }

    const avKey = JSON.stringify(data.avatar || this.cfg.avatar);
    if (avKey !== this.remoteAvatarKey) {
      this.remoteAvatarKey = avKey;
      registerCharacterTextures(this, data.avatar || this.cfg.avatar, 'pixel_hd', 'peer');
      this.ensureWalkAnims('peer');
    }

    if (!this.remoteSprite) {
      this.remoteSprite = this.add.sprite(data.x, data.y, 'peer_down_0').setScale(0.85).setDepth(data.y);
      this.remoteLabel = this.add
        .text(data.x, data.y - 16, data.name, {
          fontFamily: '"IBM Plex Mono", monospace',
          fontSize: '8px',
          color: '#FDE047',
          backgroundColor: 'rgba(10,13,18,0.75)',
          padding: { x: 3, y: 1 },
        })
        .setOrigin(0.5, 1)
        .setDepth(960);
    } else {
      this.remoteSprite.setVisible(true);
      this.remoteLabel?.setText(data.name).setVisible(true);
    }
  }

  public showEmote(target: 'local' | 'remote', emoji: string): void {
    if (!this.scene?.isActive()) return;
    const sp = target === 'local' ? this.player : this.remoteSprite;
    if (!sp || !sp.visible) return;
    const txt = this.add.text(sp.x, sp.y - 18, emoji, { fontSize: '14px' }).setOrigin(0.5).setDepth(990);
    this.tweens.add({
      targets: txt,
      y: sp.y - 34,
      alpha: 0,
      duration: 1200,
      onComplete: () => txt.destroy(),
    });
  }

  preload(): void {
    this.load.spritesheet('sl_water', `${SL_BASE}/Tilesets/Water.png`, {
      frameWidth: 16,
      frameHeight: 16,
    });
    this.load.spritesheet('sl_grass', `${SL_BASE}/Tilesets/Grass.png`, {
      frameWidth: 16,
      frameHeight: 16,
    });
    this.load.spritesheet('sl_dirt', `${SL_BASE}/Tilesets/Tilled_Dirt.png`, {
      frameWidth: 16,
      frameHeight: 16,
    });
    this.load.spritesheet('sl_walls', `${SL_BASE}/Tilesets/Wooden_House_Walls_Tilset.png`, {
      frameWidth: 16,
      frameHeight: 16,
    });
    this.load.spritesheet('sl_chest', `${SL_BASE}/Objects/Chest.png`, {
      frameWidth: 48,
      frameHeight: 48,
    });
    this.load.spritesheet('sl_bridge', `${SL_BASE}/Objects/Wood_Bridge.png`, {
      frameWidth: 16,
      frameHeight: 16,
    });
    this.load.spritesheet('sl_biom', `${SL_BASE}/Objects/Basic_Grass_Biom_things.png`, {
      frameWidth: 16,
      frameHeight: 16,
    });
    this.load.spritesheet('sl_chicken', `${SL_BASE}/Characters/Free%20Chicken%20Sprites.png`, {
      frameWidth: 16,
      frameHeight: 16,
    });
  }

  private spawnBridgeSprites(): void {
    this.bridgeSprites.forEach((s) => s.destroy());
    this.bridgeSprites = [];
    const bridgeCoords: [number, number][] = [
      [11, 19], [11, 20], [12, 19], [12, 20],
    ];
    bridgeCoords.forEach(([r, c]) => {
      const sp = this.add.sprite(c * TILE_SIZE + 8, r * TILE_SIZE + 8, 'sl_bridge', 1).setDepth(2);
      this.bridgeSprites.push(sp);
    });
  }

  private ensureAnimations(): void {
    if (!this.anims.exists('sl_water_anim')) {
      this.anims.create({
        key: 'sl_water_anim',
        frames: this.anims.generateFrameNumbers('sl_water', { start: 0, end: 3 }),
        frameRate: 4,
        repeat: -1,
      });
    }
    if (!this.anims.exists('sl_chicken_anim')) {
      this.anims.create({
        key: 'sl_chicken_anim',
        frames: this.anims.generateFrameNumbers('sl_chicken', { start: 0, end: 3 }),
        frameRate: 4,
        repeat: -1,
      });
    }

    this.ensureWalkAnims('hero');
  }

  private ensureWalkAnims(prefix: string): void {
    const dirs: AvatarDir[] = ['down', 'up', 'left', 'right'];

    dirs.forEach((dir) => {
      const animKey = `${prefix}_walk_${dir}`;
      if (this.anims.exists(animKey)) {
        this.anims.remove(animKey);
      }
      this.anims.create({
        key: animKey,
        frames: [
          { key: `${prefix}_${dir}_1` },
          { key: `${prefix}_${dir}_0` },
          { key: `${prefix}_${dir}_2` },
          { key: `${prefix}_${dir}_0` },
        ],
        frameRate: 8,
        repeat: -1,
      });
    });
  }

  create(): void {
    registerPixelTextures(this, this.cfg.robotColor, this.cfg.animalType, this.cfg.avatar);
    registerCharacterTextures(this, this.cfg.avatar, 'pixel_hd');
    this.ensureAnimations();

    const gateOpen = this.cfg.animalAwake || this.cfg.collectedSubs.length > 0;
    this.grid = buildWorldMap(this.cfg.bridgeOpen, gateOpen);

    // Grass.png e 11x7 (11 colunas). Linha 1 col 1 = frame 12 (grama base), linha 5 = flores/detalhes
    // Tilled_Dirt.png e 11x7. Frame 12 = terra base
    // Wooden_House_Walls_Tilset.png e 5x3. Frame 6 = parede madeira, Frame 1 = piso/topo
    for (let r = 0; r < MAP_ROWS; r++) {
      for (let c = 0; c < MAP_COLS; c++) {
        const tid = this.grid[r][c];
        const x = c * TILE_SIZE + 8;
        const y = r * TILE_SIZE + 8;

        if (tid === 2 || tid === 6) {
          const water = this.add.sprite(x, y, 'sl_water', 0).setDepth(0);
          water.play('sl_water_anim');
        } else if (tid === 1) {
          this.add.image(x, y, 'sl_dirt', 12).setDepth(0);
        } else if (tid === 4) {
          if (r === 9 && c === 5) {
            this.add.image(x, y, 'sl_dirt', 12).setDepth(0);
            this.gateSprite = this.add.image(x, y, 'sl_walls', 6).setTint(0xf59e0b).setDepth(y);
          } else {
            this.add.image(x, y, 'sl_walls', 6).setDepth(y);
          }
        } else if (tid === 5) {
          this.add.image(x, y, 'sl_walls', 1).setDepth(0);
        } else {
          const decorRoll = (r * 7 + c * 13) % 19;
          const grassFrame = decorRoll === 0 ? 55 : decorRoll === 1 ? 56 : decorRoll === 2 ? 60 : 12;
          this.add.image(x, y, 'sl_grass', grassFrame).setDepth(0);

          if (tid === 3) {
            // Arvore do Sprout Lands (Basic_Grass_Biom_things e 9x5)
            this.add.image(x, y - 6, 'sl_biom', 0).setDepth(y);
          }
        }
      }
    }

    if (this.cfg.bridgeOpen) {
      this.spawnBridgeSprites();
    }

    // Galinha animada passeando perto da clareira para dar vida ao mapa
    const chicken = this.add.sprite(15 * TILE_SIZE + 8, 8 * TILE_SIZE + 8, 'sl_chicken', 0).setDepth(136);
    chicken.play('sl_chicken_anim');

    // Sucatas de robos decorando a Oficina Mecanica
    const scrapCoords: [number, number][] = [
      [3, 4], [7, 8], [4, 8], [6, 4],
    ];
    scrapCoords.forEach(([c, r]) => {
      this.add.image(c * TILE_SIZE + 8, r * TILE_SIZE + 8, 'obj_scrap').setScale(0.6).setDepth(r * TILE_SIZE + 8);
    });

    // Objetos, NPCs e Sub-itens colecionaveis do mundo RPG
    const defs: { id: RpgInteractEvent['id']; label: string; col: number; row: number; tex: string; frame?: number; scale?: number }[] = [
      { id: 'master', label: 'Falar com Mestre', col: 4, row: 5, tex: 'npc_master', scale: 0.72 },
      { id: 'save_point', label: 'Ponto de Salvamento (Save Point)', col: 7, row: 5, tex: 'obj_save', scale: 0.65 },
      { id: 'chest_energy', label: 'Baú: Célula de Energia', col: 3, row: 7, tex: 'sl_chest', frame: this.cfg.animalAwake ? 4 : 0, scale: 0.85 },
      { id: 'bridge_panel', label: 'Painel da Ponte (0/1)', col: 18, row: 11, tex: 'obj_terminal', scale: 0.65 },
      { id: 'logic_terminal', label: 'Terminal Lógico', col: 25, row: 8, tex: 'obj_terminal', scale: 0.65 },
      { id: 'pixel_terminal', label: 'Fábrica de Pixels', col: 25, row: 14, tex: 'sl_chest', frame: 0, scale: 0.85 },
      { id: 'sub_gear', label: 'Sucata: Engrenagem (+25 ★)', col: 3, row: 5, tex: 'obj_subitem', scale: 0.8 },
      { id: 'sub_cable', label: 'Sucata: Cabo de Cobre (+25 ★)', col: 13, row: 5, tex: 'obj_subitem', scale: 0.8 },
      { id: 'sub_bolt', label: 'Sucata: Parafuso (+25 ★)', col: 10, row: 12, tex: 'obj_subitem', scale: 0.8 },
      { id: 'sub_disk', label: 'Item Raro: Disquete (+25 ★)', col: 26, row: 11, tex: 'obj_subitem', scale: 0.8 },
    ];

    this.interactables = defs.map((d) => {
      const sp = this.add.sprite(d.col * TILE_SIZE + 8, d.row * TILE_SIZE + 8, d.tex, d.frame ?? 0);
      sp.setDepth(d.row * TILE_SIZE + 8);
      if (d.scale) sp.setScale(d.scale);
      if (d.id === 'save_point' || d.id.startsWith('sub_')) {
        this.tweens.add({ targets: sp, alpha: 0.55, duration: 700, yoyo: true, repeat: -1 });
      }
      if (d.id.startsWith('sub_') && this.cfg.collectedSubs.includes(d.id)) {
        sp.setVisible(false);
      }
      return { id: d.id, label: d.label, col: d.col, row: d.row, sprite: sp };
    });

    // Animal Robotico encontrado entre as sucatas dentro da Oficina!
    const botStartX = 6 * TILE_SIZE + 8;
    const botStartY = 7 * TILE_SIZE + 8;
    this.follower = this.add.sprite(botStartX, botStartY, 'animal_bot').setScale(0.8).setDepth(botStartY);
    this.follower.setAlpha(this.cfg.animalAwake ? 1 : 0.78);
    this.interactables.push({
      id: 'animal_bot',
      label: 'Examinar Robô na Sucata',
      col: 6,
      row: 7,
      sprite: this.follower,
    });

    // Jogador com Avatar Customizado HD (presenca maior no mundo!)
    this.player = this.add.sprite(5 * TILE_SIZE + 8, 7 * TILE_SIZE + 8, 'hero_down_0').setScale(0.85).setDepth(500);
    this.trail = [{ x: this.player.x, y: this.player.y }];

    // Particulas de faisca no animal robotico enquanto desativado
    this.sparkEmitter = this.add.particles(botStartX, botStartY, 'fx_spark', {
      speed: { min: 10, max: 28 },
      lifespan: 420,
      scale: { start: 0.9, end: 0 },
      tint: [0xfde047, 0x38bdf8],
      frequency: 260,
      emitting: !this.cfg.animalAwake,
    }).setDepth(900);

    // Balao flutuante (!) sobre objeto proximo
    this.alertIcon = this.add.sprite(0, 0, 'ui_alert').setScale(0.55).setDepth(950).setVisible(false);
    this.tweens.add({
      targets: this.alertIcon,
      y: '+=3',
      duration: 380,
      yoyo: true,
      repeat: -1,
    });

    // Camera zoom 2.6x para dar presenca ao personagem e ao mundo!
    this.cameras.main.setZoom(2.6);
    this.cameras.main.setBounds(0, 0, MAP_COLS * TILE_SIZE, MAP_ROWS * TILE_SIZE);
    this.cameras.main.startFollow(this.player, true, 0.14, 0.14);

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
    const margin = 5;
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

    const speed = (82 * delta) / 1000;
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
      this.player.play(`hero_walk_${this.facing}`, true);
      this.trail.unshift({ x: this.player.x, y: this.player.y });
      if (this.trail.length > 22) this.trail.pop();
    } else {
      this.player.anims.stop();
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

    this.player.setDepth(this.player.y);
    if (this.follower) this.follower.setDepth(this.follower.y);

    // Emitir posicao para o modo Co-op (~16 Hz enquanto move ou ao parar)
    if (this.cfg.onMoveEmit) {
      const now = performance.now();
      if ((moved && now - this.lastEmitTime > 60) || (!moved && this.wasMoving)) {
        this.lastEmitTime = now;
        this.cfg.onMoveEmit({
          x: Math.round(this.player.x),
          y: Math.round(this.player.y),
          dir: this.facing,
          moving: moved,
        });
      }
      this.wasMoving = moved;
    }

    // Atualizar jogador remoto suavemente
    if (this.remoteSprite && this.remoteTarget && this.remoteSprite.visible) {
      this.remoteSprite.x = Phaser.Math.Linear(this.remoteSprite.x, this.remoteTarget.x, 0.25);
      this.remoteSprite.y = Phaser.Math.Linear(this.remoteSprite.y, this.remoteTarget.y, 0.25);
      this.remoteSprite.setDepth(this.remoteSprite.y);
      if (this.remoteLabel) {
        this.remoteLabel.setPosition(this.remoteSprite.x, this.remoteSprite.y - 16);
      }
      if (this.remoteTarget.moving) {
        this.remoteSprite.play(`peer_walk_${this.remoteTarget.dir}`, true);
      } else {
        this.remoteSprite.anims.stop();
        this.remoteSprite.setTexture(`peer_${this.remoteTarget.dir}_0`);
      }
    }

    // Checar objeto proximo para interacao
    let found: RpgInteractEvent | null = null;
    let foundPos: { x: number; y: number } | null = null;
    for (const obj of this.interactables) {
      if (obj.id === 'animal_bot' && this.cfg.animalAwake) continue;
      if (obj.id.startsWith('sub_') && this.cfg.collectedSubs.includes(obj.id)) continue;
      const ox = obj.col * TILE_SIZE + 8;
      const oy = obj.row * TILE_SIZE + 8;
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, ox, oy) < 24) {
        found = { id: obj.id, label: obj.label };
        foundPos = { x: ox, y: oy };
        break;
      }
    }

    if (foundPos && this.alertIcon) {
      this.alertIcon.setPosition(foundPos.x, foundPos.y - 16).setVisible(true);
    } else if (this.alertIcon) {
      this.alertIcon.setVisible(false);
    }

    if (found?.id !== this.currentNearby?.id) {
      this.currentNearby = found;
      this.cfg.onNearbyChange(found);
    }
  }
}
