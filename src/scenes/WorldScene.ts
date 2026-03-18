/**
 * WorldScene - Full gameplay: map, units, build panel, enemy AI,
 * fog of war, minimap, selection, movement, ethical dilemmas
 */

import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS, BALANCE } from '../config';
import { FactionId, FactionDefinition, FACTIONS, UnitDefinition } from '../data/factions';
import { MAP_ZONES, ZoneType, CAMPAIGN_MISSIONS, EthicalDilemma } from '../data/maps';
import { ResourceManager } from '../systems/ResourceManager';
import { UnitManager, UnitInstance } from '../systems/UnitManager';
import { playClick, playSelect, playBuild, playAttack, playDestroy, playAlert, playDilemma, playGather } from '../utils/audio';
import { UnitDetailPanel } from '../ui/UnitDetailPanel';
import { drawUnitIcon } from '../ui/UnitIcons';
import { WorkerSystem, WorkerUnit, ResourceNodeDef } from '../systems/WorkerSystem';

const TILE_SIZE = 32;
const MAP_COLS = 30;
const MAP_ROWS = 18;
const HUD_HEIGHT = 80;
const MINIMAP_SIZE = 140;

interface MapTile {
  col: number;
  row: number;
  zoneType: ZoneType;
  sprite: Phaser.GameObjects.Rectangle;
  fogSprite: Phaser.GameObjects.Rectangle | null;
  revealed: boolean;
}

interface UnitSprite {
  unitId: string;
  faction: FactionId;
  rect: Phaser.GameObjects.Rectangle;
  hpBar: Phaser.GameObjects.Rectangle;
  hpBg: Phaser.GameObjects.Rectangle;
  selectionRing: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  targetX: number;
  targetY: number;
  isMoving: boolean;
}

interface EnemyUnit {
  id: string;
  defId: string;
  col: number;
  row: number;
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  speed: number;
  sprite: UnitSprite;
  state: 'idle' | 'patrol' | 'attack' | 'dead';
  cooldown: number;
}

export class WorldScene extends Phaser.Scene {
  private enemyIdCounter = 0;
  private faction!: FactionId;
  private factionDef!: FactionDefinition;
  private mode!: string;
  private resourceManager!: ResourceManager;
  private unitManager!: UnitManager;
  private mapTiles: MapTile[][] = [];
  private unitSprites: Map<string, UnitSprite> = new Map();
  private selectedUnitIds: Set<string> = new Set();
  private mapOffsetX = 0;
  private mapOffsetY = 0;

  // Build panel
  private buildPanel!: Phaser.GameObjects.Container;
  private buildPanelVisible = false;

  // HUD
  private resourceTexts!: {
    data: Phaser.GameObjects.Text;
    compute: Phaser.GameObjects.Text;
    trust: Phaser.GameObjects.Text;
    special: Phaser.GameObjects.Text;
    unitCap: Phaser.GameObjects.Text;
    wave: Phaser.GameObjects.Text;
  };
  private trustBar!: Phaser.GameObjects.Rectangle;
  private alertText!: Phaser.GameObjects.Text;
  private alertTimer = 0;

  // Minimap
  private minimapGraphics!: Phaser.GameObjects.Graphics;

  // Enemy AI
  private enemies: Map<string, EnemyUnit> = new Map();
  private enemySpawnTimer = 0;
  private enemySpawnInterval = 15;
  private waveNumber = 0;

  // Ethical Dilemma
  private dilemmaActive = false;
  private dilemmaContainer: Phaser.GameObjects.Container | null = null;
  private dilemmaTimer = 0;
  private dilemmaTriggerTime = 50;
  private dilemmasShown = 0;

  // Game state
  private gameTime = 0;
  private isPaused = false;
  private gatherSoundCooldown = 0;

  // Unit detail panel
  private detailPanel!: UnitDetailPanel;

  // Worker system
  private workerSystem!: WorkerSystem;
  private selectedWorkerId: string | null = null;
  private ctxMenuHandler = (e: Event) => e.preventDefault();
  private workerSprites: Map<string, {
    body: Phaser.GameObjects.Rectangle;
    carryIndicator: Phaser.GameObjects.Rectangle;
    hpBar: Phaser.GameObjects.Rectangle;
    hpBg: Phaser.GameObjects.Rectangle;
    stateText: Phaser.GameObjects.Text;
  }> = new Map();
  private nodeSprites: Map<string, {
    base: Phaser.GameObjects.Graphics;
    capacityBar: Phaser.GameObjects.Rectangle;
    capacityBg: Phaser.GameObjects.Rectangle;
    label: Phaser.GameObjects.Text;
  }> = new Map();

  constructor() {
    super({ key: 'WorldScene' });
  }

  init(data: { faction: FactionId; mode: string }): void {
    this.faction = data.faction;
    this.factionDef = FACTIONS[this.faction];
    this.mode = data.mode;
    this.unitSprites = new Map();
    this.selectedUnitIds = new Set();
    this.enemies = new Map();
    this.enemySpawnTimer = 0;
    this.waveNumber = 0;
    this.dilemmaActive = false;
    this.dilemmasShown = 0;
    this.gameTime = 0;
    this.isPaused = false;
  }

  create(): void {
    this.resourceManager = new ResourceManager(this.faction);
    this.unitManager = new UnitManager(this.faction, this.resourceManager);

    this.mapOffsetX = (GAME_WIDTH - MAP_COLS * TILE_SIZE) / 2;
    this.mapOffsetY = HUD_HEIGHT;
    this.generateMap();
    this.generateFog();
    this.createHUD();
    this.createMinimap();
    this.createBuildPanel();
    this.spawnStartingUnits();
    this.spawnEnemyWave();
    this.revealArea(2, 8, 5);
    this.detailPanel = new UnitDetailPanel(this);
    this.initWorkerSystem();
    this.setupInput();
    this.showAlert('MISSION START - Workers auto-gathering. Press [B] to build!', 3);
  }

  update(_time: number, delta: number): void {
    if (this.isPaused || this.dilemmaActive) return;
    const dt = delta / 1000;
    this.gameTime += dt;
    this.resourceManager.tick(dt);
    this.unitManager.tick(dt);
    this.processResourceGathering(dt);
    this.workerSystem.tick(dt);
    this.updateWorkerSprites();
    this.updateEnemyAI(dt);
    this.updateUnitMovement(dt);

    this.enemySpawnTimer += dt;
    if (this.enemySpawnTimer >= this.enemySpawnInterval) {
      this.enemySpawnTimer = 0;
      this.waveNumber++;
      this.spawnEnemyWave();
      this.showAlert(`WAVE ${this.waveNumber} incoming!`, 2);
      playAlert();
    }

    this.dilemmaTimer += dt;
    if (this.dilemmaTimer >= this.dilemmaTriggerTime && this.dilemmasShown < 3) {
      this.triggerEthicalDilemma();
    }

    if (this.alertTimer > 0) { this.alertTimer -= dt; }
    if (this.alertTimer <= 0 && this.alertText) this.alertText.setVisible(false);
    if (this.gatherSoundCooldown > 0) this.gatherSoundCooldown -= dt;

    // Periodic dead unit cleanup (every ~5 seconds)
    if (Math.floor(this.gameTime) % 5 === 0 && Math.floor(this.gameTime) !== Math.floor(this.gameTime - dt)) {
      this.unitManager.cleanup();
    }

    this.updateHUD();
    this.updateMinimap();
  }

