import Phaser from 'phaser';
import { AnimalType, AvatarConfig } from '../types';
import { AvatarDir } from './avatarPainter';
import {
  MAP_COLS,
  MAP_ROWS,
  TILE_SIZE,
  TileId,
  WorldZone,
  buildCaveMap,
  buildVillageMap,
  buildWorldMap,
  isTileSolid,
} from './mapData';
import { registerCharacterTextures } from './characterAdapter';
import { registerWorldArtHD } from './worldArtHD';
import { isEpisode2Unlocked, isEpisode3Unlocked, isWorkshopGateOpen } from './episodeEngine';
import { playCameraBump, playDoorUnlockFlash, playPickupBurst, playSquashPop } from './juice';

const HALF = TILE_SIZE / 2;

export interface RpgInteractEvent {
  id:
    | 'master'
    | 'save_point'
    | 'chest_energy'
    | 'animal_bot'
    | 'bridge_panel'
    | 'logic_terminal'
    | 'pixel_terminal'
    | 'portal_to_vila'
    | 'portal_to_oficina'
    | 'portal_to_caverna'
    | 'portal_caverna_to_vila'
    | 'village_guardian'
    | 'fountain_debug'
    | 'windmill_loops'
    | 'owl_bot'
    | 'fox_bot'
    | 'coop_gate_terminal'
    | 'megabug_core'
    | 'sub_gear'
    | 'sub_cable'
    | 'sub_bolt'
    | 'sub_disk'
    | 'sub_apple'
    | 'sub_crystal';
  label: string;
}

export interface RemotePlayerState {
  name: string;
  x: number;
  y: number;
  dir: AvatarDir;
  moving: boolean;
  zone?: WorldZone;
  avatar?: AvatarConfig;
}

export interface RpgSceneConfig {
  robotColor: string;
  animalType: AnimalType;
  avatar: AvatarConfig;
  bridgeOpen: boolean;
  animalAwake: boolean;
  ep2Open: boolean;
  ep3Open: boolean;
  caveGateOpen: boolean;
  collectedSubs: string[];
  decorIds?: string[];
  reducedMotion?: boolean;
  onInteract: (ev: RpgInteractEvent) => void;
  onNearbyChange: (ev: RpgInteractEvent | null) => void;
  onMoveEmit?: (st: { x: number; y: number; dir: AvatarDir; moving: boolean; zone: WorldZone }) => void;
  onZoneChange?: (zone: WorldZone) => void;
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
  private zone: WorldZone = 'oficina';
  private grid: TileId[][] = [];
  private worldGroup?: Phaser.GameObjects.Group;
  private bridgeSprites: Phaser.GameObjects.Image[] = [];
  private decorGroup?: Phaser.GameObjects.Group;
  private gateSprite?: Phaser.GameObjects.Image;
  private caveWallSprites: Phaser.GameObjects.Image[] = [];
  private plateA?: Phaser.GameObjects.Image;
  private plateB?: Phaser.GameObjects.Image;
  private caveBarrierUnlocked = false;
  private player!: Phaser.GameObjects.Sprite;
  private playerShadow!: Phaser.GameObjects.Image;
  private follower!: Phaser.GameObjects.Sprite;
  private followerShadow!: Phaser.GameObjects.Image;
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
  private remoteShadow?: Phaser.GameObjects.Image;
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

  public setReducedMotion(val: boolean): void {
    this.cfg.reducedMotion = val;
  }

  public setDecorIds(ids: string[]): void {
    this.cfg.decorIds = ids;
    if (this.scene?.isActive() && this.zone === 'oficina') {
      this.renderWorkshopDecor();
    }
  }

  private renderWorkshopDecor(): void {
    this.decorGroup?.clear(true, true);
    this.decorGroup = this.add.group();
    if (this.zone !== 'oficina') return;
    const decors = this.cfg.decorIds || [];
    if (decors.includes('rug')) {
      this.decorGroup.add(this.add.image(5 * TILE_SIZE + HALF, 6 * TILE_SIZE + HALF, 'hd_decor_rug').setDepth(2));
    }
    if (decors.includes('petbed')) {
      this.decorGroup.add(this.add.image(6 * TILE_SIZE + HALF, 6 * TILE_SIZE + HALF, 'hd_decor_petbed').setDepth(3));
    }
    if (decors.includes('lamp')) {
      this.decorGroup.add(this.add.image(7 * TILE_SIZE + HALF, 6 * TILE_SIZE + HALF, 'hd_decor_lamp').setDepth(6 * TILE_SIZE + HALF));
      this.decorGroup.add(
        this.add.image(7 * TILE_SIZE + HALF, 6 * TILE_SIZE + HALF, 'hd_glow_warm').setBlendMode(Phaser.BlendModes.ADD).setDepth(1)
      );
    }
    if (decors.includes('trophy')) {
      this.decorGroup.add(this.add.image(5 * TILE_SIZE + HALF + 18, 4 * TILE_SIZE + HALF - 12, 'hd_decor_trophy').setDepth(4 * TILE_SIZE + HALF + 2));
    }
  }

  public switchZone(nextZone: WorldZone): void {
    if (!this.scene?.isActive() || this.zone === nextZone) return;
    const prev = this.zone;
    this.zone = nextZone;
    this.cfg.onZoneChange?.(nextZone);
    this.cameras.main.fadeIn(280, 10, 13, 18);
    let spawn = { col: 3, row: 11 };
    if (nextZone === 'oficina') spawn = { col: 26, row: 12 };
    else if (nextZone === 'vila' && prev === 'caverna') spawn = { col: 26, row: 12 };
    else if (nextZone === 'caverna') spawn = { col: 3, row: 10 };
    this.buildCurrentZone(spawn);
  }

  public playCollectFeedback(subId: string, label = '+25 ★'): void {
    if (!this.scene?.isActive()) return;
    const obj = this.interactables.find((i) => i.id === subId);
    const x = obj ? obj.col * TILE_SIZE + HALF : this.player.x;
    const y = obj ? obj.row * TILE_SIZE + HALF : this.player.y;
    playPickupBurst(this, x, y, label, Boolean(this.cfg.reducedMotion));
    playCameraBump(this, 0.0035, 170, Boolean(this.cfg.reducedMotion));
    playSquashPop(this, this.player, Boolean(this.cfg.reducedMotion), 0.48);
  }

  private focusCameraCutscene(x: number, y: number, label: string): void {
    if (!this.scene?.isActive() || !this.cameras?.main) return;
    playPickupBurst(this, x, y, label, Boolean(this.cfg.reducedMotion));
    if (this.cfg.reducedMotion) return;

    const cam = this.cameras.main;
    cam.stopFollow();
    cam.pan(x, y, 480, 'Sine.easeInOut');
    cam.zoomTo(1.18, 480, 'Sine.easeInOut');
    this.time.delayedCall(1550, () => {
      if (!this.scene?.isActive() || !this.player) return;
      cam.zoomTo(1.0, 420, 'Sine.easeInOut');
      cam.startFollow(this.player, true, 0.14, 0.14);
    });
  }

  public triggerInteract(): void {
    if (this.currentNearby) {
      const obj = this.interactables.find((i) => i.id === this.currentNearby?.id);
      if (obj?.sprite) {
        playSquashPop(this, obj.sprite, Boolean(this.cfg.reducedMotion), obj.sprite.scaleX || 1);
      }
      this.cfg.onInteract(this.currentNearby);
    }
  }