  // ==== MAP ====

  private generateMap(): void {
    const layout = this.createZoneLayout();
    this.mapTiles = [];
    for (let row = 0; row < MAP_ROWS; row++) {
      this.mapTiles[row] = [];
      for (let col = 0; col < MAP_COLS; col++) {
        const zoneType = layout[row][col];
        const x = this.mapOffsetX + col * TILE_SIZE;
        const y = this.mapOffsetY + row * TILE_SIZE;
        const color = this.getZoneColor(zoneType);
        const sprite = this.add.rectangle(x + TILE_SIZE / 2, y + TILE_SIZE / 2, TILE_SIZE - 1, TILE_SIZE - 1, color, 0.7);
        sprite.setStrokeStyle(1, color, 0.3);
        sprite.setInteractive();
        sprite.on('pointerdown', (_p: Phaser.Input.Pointer) => this.onTileClick(col, row));
        this.mapTiles[row][col] = { col, row, zoneType, sprite, fogSprite: null, revealed: true };
      }
    }
    this.addZoneLabels();
  }

  private createZoneLayout(): ZoneType[][] {
    const layout: ZoneType[][] = [];
    for (let row = 0; row < MAP_ROWS; row++) {
      layout[row] = [];
      for (let col = 0; col < MAP_COLS; col++) {
        if (row < 2 || row >= MAP_ROWS - 2) layout[row][col] = 'civilian_sector';
        else if (col < 3) layout[row][col] = row >= 6 && row <= 10 ? 'data_center' : 'open_web';
        else if (col >= MAP_COLS - 3) layout[row][col] = row >= 6 && row <= 10 ? 'data_center' : 'open_web';
        else if (col >= 13 && col <= 16 && row >= 7 && row <= 10) layout[row][col] = 'black_box';
        else if ((col === 7 || col === 22) && row >= 7 && row <= 9) layout[row][col] = 'compute_cluster';
        else if ((col === 10 && row === 4) || (col === 19 && row === 13)) layout[row][col] = 'research_lab';
        else if ((col === 5 && row === 3) || (col === 24 && row === 14) || (col === 15 && row === 2)) layout[row][col] = 'comm_tower';
        else if (col >= 13 && col <= 16 && row === 15) layout[row][col] = 'critical_infrastructure';
        else layout[row][col] = 'open_web';
      }
    }
    return layout;
  }

  private getZoneColor(zone: ZoneType): number {
    return ({ data_center: 0x1e3a5f, compute_cluster: 0x5f3a1e, civilian_sector: 0x2a3a2a, comm_tower: 0x3a2a5f, research_lab: 0x1e5f3a, black_box: 0x0a0a0a, open_web: 0x1a2a1a, critical_infrastructure: 0x5f1e1e })[zone];
  }

  private addZoneLabels(): void {
    const labels = [
      { t: 'DATA CENTER', c: 0, r: 5, clr: '#3b82f6' }, { t: 'DATA CENTER', c: MAP_COLS - 3, r: 5, clr: '#3b82f6' },
      { t: 'BLACK BOX', c: 13, r: 6, clr: '#6b21a8' }, { t: 'COMPUTE', c: 6.5, r: 6, clr: '#f59e0b' },
      { t: 'CIVILIANS', c: 12, r: 0, clr: '#10b981' }, { t: 'CRITICAL', c: 13, r: 14, clr: '#ef4444' },
    ];
    for (const l of labels) {
      this.add.text(this.mapOffsetX + l.c * TILE_SIZE, this.mapOffsetY + l.r * TILE_SIZE - 10, l.t, { fontSize: '7px', color: l.clr, fontFamily: 'monospace' });
    }
  }

  // ==== FOG OF WAR ====

  private generateFog(): void {
    for (let row = 0; row < MAP_ROWS; row++) {
      for (let col = 0; col < MAP_COLS; col++) {
        const tile = this.mapTiles[row][col];
        const shouldFog = tile.zoneType === 'black_box' || (col >= MAP_COLS - 5 && tile.zoneType !== 'civilian_sector');
        if (shouldFog) {
          const x = this.mapOffsetX + col * TILE_SIZE;
          const y = this.mapOffsetY + row * TILE_SIZE;
          const alpha = tile.zoneType === 'black_box' ? 0.85 : 0.6;
          const fog = this.add.rectangle(x + TILE_SIZE / 2, y + TILE_SIZE / 2, TILE_SIZE, TILE_SIZE, 0x000000, alpha).setDepth(5);
          tile.fogSprite = fog;
          tile.revealed = false;
        }
      }
    }
  }

  private revealArea(col: number, row: number, radius: number): void {
    for (let r = Math.max(0, row - radius); r <= Math.min(MAP_ROWS - 1, row + radius); r++) {
      for (let c = Math.max(0, col - radius); c <= Math.min(MAP_COLS - 1, col + radius); c++) {
        if (Math.abs(r - row) + Math.abs(c - col) > radius) continue;
        const tile = this.mapTiles[r]?.[c];
        if (!tile || tile.revealed || !tile.fogSprite) continue;
        if (tile.zoneType === 'black_box') continue; // Needs Interpretability Probe
        this.tweens.add({ targets: tile.fogSprite, alpha: 0, duration: 500, onComplete: () => { tile.fogSprite?.destroy(); tile.fogSprite = null; } });
        tile.revealed = true;
      }
    }
  }

  // ==== UNIT SPRITES ====

  private createUnitSpriteAt(unitId: string, faction: FactionId, col: number, row: number, defId: string): UnitSprite {
    const color = Phaser.Display.Color.HexStringToColor(FACTIONS[faction].color).color;
    const x = this.mapOffsetX + col * TILE_SIZE + TILE_SIZE / 2;
    const y = this.mapOffsetY + row * TILE_SIZE + TILE_SIZE / 2;

    const ring = this.add.graphics().setDepth(11).setVisible(false);
    ring.lineStyle(2, 0xffffff, 0.8);
    ring.strokeCircle(x, y, TILE_SIZE / 2 + 2);

    const rect = this.add.rectangle(x, y, TILE_SIZE - 6, TILE_SIZE - 6, color, 0.9).setStrokeStyle(2, 0xffffff, 0.5).setDepth(10);
    rect.setInteractive({ useHandCursor: true });
    // Single handler: select on click, detail panel on double-click
    let lastClickTime = 0;
    rect.on('pointerdown', () => {
      this.selectUnit(unitId, faction);
      const now = Date.now();
      if (now - lastClickTime < 400) {
        const unitDef = FACTIONS[faction].units.find(u => u.id === defId);
        if (unitDef) this.detailPanel.show(unitDef, faction);
      }
      lastClickTime = now;
    });

    const def = FACTIONS[faction].units.find(u => u.id === defId);
    const sym = def?.tier === 'ultimate' ? 'X' : def?.tier === 'elite' ? '+' : def?.tier === 'advanced' ? '*' : '.';
    const label = this.add.text(x, y, sym, { fontSize: '10px', color: '#fff', fontFamily: 'monospace', fontStyle: 'bold' }).setOrigin(0.5).setDepth(11);

    const hpBg = this.add.rectangle(x, y - TILE_SIZE / 2 - 4, TILE_SIZE - 6, 3, 0x333333).setDepth(12);
    const hpBar = this.add.rectangle(x, y - TILE_SIZE / 2 - 4, TILE_SIZE - 6, 3, COLORS.healthBar).setDepth(12);

    const us: UnitSprite = { unitId, faction, rect, hpBar, hpBg, selectionRing: ring, label, targetX: x, targetY: y, isMoving: false };
    this.unitSprites.set(unitId, us);
    return us;
  }

  private selectUnit(unitId: string, faction: FactionId): void {
    if (faction !== this.faction) return;
    this.clearSelection();
    this.selectedUnitIds.add(unitId);
    const s = this.unitSprites.get(unitId);
    if (s) { s.selectionRing.setVisible(true); playSelect(); }
  }

  private clearSelection(): void {
    for (const id of this.selectedUnitIds) {
      this.unitSprites.get(id)?.selectionRing.setVisible(false);
    }
    this.selectedUnitIds.clear();
  }

  private onTileClick(col: number, row: number): void {
    if (this.selectedUnitIds.size > 0) {
      this.moveSelectedUnits(col, row);
    }
  }

  private moveSelectedUnits(col: number, row: number): void {
    const units = Array.from(this.selectedUnitIds);
    units.forEach((id, i) => {
      const sprite = this.unitSprites.get(id);
      const unit = this.unitManager.getUnitById(id);
      if (!sprite || !unit) return;
      const oc = i % 3 - 1;
      const or_ = Math.floor(i / 3);
      const dc = Math.min(MAP_COLS - 1, Math.max(0, col + oc));
      const dr = Math.min(MAP_ROWS - 1, Math.max(0, row + or_));
      sprite.targetX = this.mapOffsetX + dc * TILE_SIZE + TILE_SIZE / 2;
      sprite.targetY = this.mapOffsetY + dr * TILE_SIZE + TILE_SIZE / 2;
      sprite.isMoving = true;
      unit.x = sprite.targetX;
      unit.y = sprite.targetY;
      this.revealArea(dc, dr, 3);
    });
    // Click indicator
    const cx = this.mapOffsetX + col * TILE_SIZE + TILE_SIZE / 2;
    const cy = this.mapOffsetY + row * TILE_SIZE + TILE_SIZE / 2;
    const ind = this.add.circle(cx, cy, 8, 0xffffff, 0.3).setDepth(15);
    this.tweens.add({ targets: ind, alpha: 0, scaleX: 2, scaleY: 2, duration: 400, onComplete: () => ind.destroy() });
    playClick();
  }