  public updateWorldState(
    bridgeOpen: boolean,
    animalAwake: boolean,
    collectedSubs: string[] = [],
    ep2Open = false,
    ep3Open = false,
    caveGateOpen = false
  ): void {
    const prevBridge = this.cfg.bridgeOpen;
    const prevAwake = this.cfg.animalAwake;
    const prevEp2 = this.cfg.ep2Open;
    const prevEp3 = this.cfg.ep3Open;
    this.cfg.bridgeOpen = bridgeOpen;
    this.cfg.animalAwake = animalAwake;
    this.cfg.collectedSubs = collectedSubs;
    this.cfg.ep2Open = ep2Open || isEpisode2Unlocked([]);
    this.cfg.ep3Open = ep3Open || isEpisode3Unlocked([]);
    this.cfg.caveGateOpen = caveGateOpen;

    if (!this.scene?.isActive()) return;

    if (this.zone === 'oficina') {
      const gateOpen = isWorkshopGateOpen(animalAwake, collectedSubs);
      this.grid = buildWorldMap(bridgeOpen, gateOpen);
      if (gateOpen && this.gateSprite) {
        playDoorUnlockFlash(this, this.gateSprite.x, this.gateSprite.y, Boolean(this.cfg.reducedMotion));
        this.gateSprite.destroy();
        this.gateSprite = undefined;
      }
      if (!prevBridge && bridgeOpen) {
        this.spawnBridgeSprites();
        this.focusCameraCutscene(19.5 * TILE_SIZE, 11.5 * TILE_SIZE, '🌉 PONTE ATIVA!');
      } else if (!prevAwake && animalAwake && this.follower) {
        playSquashPop(this, this.follower, Boolean(this.cfg.reducedMotion), 1);
        this.focusCameraCutscene(this.follower.x, this.follower.y, '🤖 ACORDOU!');
      } else if (!prevEp2 && this.cfg.ep2Open) {
        this.focusCameraCutscene(27 * TILE_SIZE + HALF, 12 * TILE_SIZE + HALF, '🌀 PORTAL EP. 2!');
      }
    } else if (this.zone === 'vila' && !prevEp3 && this.cfg.ep3Open) {
      this.focusCameraCutscene(27 * TILE_SIZE + HALF, 12 * TILE_SIZE + HALF, '⚡ PORTAL EP. 3!');
    }

    this.interactables.forEach((obj) => {
      if (obj.id.startsWith('sub_') && collectedSubs.includes(obj.id)) {
        obj.sprite?.setVisible(false);
      }
      if (obj.id === 'chest_energy' && animalAwake) {
        obj.sprite?.setTexture('hd_chest_open');
      }
      if (obj.id === 'portal_to_vila') {
        obj.sprite?.setTexture(this.cfg.ep2Open ? 'hd_portal_open' : 'hd_portal_locked');
      }
      if (obj.id === 'portal_to_caverna') {
        obj.sprite?.setTexture(this.cfg.ep3Open ? 'hd_portal_open' : 'hd_portal_locked');
      }
    });

    if (this.zone === 'caverna' && caveGateOpen && !this.caveBarrierUnlocked) {
      this.openCaveBarrier();
    }

    if (this.follower) {
      this.follower.setAlpha(animalAwake ? 1 : 0.78);
    }
    if (this.sparkEmitter) {
      this.sparkEmitter.emitting = !animalAwake && this.zone === 'oficina';
    }
  }