  private updateUnitMovement(dt: number): void {
    for (const [, sprite] of this.unitSprites) {
      if (!sprite.isMoving) continue;
      const speed = 120;
      const dx = sprite.targetX - sprite.rect.x;
      const dy = sprite.targetY - sprite.rect.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 2) {
        sprite.rect.setPosition(sprite.targetX, sprite.targetY);
        sprite.isMoving = false;
      } else {
        sprite.rect.x += (dx / dist) * speed * dt;
        sprite.rect.y += (dy / dist) * speed * dt;
      }
      sprite.hpBar.setPosition(sprite.rect.x, sprite.rect.y - TILE_SIZE / 2 - 4);
      sprite.hpBg.setPosition(sprite.rect.x, sprite.rect.y - TILE_SIZE / 2 - 4);
      sprite.label.setPosition(sprite.rect.x, sprite.rect.y);
      sprite.selectionRing.clear();
      sprite.selectionRing.lineStyle(2, 0xffffff, 0.8);
      sprite.selectionRing.strokeCircle(sprite.rect.x, sprite.rect.y, TILE_SIZE / 2 + 2);
    }
  }

  private pixelToTile(px: number, py: number): { col: number; row: number } {
    return { col: Math.floor((px - this.mapOffsetX) / TILE_SIZE), row: Math.floor((py - this.mapOffsetY) / TILE_SIZE) };
  }

  // ==== BUILD PANEL ====

  private createBuildPanel(): void {
    const panelW = 280;
    const rowH = 58;
    const panelH = 40 + this.factionDef.units.length * rowH + 10;
    this.buildPanel = this.add.container(GAME_WIDTH - panelW - 10, HUD_HEIGHT + 10).setDepth(20);

    const bg = this.add.graphics();
    bg.fillStyle(0x0a0a1a, 0.94);
    bg.fillRoundedRect(0, 0, panelW, panelH, 8);
    bg.lineStyle(2, COLORS.gold, 0.5);
    bg.strokeRoundedRect(0, 0, panelW, panelH, 8);
    this.buildPanel.add(bg);
    this.buildPanel.add(this.add.text(panelW / 2, 15, 'BUILD UNITS', { fontSize: '14px', color: '#d97706', fontFamily: 'monospace', fontStyle: 'bold', letterSpacing: 3 }).setOrigin(0.5));

    const fColor = Phaser.Display.Color.HexStringToColor(this.factionDef.color).color;

    this.factionDef.units.forEach((def, i) => {
      const y = 38 + i * rowH;

      // Row background
      const btnBg = this.add.graphics();
      btnBg.fillStyle(COLORS.darkPanel, 1);
      btnBg.fillRoundedRect(8, y, panelW - 16, rowH - 4, 4);
      btnBg.lineStyle(1, fColor, 0.3);
      btnBg.strokeRoundedRect(8, y, panelW - 16, rowH - 4, 4);
      this.buildPanel.add(btnBg);

      // Unit icon (pixel art pictogram)
      const iconSize = 36;
      const icon = drawUnitIcon(this, 14, y + (rowH - 4 - iconSize) / 2, def.id, this.faction, iconSize);
      this.buildPanel.add(icon);

      // Unit name
      const tierColors: Record<string, string> = { basic: '#94a3b8', advanced: '#3b82f6', elite: '#f59e0b', ultimate: '#ef4444' };
      const tierLabel = def.tier === 'ultimate' ? ' [ULT]' : def.tier === 'elite' ? ' [ELT]' : def.tier === 'advanced' ? ' [ADV]' : '';
      this.buildPanel.add(this.add.text(56, y + 6, def.name, { fontSize: '11px', color: '#e2e8f0', fontFamily: 'monospace', fontStyle: 'bold' }));
      if (tierLabel) {
        this.buildPanel.add(this.add.text(56 + def.name.length * 6.6 + 4, y + 7, tierLabel, { fontSize: '9px', color: tierColors[def.tier], fontFamily: 'monospace' }));
      }

      // Cost line with colored resource labels
      const costParts: { text: string; color: string }[] = [
        { text: `D:${def.cost.data}`, color: '#3b82f6' },
        { text: `C:${def.cost.compute}`, color: '#f59e0b' },
      ];
      if (def.cost.trust) costParts.push({ text: `T:${def.cost.trust}`, color: '#10b981' });
      let cx = 56;
      for (const part of costParts) {
        this.buildPanel.add(this.add.text(cx, y + 22, part.text, { fontSize: '9px', color: part.color, fontFamily: 'monospace' }));
        cx += part.text.length * 6 + 8;
      }

      // Short ability hint (truncated)
      const abilityHint = def.specialAbility.split(':')[0] || '';
      this.buildPanel.add(this.add.text(56, y + 36, abilityHint, { fontSize: '8px', color: '#475569', fontFamily: 'monospace' }));

      // Hit area
      const hit = this.add.rectangle(panelW / 2, y + (rowH - 4) / 2, panelW - 16, rowH - 4, 0x000000, 0).setInteractive({ useHandCursor: true });
      this.buildPanel.add(hit);
      hit.on('pointerover', () => { btnBg.clear(); btnBg.fillStyle(fColor, 0.12); btnBg.fillRoundedRect(8, y, panelW - 16, rowH - 4, 4); btnBg.lineStyle(1, fColor, 0.8); btnBg.strokeRoundedRect(8, y, panelW - 16, rowH - 4, 4); });
      hit.on('pointerout', () => { btnBg.clear(); btnBg.fillStyle(COLORS.darkPanel, 1); btnBg.fillRoundedRect(8, y, panelW - 16, rowH - 4, 4); btnBg.lineStyle(1, fColor, 0.3); btnBg.strokeRoundedRect(8, y, panelW - 16, rowH - 4, 4); });
      hit.on('pointerdown', () => this.buildUnitFromPanel(def));
    });
    this.buildPanel.setVisible(false);
  }

  private buildUnitFromPanel(def: UnitDefinition): void {
    const col = 3 + Math.floor(Math.random() * 3);
    const row = 6 + Math.floor(Math.random() * 5);
    const unit = this.unitManager.buildUnit(def.id, this.mapOffsetX + col * TILE_SIZE, this.mapOffsetY + row * TILE_SIZE);
    if (unit) { this.createUnitSpriteAt(unit.id, this.faction, col, row, def.id); playBuild(); this.showAlert(`${def.name} deployed!`, 1.5); }
    else this.showAlert('Cannot build - check resources or unit cap!', 2);
  }

  // ==== ENEMY AI ====

  private spawnEnemyWave(): void {
    const MAX_ENEMIES_ALIVE = 20;
    if (this.enemies.size >= MAX_ENEMIES_ALIVE) return;
    const n = Math.min(2 + this.waveNumber, 6, MAX_ENEMIES_ALIVE - this.enemies.size);
    const defs = FACTIONS.swarm.units.filter(u => u.tier === 'basic' || (this.waveNumber > 2 && u.tier === 'advanced'));
    if (defs.length === 0) return; // Guard against empty filter
    for (let i = 0; i < n; i++) {
      const def = defs[Math.floor(Math.random() * defs.length)];
      const col = MAP_COLS - 2 - Math.floor(Math.random() * 2);
      const row = 4 + Math.floor(Math.random() * 10);
      const id = `enemy_${this.enemyIdCounter++}`;
      const sprite = this.createUnitSpriteAt(id, 'swarm', col, row, def.id);
      this.enemies.set(id, { id, defId: def.id, col, row, hp: def.stats.hp, maxHp: def.stats.hp, attack: def.stats.attack, defense: def.stats.defense, speed: def.stats.speed, sprite, state: 'patrol', cooldown: 0 });
    }
  }

  private updateEnemyAI(dt: number): void {
    for (const [, enemy] of this.enemies) {
      if (enemy.state === 'dead') continue;
      enemy.cooldown = Math.max(0, enemy.cooldown - dt);

      let nearestDist = Infinity;
      let nearestId: string | null = null;
      for (const [uid, us] of this.unitSprites) {
        if (us.faction !== this.faction) continue;
        const dx = us.rect.x - enemy.sprite.rect.x;
        const dy = us.rect.y - enemy.sprite.rect.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < nearestDist) { nearestDist = d; nearestId = uid; }
      }

      if (nearestDist < TILE_SIZE * 1.5 && enemy.cooldown <= 0 && nearestId) {
        this.processEnemyAttack(enemy, nearestId);
        enemy.cooldown = 1.5;
      } else if (nearestDist < TILE_SIZE * 8 && nearestId) {
        const t = this.unitSprites.get(nearestId);
        if (t) { enemy.sprite.targetX = t.rect.x; enemy.sprite.targetY = t.rect.y; enemy.sprite.isMoving = true; }
      } else if (!enemy.sprite.isMoving) {
        const pc = 5 + Math.floor(Math.random() * 15);
        const pr = 3 + Math.floor(Math.random() * 12);
        enemy.sprite.targetX = this.mapOffsetX + pc * TILE_SIZE + TILE_SIZE / 2;
        enemy.sprite.targetY = this.mapOffsetY + pr * TILE_SIZE + TILE_SIZE / 2;
        enemy.sprite.isMoving = true;
      }
    }
  }

  private processEnemyAttack(enemy: EnemyUnit, targetId: string): void {
    const ts = this.unitSprites.get(targetId);
    const tu = this.unitManager.getUnitById(targetId);
    if (!ts || !tu) return;
    this.tweens.add({ targets: ts.rect, alpha: 0.3, duration: 100, yoyo: true });
    const dmg = Math.max(1, enemy.attack - tu.defense * 0.3);
    tu.hp -= dmg;
    playAttack();
    const pct = Math.max(0, tu.hp / tu.maxHp);
    ts.hpBar.setScale(pct, 1);
    ts.hpBar.setFillStyle(pct > 0.5 ? COLORS.healthBar : pct > 0.25 ? 0xf59e0b : COLORS.healthBarDamage);
    if (tu.hp <= 0) { this.destroyUnitSprite(targetId); playDestroy(); this.showAlert('Unit lost!', 2); this.resourceManager.loseTrust(5); }
    const dt = this.add.text(ts.rect.x, ts.rect.y - 20, `-${Math.floor(dmg)}`, { fontSize: '12px', color: '#ef4444', fontFamily: 'monospace', fontStyle: 'bold' }).setOrigin(0.5).setDepth(20);
    this.tweens.add({ targets: dt, y: dt.y - 30, alpha: 0, duration: 800, onComplete: () => dt.destroy() });
  }

  private destroyUnitSprite(id: string): void {
    const s = this.unitSprites.get(id);
    if (!s) return;
    const ex = this.add.circle(s.rect.x, s.rect.y, 4, 0xffffff, 1).setDepth(20);
    this.tweens.add({ targets: ex, scaleX: 3, scaleY: 3, alpha: 0, duration: 300, onComplete: () => ex.destroy() });
    s.rect.destroy(); s.hpBar.destroy(); s.hpBg.destroy(); s.selectionRing.destroy(); s.label.destroy();
    this.unitSprites.delete(id); this.selectedUnitIds.delete(id);
    // Also remove from enemies if it was an enemy
    this.enemies.delete(id);
  }

  // ==== RESOURCE GATHERING ====

  private processResourceGathering(dt: number): void {
    for (const [, sprite] of this.unitSprites) {
      if (sprite.faction !== this.faction) continue;
      const pos = this.pixelToTile(sprite.rect.x, sprite.rect.y);
      const tile = this.mapTiles[pos.row]?.[pos.col];
      if (!tile) continue;
      const zone = MAP_ZONES[tile.zoneType];
      if (!zone || !zone.resourceYield) continue;
      if (zone.resourceYield.data > 0) this.resourceManager.addData(zone.resourceYield.data * dt * 0.3);
      if (zone.resourceYield.compute > 0) this.resourceManager.addCompute(zone.resourceYield.compute * dt * 0.2);
      if (zone.resourceYield.trust > 0) this.resourceManager.addTrust(zone.resourceYield.trust * dt * 0.1);
      if (zone.resourceYield.data > 3 && this.gatherSoundCooldown <= 0) { playGather(); this.gatherSoundCooldown = 2; }
    }
  }

  // ==== ETHICAL DILEMMA ====

  private triggerEthicalDilemma(): void {
    const missions = CAMPAIGN_MISSIONS.filter(m => m.ethicalDilemma);
    if (this.dilemmasShown >= missions.length) return;
    const mission = missions[this.dilemmasShown];
    if (!mission.ethicalDilemma) return;
    this.dilemmaActive = true;
    this.dilemmaTimer = 0;
    this.dilemmasShown++;
    playDilemma();
    this.showDilemmaUI(mission.ethicalDilemma, mission.name);
  }

  private showDilemmaUI(dilemma: EthicalDilemma, missionName: string): void {
    this.dilemmaContainer = this.add.container(0, 0).setDepth(50);
    this.dilemmaContainer.add(this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.7));

    const pw = 700, ph = 400;
    const px = (GAME_WIDTH - pw) / 2, py = (GAME_HEIGHT - ph) / 2;
    const panel = this.add.graphics();
    panel.fillStyle(0x0f172a, 0.98);
    panel.fillRoundedRect(px, py, pw, ph, 12);
    panel.lineStyle(3, COLORS.gold, 0.8);
    panel.strokeRoundedRect(px, py, pw, ph, 12);
    panel.fillStyle(COLORS.gold, 0.8);
    panel.fillRoundedRect(px, py, pw, 6, { tl: 12, tr: 12, bl: 0, br: 0 });
    this.dilemmaContainer.add(panel);

    this.dilemmaContainer.add(this.add.text(GAME_WIDTH / 2, py + 30, '! ETHICAL DILEMMA !', { fontSize: '18px', color: '#d97706', fontFamily: 'monospace', fontStyle: 'bold', letterSpacing: 4 }).setOrigin(0.5));
    this.dilemmaContainer.add(this.add.text(GAME_WIDTH / 2, py + 55, missionName, { fontSize: '12px', color: '#94a3b8', fontFamily: 'monospace' }).setOrigin(0.5));
    this.dilemmaContainer.add(this.add.text(GAME_WIDTH / 2, py + 90, dilemma.prompt, { fontSize: '14px', color: '#e2e8f0', fontFamily: 'monospace', wordWrap: { width: pw - 60 }, align: 'center' }).setOrigin(0.5));

    dilemma.choices.forEach((choice, i) => {
      const cy = py + 140 + i * 80;
      const cbg = this.add.graphics();
      cbg.fillStyle(COLORS.darkPanel, 1);
      cbg.fillRoundedRect(px + 30, cy, pw - 60, 65, 6);
      cbg.lineStyle(1, COLORS.gold, 0.3);
      cbg.strokeRoundedRect(px + 30, cy, pw - 60, 65, 6);
      this.dilemmaContainer!.add(cbg);
      this.dilemmaContainer!.add(this.add.text(px + 50, cy + 10, choice.label, { fontSize: '14px', color: '#fff', fontFamily: 'monospace', fontStyle: 'bold' }));
      this.dilemmaContainer!.add(this.add.text(px + 50, cy + 30, choice.description, { fontSize: '10px', color: '#94a3b8', fontFamily: 'monospace', wordWrap: { width: pw - 120 } }));
      const impacts: string[] = [];
      if (choice.trustChange !== 0) impacts.push(`${choice.trustChange > 0 ? '+' : ''}${choice.trustChange} Trust`);
      if (choice.insightChange > 0) impacts.push(`+${choice.insightChange} Insight`);
      if (choice.authorityChange !== 0) impacts.push(`${choice.authorityChange > 0 ? '+' : ''}${choice.authorityChange} Authority`);
      this.dilemmaContainer!.add(this.add.text(px + pw - 60, cy + 10, impacts.join(' | '), { fontSize: '9px', color: choice.trustChange >= 0 ? '#22c55e' : '#ef4444', fontFamily: 'monospace' }).setOrigin(1, 0));
      const hit = this.add.rectangle(GAME_WIDTH / 2, cy + 32, pw - 60, 65, 0x000000, 0).setInteractive({ useHandCursor: true });
      hit.on('pointerover', () => { cbg.clear(); cbg.fillStyle(COLORS.gold, 0.1); cbg.fillRoundedRect(px + 30, cy, pw - 60, 65, 6); cbg.lineStyle(2, COLORS.gold, 0.8); cbg.strokeRoundedRect(px + 30, cy, pw - 60, 65, 6); });
      hit.on('pointerout', () => { cbg.clear(); cbg.fillStyle(COLORS.darkPanel, 1); cbg.fillRoundedRect(px + 30, cy, pw - 60, 65, 6); cbg.lineStyle(1, COLORS.gold, 0.3); cbg.strokeRoundedRect(px + 30, cy, pw - 60, 65, 6); });
      hit.on('pointerdown', () => this.resolveDilemma(choice));
      this.dilemmaContainer!.add(hit);
    });
  }

  private resolveDilemma(choice: { label: string; trustChange: number; insightChange: number; authorityChange: number; endingImpact: string }): void {
    if (choice.trustChange > 0) this.resourceManager.addTrust(choice.trustChange);
    if (choice.trustChange < 0) this.resourceManager.loseTrust(Math.abs(choice.trustChange));
    if (choice.insightChange > 0) this.resourceManager.addInsight(choice.insightChange);
    if (choice.insightChange < 0) this.resourceManager.spendInsight(Math.abs(choice.insightChange));
    if (choice.authorityChange > 0) this.resourceManager.addAuthority(choice.authorityChange);
    if (choice.authorityChange < 0) this.resourceManager.spendAuthority(Math.abs(choice.authorityChange));
    this.dilemmaContainer?.destroy(true);
    this.dilemmaContainer = null;
    this.dilemmaActive = false;
    this.dilemmaTriggerTime = 60 + Math.random() * 30;
    this.showAlert(`Decision: "${choice.label}" applied!`, 3);
    playClick();
  }

  // ==== HUD ====

  private createHUD(): void {
    const hBg = this.add.graphics().setDepth(30);
    hBg.fillStyle(COLORS.darkPanel, 0.95); hBg.fillRect(0, 0, GAME_WIDTH, HUD_HEIGHT);
    hBg.lineStyle(2, COLORS.gold, 0.3); hBg.lineBetween(0, HUD_HEIGHT, GAME_WIDTH, HUD_HEIGHT);

    this.add.text(15, 8, this.factionDef.name.toUpperCase(), { fontSize: '16px', color: this.factionDef.color, fontFamily: 'monospace', fontStyle: 'bold', letterSpacing: 2 }).setDepth(31);
    this.add.text(15, 28, `"${this.factionDef.philosophy}"`, { fontSize: '9px', color: '#64748b', fontFamily: 'monospace', fontStyle: 'italic' }).setDepth(31);

    const rx = 300, ry = 8, sp = 140;
    const mkL = (x: number, t: string, c: string) => this.add.text(x, ry, t, { fontSize: '9px', color: c, fontFamily: 'monospace' }).setDepth(31);
    mkL(rx, 'DATA', '#3b82f6'); mkL(rx + sp, 'COMPUTE', '#f59e0b'); mkL(rx + sp * 2, 'TRUST', '#10b981');
    mkL(rx + sp * 3, this.factionDef.uniqueResource.toUpperCase(), this.factionDef.color); mkL(GAME_WIDTH - 130, 'UNITS', '#64748b');

    const mkV = (x: number, c: string) => this.add.text(x, ry + 14, '0', { fontSize: '18px', color: c, fontFamily: 'monospace', fontStyle: 'bold' }).setDepth(31);
    this.resourceTexts = {
      data: mkV(rx, '#fff'), compute: mkV(rx + sp, '#fff'), trust: mkV(rx + sp * 2, '#fff'),
      special: mkV(rx + sp * 3, this.factionDef.color),
      unitCap: this.add.text(GAME_WIDTH - 130, ry + 14, '0/10', { fontSize: '16px', color: '#94a3b8', fontFamily: 'monospace' }).setDepth(31),
      wave: this.add.text(60, 50, '0', { fontSize: '12px', color: '#ef4444', fontFamily: 'monospace', fontStyle: 'bold' }).setDepth(31),
    };

    this.add.rectangle(rx + sp * 2 + 50, ry + 42, 100, 6, 0x1a1a2e).setDepth(31);
    this.trustBar = this.add.rectangle(rx + sp * 2 + 50, ry + 42, 100, 6, COLORS.resourceTrust).setDepth(31);

    this.add.text(15, 50, 'WAVE:', { fontSize: '9px', color: '#ef4444', fontFamily: 'monospace' }).setDepth(31);
    this.add.text(15, 64, '[B] Build  [I] Info  [A] All  [D] Deselect  [Space] Pause', { fontSize: '8px', color: '#475569', fontFamily: 'monospace' }).setDepth(31);

    this.alertText = this.add.text(GAME_WIDTH / 2, HUD_HEIGHT + 15, '', {
      fontSize: '12px', color: '#d97706', fontFamily: 'monospace', fontStyle: 'bold',
      backgroundColor: '#0a0a1aCC', padding: { x: 12, y: 4 },
    }).setOrigin(0.5).setDepth(25).setVisible(false);
  }

  private updateHUD(): void {
    const res = this.resourceManager.getResources();
    this.resourceTexts.data.setText(Math.floor(res.data).toString());
    this.resourceTexts.compute.setText(Math.floor(res.compute).toString());
    this.resourceTexts.trust.setText(Math.floor(res.trust).toString());
    let sv = 0;
    if (this.faction === 'vanguard') sv = res.insight;
    else if (this.faction === 'council') sv = res.authority;
    else if (this.faction === 'swarm') sv = res.exploitPoints;
    this.resourceTexts.special.setText(Math.floor(sv).toString());
    this.resourceTexts.unitCap.setText(`${this.unitManager.getUnitCount()}/${this.resourceManager.getUnitCap()}`);
    this.resourceTexts.wave.setText(this.waveNumber.toString());
    this.trustBar.setScale(res.trust / BALANCE.maxTrust, 1);
  }

  private showAlert(msg: string, dur: number): void {
    this.alertText.setText(msg); this.alertText.setVisible(true); this.alertTimer = dur;
  }

  // ==== MINIMAP ====

  private createMinimap(): void {
    const mx = GAME_WIDTH - MINIMAP_SIZE - 10, my = GAME_HEIGHT - MINIMAP_SIZE - 10;
    const bg = this.add.graphics().setDepth(25);
    bg.fillStyle(0x0a0a0a, 0.8); bg.fillRect(mx - 2, my - 2, MINIMAP_SIZE + 4, MINIMAP_SIZE + 4);
    bg.lineStyle(1, COLORS.gold, 0.5); bg.strokeRect(mx - 2, my - 2, MINIMAP_SIZE + 4, MINIMAP_SIZE + 4);
    this.add.text(mx, my - 14, 'MINIMAP', { fontSize: '8px', color: '#64748b', fontFamily: 'monospace' }).setDepth(26);
    this.minimapGraphics = this.add.graphics().setDepth(26);
  }

  private updateMinimap(): void {
    this.minimapGraphics.clear();
    const mx = GAME_WIDTH - MINIMAP_SIZE - 10, my = GAME_HEIGHT - MINIMAP_SIZE - 10;
    const tw = MINIMAP_SIZE / MAP_COLS, th = MINIMAP_SIZE / MAP_ROWS;
    for (let r = 0; r < MAP_ROWS; r++) {
      for (let c = 0; c < MAP_COLS; c++) {
        const tile = this.mapTiles[r][c];
        this.minimapGraphics.fillStyle(tile.revealed ? this.getZoneColor(tile.zoneType) : 0x000000, tile.revealed ? 0.6 : 1);
        this.minimapGraphics.fillRect(mx + c * tw, my + r * th, tw, th);
      }
    }
    for (const [, s] of this.unitSprites) {
      const pos = this.pixelToTile(s.rect.x, s.rect.y);
      const clr = s.faction === this.faction ? Phaser.Display.Color.HexStringToColor(this.factionDef.color).color : COLORS.swarm;
      this.minimapGraphics.fillStyle(clr, 1);
      this.minimapGraphics.fillRect(mx + pos.col * tw, my + pos.row * th, tw * 2, th * 2);
    }
  }

  // ==== WORKER SYSTEM ====

  private initWorkerSystem(): void {
    this.workerSprites = new Map();
    this.nodeSprites = new Map();
    this.workerSystem = new WorkerSystem(
      this.faction, this.resourceManager,
      TILE_SIZE, this.mapOffsetX, this.mapOffsetY,
    );

    // Register resource nodes ONLY at strategic zones (not open_web)
    const nodeZones = new Set<ZoneType>(['data_center', 'compute_cluster', 'civilian_sector', 'research_lab', 'critical_infrastructure']);
    const placed = new Set<string>();
    let nodeId = 0;

    for (let row = 0; row < MAP_ROWS; row++) {
      for (let col = 0; col < MAP_COLS; col++) {
        const tile = this.mapTiles[row][col];
        if (!nodeZones.has(tile.zoneType)) continue;
        // One node per 3x3 cluster to avoid overload
        const ck = `${Math.floor(col / 3)}_${Math.floor(row / 3)}_${tile.zoneType}`;
        if (placed.has(ck)) continue;
        placed.add(ck);

        const configs: Record<string, { type: 'data' | 'compute' | 'trust'; cap: number; rate: number; mw: number }> = {
          data_center: { type: 'data', cap: 600, rate: 5, mw: 3 },
          compute_cluster: { type: 'compute', cap: 350, rate: 4, mw: 2 },
          civilian_sector: { type: 'trust', cap: 250, rate: 2, mw: 2 },
          research_lab: { type: 'data', cap: 400, rate: 6, mw: 2 },
          critical_infrastructure: { type: 'trust', cap: 400, rate: 3, mw: 2 },
        };
        const cfg = configs[tile.zoneType];
        if (!cfg) continue;
        const node: ResourceNodeDef = {
          id: `node_${nodeId++}`, type: cfg.type, col, row,
          capacity: cfg.cap, remaining: cfg.cap, harvestRate: cfg.rate, maxWorkers: cfg.mw,
          isPoisoned: false, controlledBy: null,
        };
        this.workerSystem.registerNode(node);
        this.createNodeSprite(node);
      }
    }

    // Callbacks for visual effects
    this.workerSystem.onWorkerCreated = (w) => this.createWorkerSprite(w);
    this.workerSystem.onWorkerStateChanged = (w) => this.onWorkerStateChange(w);
    this.workerSystem.onNodeUpdated = (n) => this.updateNodeSprite(n);
    this.workerSystem.onResourceDelivered = (w, type, amount) => {
      // Floating "+X" text at base
      const color = type === 'data' ? '#3b82f6' : type === 'compute' ? '#f59e0b' : '#10b981';
      const txt = this.add.text(w.pixelX, w.pixelY - 15, `+${Math.floor(amount)}`, {
        fontSize: '10px', color, fontFamily: 'monospace', fontStyle: 'bold',
      }).setOrigin(0.5).setDepth(18);
      this.tweens.add({ targets: txt, y: txt.y - 20, alpha: 0, duration: 800, onComplete: () => txt.destroy() });
      if (this.gatherSoundCooldown <= 0) { playGather(); this.gatherSoundCooldown = 1; }
    };

    // Spawn starting workers (3 for player)
    const workerNames: Record<string, string> = {
      vanguard: 'Data Analyst', swarm: 'Exploit Scout', council: 'Field Auditor',
    };
    for (let i = 0; i < 3; i++) {
      const col = 3 + (i % 2);
      const row = 7 + Math.floor(i / 2);
      this.workerSystem.spawnWorker(col, row);
    }
  }

  private createNodeSprite(node: ResourceNodeDef): void {
    const px = this.mapOffsetX + node.col * TILE_SIZE + TILE_SIZE / 2;
    const py = this.mapOffsetY + node.row * TILE_SIZE + TILE_SIZE / 2;

    const g = this.add.graphics().setDepth(3);
    const nodeColor = node.type === 'data' ? 0x3b82f6 : node.type === 'compute' ? 0xf59e0b : 0x10b981;

    // Crystal/node shape
    g.fillStyle(nodeColor, 0.4);
    g.beginPath();
    g.moveTo(px, py - 8);
    g.lineTo(px + 7, py);
    g.lineTo(px, py + 8);
    g.lineTo(px - 7, py);
    g.closePath();
    g.fillPath();
    g.lineStyle(1, nodeColor, 0.7);
    g.strokePath();

    // Inner glow
    g.fillStyle(nodeColor, 0.6);
    g.fillCircle(px, py, 3);

    // Capacity bar bg
    const barW = TILE_SIZE - 8;
    const capBg = this.add.rectangle(px, py + TILE_SIZE / 2 + 2, barW, 3, 0x1a1a2e).setDepth(4);
    const capBar = this.add.rectangle(px, py + TILE_SIZE / 2 + 2, barW, 3, nodeColor).setDepth(4);

    // Label
    const typeLabel = node.type === 'data' ? 'D' : node.type === 'compute' ? 'C' : 'T';
    const label = this.add.text(px, py - 12, typeLabel, {
      fontSize: '7px', color: node.type === 'data' ? '#3b82f6' : node.type === 'compute' ? '#f59e0b' : '#10b981',
      fontFamily: 'monospace', fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(4);

    this.nodeSprites.set(node.id, { base: g, capacityBar: capBar, capacityBg: capBg, label });
  }

  private updateNodeSprite(node: ResourceNodeDef): void {
    const sprite = this.nodeSprites.get(node.id);
    if (!sprite) return;
    const pct = node.remaining / node.capacity;
    sprite.capacityBar.setScale(Math.max(0, pct), 1);
    if (pct <= 0) {
      sprite.base.setAlpha(0.2);
      sprite.label.setText('--');
    }
  }

  private createWorkerSprite(worker: WorkerUnit): void {
    const fColor = Phaser.Display.Color.HexStringToColor(this.factionDef.color).color;
    const size = TILE_SIZE - 10;

    // Worker body - smaller than combat units, rounded
    const body = this.add.rectangle(worker.pixelX, worker.pixelY, size, size, fColor, 0.85)
      .setStrokeStyle(1.5, 0xffffff, 0.4).setDepth(9);

    // Carry indicator (hidden until carrying)
    const carryInd = this.add.rectangle(worker.pixelX + size / 2, worker.pixelY - size / 2, 5, 5, 0x3b82f6, 0)
      .setDepth(10);

    // HP bar
    const hpBg = this.add.rectangle(worker.pixelX, worker.pixelY - size / 2 - 4, size, 2, 0x333333).setDepth(10);
    const hpBar = this.add.rectangle(worker.pixelX, worker.pixelY - size / 2 - 4, size, 2, COLORS.healthBar).setDepth(10);

    // State text (tiny)
    const stateText = this.add.text(worker.pixelX, worker.pixelY + size / 2 + 4, 'W', {
      fontSize: '6px', color: '#94a3b8', fontFamily: 'monospace',
    }).setOrigin(0.5).setDepth(10);

    // Make clickable - click to select, right-click to reassign
    body.setInteractive({ useHandCursor: true });
    body.on('pointerdown', () => {
      this.showAlert('Worker selected - click a resource node to reassign', 2);
      // Store selected worker for reassignment
      this.selectedWorkerId = worker.id;
    });

    this.workerSprites.set(worker.id, { body, carryIndicator: carryInd, hpBar, hpBg, stateText });
  }

  private onWorkerStateChange(worker: WorkerUnit): void {
    const sprite = this.workerSprites.get(worker.id);
    if (!sprite) return;

    if (worker.state === 'dead') {
      // Death effect
      const ex = this.add.circle(worker.pixelX, worker.pixelY, 4, 0xffffff, 1).setDepth(20);
      this.tweens.add({ targets: ex, scaleX: 2, scaleY: 2, alpha: 0, duration: 300, onComplete: () => ex.destroy() });
      sprite.body.destroy();
      sprite.carryIndicator.destroy();
      sprite.hpBar.destroy();
      sprite.hpBg.destroy();
      sprite.stateText.destroy();
      this.workerSprites.delete(worker.id);
      playDestroy();
      return;
    }

    // Update state label
    const stateLabels: Record<string, string> = {
      idle: 'IDLE', moving_to_node: 'MOVE', harvesting: 'MINE', returning: 'HAUL',
    };
    sprite.stateText.setText(stateLabels[worker.state] || '?');
    sprite.stateText.setColor(
      worker.state === 'harvesting' ? '#f59e0b' :
      worker.state === 'returning' ? '#22c55e' :
      worker.state === 'moving_to_node' ? '#3b82f6' : '#64748b'
    );
  }

  private updateWorkerSprites(): void {
    for (const worker of this.workerSystem.getWorkers()) {
      const sprite = this.workerSprites.get(worker.id);
      if (!sprite) continue;

      // Smooth position update
      sprite.body.setPosition(worker.pixelX, worker.pixelY);
      sprite.hpBar.setPosition(worker.pixelX, worker.pixelY - (TILE_SIZE - 10) / 2 - 4);
      sprite.hpBg.setPosition(worker.pixelX, worker.pixelY - (TILE_SIZE - 10) / 2 - 4);
      sprite.stateText.setPosition(worker.pixelX, worker.pixelY + (TILE_SIZE - 10) / 2 + 4);
      sprite.carryIndicator.setPosition(worker.pixelX + (TILE_SIZE - 10) / 2, worker.pixelY - (TILE_SIZE - 10) / 2);

      // Carry indicator
      if (worker.carryAmount > 0) {
        const carryColor = worker.carryType === 'data' ? 0x3b82f6 : worker.carryType === 'compute' ? 0xf59e0b : 0x10b981;
        sprite.carryIndicator.setFillStyle(carryColor, 1);
        // Pulsing effect while carrying
        sprite.carryIndicator.setScale(0.8 + Math.sin(Date.now() / 200) * 0.3);
      } else {
        sprite.carryIndicator.setFillStyle(0x000000, 0);
      }

      // HP bar
      const hpPct = worker.hp / worker.maxHp;
      sprite.hpBar.setScale(hpPct, 1);

      // Harvesting animation - subtle pulse
      if (worker.state === 'harvesting') {
        const pulse = 0.85 + Math.sin(Date.now() / 300) * 0.1;
        sprite.body.setScale(pulse);
      } else {
        sprite.body.setScale(1);
      }
    }
  }

  // ==== SPAWNING & INPUT ====

  private spawnStartingUnits(): void {
    const workerDef = this.factionDef.units.find(u => u.tier === 'basic');
    const scoutDef = this.factionDef.units.filter(u => u.tier === 'basic')[1] || workerDef;
    if (!workerDef) return;
    for (let i = 0; i < 4; i++) {
      const c = 2 + (i % 2), r = 7 + Math.floor(i / 2);
      const unit = this.unitManager.buildUnit(workerDef.id, this.mapOffsetX + c * TILE_SIZE, this.mapOffsetY + r * TILE_SIZE);
      if (unit) this.createUnitSpriteAt(unit.id, this.faction, c, r, workerDef.id);
    }
    if (scoutDef) {
      const unit = this.unitManager.buildUnit(scoutDef.id, this.mapOffsetX + 4 * TILE_SIZE, this.mapOffsetY + 8 * TILE_SIZE);
      if (unit) this.createUnitSpriteAt(unit.id, this.faction, 4, 8, scoutDef.id);
    }
  }

  private setupInput(): void {
    this.game.canvas.addEventListener('contextmenu', this.ctxMenuHandler);
    this.events.on('shutdown', () => {
      this.game.canvas.removeEventListener('contextmenu', this.ctxMenuHandler);
    });
    this.input.keyboard?.on('keydown-B', () => { this.buildPanelVisible = !this.buildPanelVisible; this.buildPanel.setVisible(this.buildPanelVisible); playClick(); });
    this.input.keyboard?.on('keydown-ESC', () => { if (this.detailPanel.getIsVisible()) { this.detailPanel.hide(); } else if (this.buildPanelVisible) { this.buildPanelVisible = false; this.buildPanel.setVisible(false); } else this.scene.start('MenuScene'); });
    this.input.keyboard?.on('keydown-I', () => {
      // Show detail panel for first selected unit
      if (this.selectedUnitIds.size > 0) {
        const id = Array.from(this.selectedUnitIds)[0];
        const sprite = this.unitSprites.get(id);
        if (sprite) {
          const unitInst = this.unitManager.getUnitById(id);
          if (unitInst) {
            const def = FACTIONS[sprite.faction].units.find(u => u.id === unitInst.definitionId);
            if (def) this.detailPanel.toggle(def, sprite.faction);
          }
        }
      }
    });
    this.input.keyboard?.on('keydown-A', () => { this.clearSelection(); for (const [id, s] of this.unitSprites) { if (s.faction === this.faction) { this.selectedUnitIds.add(id); s.selectionRing.setVisible(true); } } playSelect(); });
    this.input.keyboard?.on('keydown-D', () => this.clearSelection());
    this.input.keyboard?.on('keydown-SPACE', () => { this.isPaused = !this.isPaused; this.showAlert(this.isPaused ? 'PAUSED' : 'RESUMED', 1); });
    this.input.keyboard?.on('keydown-TAB', (e: KeyboardEvent) => {
      e.preventDefault();
      if (this.enemies.size > 0) {
        const enemy = Array.from(this.enemies.values())[0];
        const def = FACTIONS.swarm.units.find(u => u.id === enemy.defId);
        if (def) this.scene.start('BattleScene', { faction: this.faction, enemyUnit: def });
      }
    });
  }
}