  public updateRemotePlayer(data: RemotePlayerState | null): void {
    this.remoteTarget = data;
    if (!this.scene?.isActive()) return;

    const sameZone = !data?.zone || data.zone === this.zone;
    if (!data || !sameZone) {
      this.remoteSprite?.setVisible(false);
      this.remoteShadow?.setVisible(false);
      this.remoteLabel?.setVisible(false);
      return;
    }

    const avKey = JSON.stringify(data.avatar || this.cfg.avatar);
    if (avKey !== this.remoteAvatarKey) {
      this.remoteAvatarKey = avKey;
      registerCharacterTextures(this, data.avatar || this.cfg.avatar, undefined, 'peer');
      this.ensureWalkAnims('peer');
    }

    if (!this.remoteSprite) {
      this.remoteShadow = this.add.image(data.x, data.y + 18, 'hd_shadow').setDepth(data.y - 1);
      this.remoteSprite = this.add.sprite(data.x, data.y, 'peer_down_0').setScale(0.48).setDepth(data.y);
      this.remoteLabel = this.add
        .text(data.x, data.y - 34, data.name, {
          fontFamily: '"IBM Plex Mono", monospace',
          fontSize: '12px',
          color: '#FDE047',
          backgroundColor: 'rgba(10,13,18,0.8)',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5, 1)
        .setDepth(1960);
    } else {
      this.remoteSprite.setVisible(true);
      this.remoteShadow?.setVisible(true);
      this.remoteLabel?.setText(data.name).setVisible(true);
    }
  }

  public showEmote(target: 'local' | 'remote', emoji: string): void {
    if (!this.scene?.isActive()) return;
    const sp = target === 'local' ? this.player : this.remoteSprite;
    if (!sp || !sp.visible) return;
    const txt = this.add.text(sp.x, sp.y - 40, emoji, { fontSize: '26px' }).setOrigin(0.5).setDepth(1990);
    this.tweens.add({
      targets: txt,
      y: sp.y - 78,
      alpha: 0,
      duration: 1200,
      onComplete: () => txt.destroy(),
    });
  }

  private spawnBridgeSprites(): void {
    this.bridgeSprites.forEach((s) => s.destroy());
    this.bridgeSprites = [];
    const bridgeCoords: [number, number][] = [
      [11, 19], [11, 20], [12, 19], [12, 20],
    ];
    bridgeCoords.forEach(([r, c]) => {
      const sp = this.add.image(c * TILE_SIZE + HALF, r * TILE_SIZE + HALF, 'hd_bridge').setDepth(2);
      this.worldGroup?.add(sp);
      this.bridgeSprites.push(sp);
    });
  }

  private ensureAnimations(): void {
    if (!this.anims.exists('hd_water_anim')) {
      this.anims.create({
        key: 'hd_water_anim',
        frames: [{ key: 'hd_water_0' }, { key: 'hd_water_1' }, { key: 'hd_water_2' }],
        frameRate: 3,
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
    registerWorldArtHD(this, this.cfg.robotColor, this.cfg.animalType);
    registerCharacterTextures(this, this.cfg.avatar);
    this.ensureAnimations();

    this.buildCurrentZone({ col: 5, row: 7 });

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

  private buildCurrentZone(spawn: { col: number; row: number }): void {
    this.worldGroup?.clear(true, true);
    this.worldGroup = this.add.group();
    this.bridgeSprites = [];
    this.caveWallSprites = [];
    this.plateA = undefined;
    this.plateB = undefined;
    this.caveBarrierUnlocked = this.cfg.caveGateOpen;
    this.gateSprite = undefined;
    this.interactables = [];
    this.currentNearby = null;
    this.cfg.onNearbyChange(null);

    const addObj = <T extends Phaser.GameObjects.GameObject>(obj: T): T => {
      this.worldGroup?.add(obj);
      return obj;
    };

    const gateOpen = isWorkshopGateOpen(this.cfg.animalAwake, this.cfg.collectedSubs);
    this.grid =
      this.zone === 'oficina'
        ? buildWorldMap(this.cfg.bridgeOpen, gateOpen)
        : this.zone === 'vila'
          ? buildVillageMap()
          : buildCaveMap(this.cfg.caveGateOpen);

    for (let r = 0; r < MAP_ROWS; r++) {
      for (let c = 0; c < MAP_COLS; c++) {
        const tid = this.grid[r][c];
        const x = c * TILE_SIZE + HALF;
        const y = r * TILE_SIZE + HALF;

        if (tid === 2 || tid === 6) {
          const water = addObj(this.add.sprite(x, y, 'hd_water_0').setDepth(0));
          water.play('hd_water_anim');
          // Borda suave de areia/pedra onde a agua encontra grama
          if (c > 0 && this.grid[r][c - 1] === 0) {
            addObj(this.add.rectangle(x - HALF + 3, y, 6, TILE_SIZE, 0x94a3b8, 0.45).setDepth(1));
          }
          if (c < MAP_COLS - 1 && this.grid[r][c + 1] === 0) {
            addObj(this.add.rectangle(x + HALF - 3, y, 6, TILE_SIZE, 0x94a3b8, 0.45).setDepth(1));
          }
        } else if (tid === 1) {
          addObj(this.add.image(x, y, 'hd_path').setDepth(0));
          // Suaviza o encontro da trilha com a grama
          if (r > 0 && this.grid[r - 1][c] === 0) {
            addObj(this.add.rectangle(x, y - HALF + 3, TILE_SIZE, 6, 0x1e4d38, 0.35).setDepth(1));
          }
          if (r < MAP_ROWS - 1 && this.grid[r + 1][c] === 0) {
            addObj(this.add.rectangle(x, y + HALF - 3, TILE_SIZE, 6, 0x19402e, 0.35).setDepth(1));
          }
        } else if (tid === 4) {
          if (this.zone === 'oficina' && r === 9 && c === 5) {
            addObj(this.add.image(x, y, 'hd_path').setDepth(0));
            this.gateSprite = addObj(this.add.image(x, y, 'hd_wall_gate').setDepth(y));
          } else if (this.zone === 'caverna') {
            addObj(this.add.image(x, y, 'hd_cave_floor').setDepth(0));
            const wall = addObj(this.add.image(x, y, 'hd_cave_wall').setDepth(y));
            if (c === 16 && (r === 10 || r === 11)) {
              this.caveWallSprites.push(wall);
            }
          } else {
            addObj(this.add.image(x, y, 'hd_wall').setDepth(y));
          }
        } else if (tid === 5) {
          addObj(
            this.add.image(
              x,
              y,
              this.zone === 'vila' ? 'hd_cobble' : this.zone === 'caverna' ? 'hd_cave_floor' : 'hd_floor'
            ).setDepth(0)
          );
        } else {
          const v = (r * 7 + c * 13) % 10;
          const grassKey =
            v === 0 ? 'hd_grass_2' : v === 1 ? 'hd_grass_3' : v % 2 === 0 ? 'hd_grass_1' : 'hd_grass_0';
          addObj(this.add.image(x, y, grassKey).setDepth(0));

          if (tid === 3) {
            addObj(this.add.image(x, y - 14, 'hd_tree').setDepth(y));
          }
        }
      }
    }

    type ObjDef = {
      id: RpgInteractEvent['id'];
      label: string;
      col: number;
      row: number;
      tex: string;
      shadow?: boolean;
    };
    let defs: ObjDef[] = [];

    if (this.zone === 'oficina') {
      if (this.cfg.bridgeOpen) this.spawnBridgeSprites();
      this.renderWorkshopDecor();

      addObj(this.add.image(5 * TILE_SIZE + HALF, 4 * TILE_SIZE + HALF - 4, 'hd_workbench').setDepth(4 * TILE_SIZE + HALF));
      addObj(
        this.add.image(5 * TILE_SIZE + HALF, 4 * TILE_SIZE + HALF, 'hd_glow_cyan')
          .setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(1)
      );
      addObj(
        this.add.image(27 * TILE_SIZE + HALF, 12 * TILE_SIZE + HALF, 'hd_glow_cyan')
          .setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(1)
      );
      const scrapCoords: [number, number][] = [
        [3, 4], [7, 8], [4, 8], [7, 4],
      ];
      scrapCoords.forEach(([c, r]) => {
        addObj(this.add.image(c * TILE_SIZE + HALF, r * TILE_SIZE + HALF, 'hd_scrap').setDepth(r * TILE_SIZE + HALF));
      });

      defs = [
        { id: 'master', label: 'Falar com Mestre', col: 4, row: 5, tex: 'hd_npc_master', shadow: true },
        { id: 'save_point', label: 'Ponto de Salvamento (Save Point)', col: 7, row: 5, tex: 'hd_save' },
        { id: 'chest_energy', label: 'Baú: Célula de Energia', col: 3, row: 7, tex: this.cfg.animalAwake ? 'hd_chest_open' : 'hd_chest_closed' },
        { id: 'bridge_panel', label: 'Painel da Ponte (0/1)', col: 18, row: 11, tex: 'hd_terminal' },
        { id: 'logic_terminal', label: 'Terminal Lógico', col: 25, row: 8, tex: 'hd_terminal' },
        { id: 'pixel_terminal', label: 'Fábrica de Pixels', col: 25, row: 14, tex: 'hd_chest_closed' },
        { id: 'portal_to_vila', label: 'Portal: Vila das Engrenagens (Ep. 2)', col: 27, row: 12, tex: this.cfg.ep2Open ? 'hd_portal_open' : 'hd_portal_locked' },
        { id: 'sub_gear', label: 'Sucata: Engrenagem (+25 ★)', col: 3, row: 5, tex: 'hd_subitem' },
        { id: 'sub_cable', label: 'Sucata: Cabo de Cobre (+25 ★)', col: 13, row: 5, tex: 'hd_subitem' },
        { id: 'sub_bolt', label: 'Sucata: Parafuso (+25 ★)', col: 10, row: 12, tex: 'hd_subitem' },
        { id: 'sub_disk', label: 'Item Raro: Disquete (+25 ★)', col: 26, row: 11, tex: 'hd_subitem' },
      ];
    } else if (this.zone === 'vila') {
      // Mapa 2: Vila das Engrenagens
      addObj(this.add.image(12 * TILE_SIZE + HALF, 4 * TILE_SIZE + HALF, 'hd_house').setDepth(4 * TILE_SIZE + HALF));
      addObj(this.add.image(18 * TILE_SIZE + HALF, 4 * TILE_SIZE + HALF, 'hd_house').setDepth(4 * TILE_SIZE + HALF));
      addObj(this.add.image(15 * TILE_SIZE + HALF, 10 * TILE_SIZE + HALF, 'hd_fountain').setDepth(10 * TILE_SIZE + HALF));
      addObj(
        this.add.image(15 * TILE_SIZE + HALF, 10 * TILE_SIZE + HALF, 'hd_glow_cyan')
          .setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(1)
      );
      addObj(this.add.image(24 * TILE_SIZE + HALF, 4 * TILE_SIZE + HALF - 10, 'hd_windmill').setDepth(4 * TILE_SIZE + HALF));
      const blades = addObj(
        this.add.image(24 * TILE_SIZE + HALF, 4 * TILE_SIZE + HALF - 16, 'hd_windmill_blades').setDepth(4 * TILE_SIZE + HALF + 5)
      );
      this.tweens.add({
        targets: blades,
        angle: 360,
        duration: 4200,
        repeat: -1,
      });

      defs = [
        { id: 'portal_to_oficina', label: 'Voltar para a Oficina (Ep. 1)', col: 2, row: 11, tex: 'hd_portal_open' },
        { id: 'portal_to_caverna', label: 'Portal: Caverna dos Bugs (Ep. 3)', col: 27, row: 12, tex: this.cfg.ep3Open ? 'hd_portal_open' : 'hd_portal_locked' },
        { id: 'village_guardian', label: 'Falar com Guardiã da Vila', col: 12, row: 9, tex: 'hd_npc_guardian', shadow: true },
        { id: 'fountain_debug', label: 'Fonte da Vila (Missão 5 · Debug)', col: 15, row: 12, tex: 'hd_terminal' },
        { id: 'windmill_loops', label: 'Moinho dos Loops (Missão 6)', col: 24, row: 6, tex: 'hd_terminal' },
        { id: 'owl_bot', label: 'Conversar com Coruja-Byte', col: 17, row: 13, tex: 'hd_owl_bot', shadow: true },
        { id: 'save_point', label: 'Save Point da Praça', col: 11, row: 13, tex: 'hd_save' },
        { id: 'sub_apple', label: 'Combustível Limpo (+25 ★)', col: 18, row: 9, tex: 'hd_apple' },
      ];
    }

    if (this.zone === 'caverna') {
      // Mapa 3: Caverna dos Bugs (Placas Co-op A & B + Grande Nucleo)
      this.plateA = addObj(this.add.image(13 * TILE_SIZE + HALF, 8 * TILE_SIZE + HALF, 'hd_plate_off').setDepth(1));
      this.plateB = addObj(this.add.image(13 * TILE_SIZE + HALF, 13 * TILE_SIZE + HALF, 'hd_plate_off').setDepth(1));
      addObj(
        this.add.image(25 * TILE_SIZE + HALF, 10 * TILE_SIZE + HALF, 'hd_glow_warm')
          .setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(1)
      );

      defs = [
        { id: 'portal_caverna_to_vila', label: 'Voltar para a Vila (Ep. 2)', col: 2, row: 10, tex: 'hd_portal_open' },
        { id: 'coop_gate_terminal', label: 'Porta Dupla E / OU (Missão 7)', col: 15, row: 10, tex: 'hd_terminal' },
        { id: 'fox_bot', label: 'Conversar com Raposa-Pixel', col: 8, row: 8, tex: 'hd_fox_bot', shadow: true },
        { id: 'sub_crystal', label: 'Cristal de Memória (+25 ★)', col: 9, row: 14, tex: 'hd_crystal' },
        { id: 'megabug_core', label: 'Grande Núcleo · Megabug (Missão 8)', col: 25, row: 10, tex: 'hd_megabug' },
      ];
    }

    // Vagalumes / particulas suaves no mapa
    addObj(
      this.add.particles(14 * TILE_SIZE, 9 * TILE_SIZE, 'hd_spark', {
        x: { min: -280, max: 360 },
        y: { min: -240, max: 240 },
        speed: { min: 6, max: 18 },
        lifespan: 2600,
        alpha: { start: 0.65, end: 0 },
        scale: { start: 0.7, end: 0.1 },
        tint: [0xfde047, 0x38bdf8, 0xa7f3d0],
        frequency: 240,
      }).setDepth(1800)
    );

    this.interactables = defs.map((d) => {
      const ox = d.col * TILE_SIZE + HALF;
      const oy = d.row * TILE_SIZE + HALF;
      if (d.shadow) {
        addObj(this.add.image(ox, oy + 16, 'hd_shadow').setDepth(oy - 1));
      }
      const sp = addObj(this.add.sprite(ox, oy, d.tex));
      sp.setDepth(oy);
      if (d.id === 'save_point' || d.id.startsWith('sub_') || d.id.startsWith('portal_')) {
        this.tweens.add({ targets: sp, y: oy - 4, alpha: 0.76, duration: 750, yoyo: true, repeat: -1 });
      }
      if (
        this.renderer.type === Phaser.WEBGL &&
        !this.cfg.reducedMotion &&
        (d.id === 'chest_energy' || d.id === 'save_point' || d.id.startsWith('portal_') || d.id.startsWith('sub_'))
      ) {
        sp.postFX?.addGlow(0x38bdf8, 1.8, 0, false, 0.1, 6);
      }
      if (d.id.startsWith('sub_') && this.cfg.collectedSubs.includes(d.id)) {
        sp.setVisible(false);
      }
      return { id: d.id, label: d.label, col: d.col, row: d.row, sprite: sp };
    });

    // Jogador e animal seguidor
    const startX = spawn.col * TILE_SIZE + HALF;
    const startY = spawn.row * TILE_SIZE + HALF;

    const botCol = this.zone === 'oficina' && !this.cfg.animalAwake ? 6 : spawn.col;
    const botRow = this.zone === 'oficina' && !this.cfg.animalAwake ? 7 : spawn.row;
    const botStartX = botCol * TILE_SIZE + HALF;
    const botStartY = botRow * TILE_SIZE + HALF;

    this.followerShadow = addObj(this.add.image(botStartX, botStartY + 16, 'hd_shadow').setDepth(botStartY - 1));
    this.follower = addObj(this.add.sprite(botStartX, botStartY, 'hd_animal_bot').setDepth(botStartY));
    this.follower.setAlpha(this.cfg.animalAwake ? 1 : 0.78);
    if (this.zone === 'oficina') {
      this.interactables.push({
        id: 'animal_bot',
        label: 'Examinar Robô na Sucata',
        col: 6,
        row: 7,
        sprite: this.follower,
      });
    }

    // Sombra de nuvem passando suavemente pelo mapa
    const cloud = addObj(this.add.image(-160, 260, 'hd_cloud_shadow').setDepth(1850));
    this.tweens.add({
      targets: cloud,
      x: MAP_COLS * TILE_SIZE + 180,
      duration: 24000,
      repeat: -1,
    });

    this.playerShadow = addObj(this.add.image(startX, startY + 18, 'hd_shadow').setDepth(startY - 1));
    this.player = addObj(this.add.sprite(startX, startY, 'hero_down_0').setScale(0.48).setDepth(startY));
    this.trail = [{ x: this.player.x, y: this.player.y }];

    this.sparkEmitter = addObj(
      this.add.particles(botStartX, botStartY, 'hd_spark', {
        speed: { min: 22, max: 60 },
        lifespan: 480,
        scale: { start: 1.0, end: 0 },
        tint: [0xfde047, 0x38bdf8],
        frequency: 240,
        emitting: !this.cfg.animalAwake && this.zone === 'oficina',
      }).setDepth(1900)
    );

    this.alertIcon = addObj(this.add.sprite(0, 0, 'hd_alert').setDepth(1950).setVisible(false));
    this.tweens.add({
      targets: this.alertIcon,
      y: '+=6',
      duration: 380,
      yoyo: true,
      repeat: -1,
    });

    this.cameras.main.setZoom(1.0);
    this.cameras.main.setBounds(0, 0, MAP_COLS * TILE_SIZE, MAP_ROWS * TILE_SIZE);
    this.cameras.main.startFollow(this.player, true, 0.14, 0.14);
    if (this.renderer.type === Phaser.WEBGL && !this.cfg.reducedMotion) {
      this.cameras.main.postFX?.clear();
      this.cameras.main.postFX?.addVignette(0.5, 0.5, 0.94, 0.22);
    }
  }

  private canWalkTo(nx: number, ny: number): boolean {
    const margin = 14;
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

    const speed = (210 * delta) / 1000;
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

    this.playerShadow.setPosition(this.player.x, this.player.y + 18).setDepth(this.player.y - 1);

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
    if (this.follower) {
      this.follower.setDepth(this.follower.y);
      this.followerShadow?.setPosition(this.follower.x, this.follower.y + 16).setDepth(this.follower.y - 1);
    }

    if (this.cfg.onMoveEmit) {
      const now = performance.now();
      if ((moved && now - this.lastEmitTime > 120) || (!moved && this.wasMoving)) {
        this.lastEmitTime = now;
        this.cfg.onMoveEmit({
          x: Math.round(this.player.x),
          y: Math.round(this.player.y),
          dir: this.facing,
          moving: moved,
          zone: this.zone,
        });
      }
      this.wasMoving = moved;
    }

    if (this.remoteSprite && this.remoteTarget && this.remoteSprite.visible) {
      this.remoteSprite.x = Phaser.Math.Linear(this.remoteSprite.x, this.remoteTarget.x, 0.25);
      this.remoteSprite.y = Phaser.Math.Linear(this.remoteSprite.y, this.remoteTarget.y, 0.25);
      this.remoteSprite.setDepth(this.remoteSprite.y);
      this.remoteShadow?.setPosition(this.remoteSprite.x, this.remoteSprite.y + 18).setDepth(this.remoteSprite.y - 1);
      if (this.remoteLabel) {
        this.remoteLabel.setPosition(this.remoteSprite.x, this.remoteSprite.y - 34);
      }
      if (this.remoteTarget.moving) {
        this.remoteSprite.play(`peer_walk_${this.remoteTarget.dir}`, true);
      } else {
        this.remoteSprite.anims.stop();
        this.remoteSprite.setTexture(`peer_${this.remoteTarget.dir}_0`);
      }
    }

    let found: RpgInteractEvent | null = null;
    let foundPos: { x: number; y: number } | null = null;
    for (const obj of this.interactables) {
      if (obj.id === 'animal_bot' && this.cfg.animalAwake) continue;
      if (obj.id.startsWith('sub_') && this.cfg.collectedSubs.includes(obj.id)) continue;
      const ox = obj.col * TILE_SIZE + HALF;
      const oy = obj.row * TILE_SIZE + HALF;
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, ox, oy) < 62) {
        found = { id: obj.id, label: obj.label };
        foundPos = { x: ox, y: oy };
        break;
      }
    }

    if (foundPos && this.alertIcon) {
      this.alertIcon.setPosition(foundPos.x, foundPos.y - 36).setVisible(true);
    } else if (this.alertIcon) {
      this.alertIcon.setVisible(false);
    }

    if (found?.id !== this.currentNearby?.id) {
      this.currentNearby = found;
      this.cfg.onNearbyChange(found);
    }

    // Mecânica das Placas Co-op na Caverna (Botao A e Botao B)
    if (this.zone === 'caverna' && this.plateA && this.plateB && !this.caveBarrierUnlocked) {
      const distPlayerA = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.plateA.x, this.plateA.y);
      const distPlayerB = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.plateB.x, this.plateB.y);
      const peerActive = this.remoteSprite && this.remoteSprite.visible;
      const distPeerA = peerActive ? Phaser.Math.Distance.Between(this.remoteSprite!.x, this.remoteSprite!.y, this.plateA.x, this.plateA.y) : 999;
      const distPeerB = peerActive ? Phaser.Math.Distance.Between(this.remoteSprite!.x, this.remoteSprite!.y, this.plateB.x, this.plateB.y) : 999;

      const onA = distPlayerA < 34 || distPeerA < 34;
      const onB = distPlayerB < 34 || distPeerB < 34;
      this.plateA.setTexture(onA ? 'hd_plate_on' : 'hd_plate_off');
      this.plateB.setTexture(onB ? 'hd_plate_on' : 'hd_plate_off');

      if (onA && onB) {
        this.openCaveBarrier();
      }
    }
  }

  private openCaveBarrier(): void {
    if (this.caveBarrierUnlocked) return;
    this.caveBarrierUnlocked = true;
    this.grid = buildCaveMap(true);
    this.caveWallSprites.forEach((w) => {
      playDoorUnlockFlash(this, w.x, w.y, Boolean(this.cfg.reducedMotion));
      w.destroy();
    });
    this.caveWallSprites = [];
  }
}
