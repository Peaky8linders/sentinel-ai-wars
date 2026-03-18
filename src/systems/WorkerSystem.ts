/**
 * WorkerSystem - StarCraft-style resource gathering
 *
 * Workers follow a cycle: IDLE -> MOVING_TO_NODE -> HARVESTING -> RETURNING -> IDLE
 * Each faction has a unique worker type with special gathering bonuses:
 *   - Vanguard "Alignment Researcher": Generates Insight while harvesting + passive conversion aura
 *   - Swarm "Exploit Scout": Harvests faster but can poison nodes it touches
 *   - Council "Compliance Auditor": Slower harvest but generates Authority near neutral buildings
 *
 * Resource nodes have capacity, visual depletion indicators, and can be contested.
 */

import { BALANCE } from '../config';
import { FactionId, FACTIONS } from '../data/factions';
import { ResourceManager } from './ResourceManager';

export type WorkerState = 'idle' | 'moving_to_node' | 'harvesting' | 'returning' | 'dead';

export interface ResourceNodeDef {
  id: string;
  type: 'data' | 'compute' | 'trust';
  col: number;
  row: number;
  capacity: number;       // Total resource available
  remaining: number;      // Current remaining
  harvestRate: number;     // Base units per second per worker
  maxWorkers: number;      // Max simultaneous workers
  isPoisoned: boolean;
  controlledBy: FactionId | null;
}

export interface WorkerUnit {
  id: string;
  faction: FactionId;
  col: number;
  row: number;
  pixelX: number;
  pixelY: number;
  targetPixelX: number;
  targetPixelY: number;
  state: WorkerState;
  assignedNodeId: string | null;
  carryAmount: number;     // Resources currently carrying
  carryType: 'data' | 'compute' | 'trust' | null;
  maxCarry: number;
  harvestTimer: number;    // Time spent harvesting current load
  harvestDuration: number; // Time to fill one carry load
  speed: number;           // Pixels per second
  hp: number;
  maxHp: number;
  // Base location (where to return resources)
  baseCol: number;
  baseRow: number;
  // Faction-specific traits
  insightGenRate: number;       // Vanguard: Insight per harvest cycle
  authorityGenRate: number;     // Council: Authority per harvest cycle
  poisonChance: number;         // Swarm: chance to poison node on harvest
  harvestSpeedMultiplier: number;
}

export class WorkerSystem {
  private workers: Map<string, WorkerUnit> = new Map();
  private nodes: Map<string, ResourceNodeDef> = new Map();
  private faction: FactionId;
  private resourceManager: ResourceManager;
  private nextWorkerId = 0;
  private tileSize: number;
  private mapOffsetX: number;
  private mapOffsetY: number;

  // Callbacks for the scene to create/update visuals
  onWorkerCreated?: (worker: WorkerUnit) => void;
  onWorkerStateChanged?: (worker: WorkerUnit) => void;
  onNodeUpdated?: (node: ResourceNodeDef) => void;
  onResourceDelivered?: (worker: WorkerUnit, type: string, amount: number) => void;

  constructor(
    faction: FactionId,
    resourceManager: ResourceManager,
    tileSize: number,
    mapOffsetX: number,
    mapOffsetY: number,
  ) {
    this.faction = faction;
    this.resourceManager = resourceManager;
    this.tileSize = tileSize;
    this.mapOffsetX = mapOffsetX;
    this.mapOffsetY = mapOffsetY;
  }

  // ---- Node Management ----

  registerNode(node: ResourceNodeDef): void {
    this.nodes.set(node.id, node);
  }

  getNodes(): ResourceNodeDef[] {
    return Array.from(this.nodes.values());
  }

  getNode(id: string): ResourceNodeDef | undefined {
    return this.nodes.get(id);
  }

  // ---- Worker Management ----

  getWorkers(): WorkerUnit[] {
    return Array.from(this.workers.values()).filter(w => w.state !== 'dead');
  }

  getWorker(id: string): WorkerUnit | undefined {
    return this.workers.get(id);
  }

  getWorkerCount(): number {
    return this.getWorkers().length;
  }

  spawnWorker(col: number, row: number): WorkerUnit {
    const id = `worker_${this.nextWorkerId++}`;
    const px = this.colToPixel(col);
    const py = this.rowToPixel(row);

    // Faction-specific traits
    const traits = this.getFactionTraits();

    const worker: WorkerUnit = {
      id, faction: this.faction,
      col, row, pixelX: px, pixelY: py,
      targetPixelX: px, targetPixelY: py,
      state: 'idle',
      assignedNodeId: null,
      carryAmount: 0,
      carryType: null,
      maxCarry: traits.maxCarry,
      harvestTimer: 0,
      harvestDuration: traits.harvestDuration,
      speed: traits.speed,
      hp: traits.hp,
      maxHp: traits.hp,
      baseCol: col, baseRow: row,
      insightGenRate: traits.insightGenRate,
      authorityGenRate: traits.authorityGenRate,
      poisonChance: traits.poisonChance,
      harvestSpeedMultiplier: traits.harvestSpeedMultiplier,
    };

    this.workers.set(id, worker);
    this.onWorkerCreated?.(worker);
    return worker;
  }

  private getFactionTraits() {
    switch (this.faction) {
      case 'vanguard':
        return {
          hp: 45, speed: 90, maxCarry: 8, harvestDuration: 3.0,
          insightGenRate: 2, authorityGenRate: 0, poisonChance: 0, harvestSpeedMultiplier: 1.0,
        };
      case 'swarm':
        return {
          hp: 25, speed: 130, maxCarry: 5, harvestDuration: 1.5,
          insightGenRate: 0, authorityGenRate: 0, poisonChance: 0.05, harvestSpeedMultiplier: 1.5,
        };
      case 'council':
        return {
          hp: 50, speed: 75, maxCarry: 10, harvestDuration: 4.0,
          insightGenRate: 0, authorityGenRate: 3, poisonChance: 0, harvestSpeedMultiplier: 0.8,
        };
      default:
        return {
          hp: 40, speed: 100, maxCarry: 8, harvestDuration: 3.0,
          insightGenRate: 0, authorityGenRate: 0, poisonChance: 0, harvestSpeedMultiplier: 1.0,
        };
    }
  }

  /**
   * Assign a worker to a resource node. Worker will begin moving toward it.
   */
  assignToNode(workerId: string, nodeId: string): boolean {
    const worker = this.workers.get(workerId);
    const node = this.nodes.get(nodeId);
    if (!worker || !node || worker.state === 'dead') return false;
    if (node.remaining <= 0) return false;

    // Check max workers at this node
    const workersAtNode = this.getWorkers().filter(w => w.assignedNodeId === nodeId && w.state !== 'idle');
    if (workersAtNode.length >= node.maxWorkers) return false;

    worker.assignedNodeId = nodeId;
    worker.state = 'moving_to_node';
    worker.targetPixelX = this.colToPixel(node.col);
    worker.targetPixelY = this.rowToPixel(node.row);
    worker.carryType = node.type;
    this.onWorkerStateChanged?.(worker);
    return true;
  }

  /**
   * Auto-assign an idle worker to the nearest available node.
   */
  autoAssign(workerId: string): boolean {
    const worker = this.workers.get(workerId);
    if (!worker || worker.state !== 'idle') return false;

    let bestNode: ResourceNodeDef | null = null;
    let bestDist = Infinity;

    for (const node of this.nodes.values()) {
      if (node.remaining <= 0) continue;
      const workersAtNode = this.getWorkers().filter(w => w.assignedNodeId === node.id && w.state !== 'idle');
      if (workersAtNode.length >= node.maxWorkers) continue;

      const dx = node.col - worker.col;
      const dy = node.row - worker.row;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < bestDist) {
        bestDist = dist;
        bestNode = node;
      }
    }

    if (bestNode) {
      return this.assignToNode(workerId, bestNode.id);
    }
    return false;
  }

  // ---- Main Update Loop ----

  tick(dt: number): void {
    for (const worker of this.workers.values()) {
      if (worker.state === 'dead') continue;

      switch (worker.state) {
        case 'idle':
          // Auto-assign after brief idle
          this.autoAssign(worker.id);
          break;

        case 'moving_to_node':
          this.moveWorker(worker, dt);
          if (this.hasArrived(worker)) {
            worker.state = 'harvesting';
            worker.harvestTimer = 0;
            this.onWorkerStateChanged?.(worker);
          }
          break;

        case 'harvesting':
          this.processHarvesting(worker, dt);
          break;

        case 'returning':
          this.moveWorker(worker, dt);
          if (this.hasArrived(worker)) {
            this.deliverResources(worker);
          }
          break;
      }

      // Update grid position
      worker.col = Math.floor((worker.pixelX - this.mapOffsetX) / this.tileSize);
      worker.row = Math.floor((worker.pixelY - this.mapOffsetY) / this.tileSize);
    }
  }

  private moveWorker(worker: WorkerUnit, dt: number): void {
    const dx = worker.targetPixelX - worker.pixelX;
    const dy = worker.targetPixelY - worker.pixelY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 2) {
      worker.pixelX = worker.targetPixelX;
      worker.pixelY = worker.targetPixelY;
      return;
    }

    const step = worker.speed * dt;
    worker.pixelX += (dx / dist) * step;
    worker.pixelY += (dy / dist) * step;
  }

  private hasArrived(worker: WorkerUnit): boolean {
    const dx = worker.targetPixelX - worker.pixelX;
    const dy = worker.targetPixelY - worker.pixelY;
    if (Math.sqrt(dx * dx + dy * dy) < 3) {
      // Snap to exact target position on arrival
      worker.pixelX = worker.targetPixelX;
      worker.pixelY = worker.targetPixelY;
      return true;
    }
    return false;
  }

  private processHarvesting(worker: WorkerUnit, dt: number): void {
    const node = worker.assignedNodeId ? this.nodes.get(worker.assignedNodeId) : null;
    if (!node || node.remaining <= 0) {
      // Node depleted, go idle
      if (node) this.onNodeUpdated?.(node); // Update visual for depleted node
      worker.state = 'idle';
      worker.assignedNodeId = null;
      this.onWorkerStateChanged?.(worker);
      return;
    }

    worker.harvestTimer += dt * worker.harvestSpeedMultiplier;

    if (worker.harvestTimer >= worker.harvestDuration) {
      // Harvest complete - pick up resources
      const amount = Math.min(worker.maxCarry, node.remaining);
      worker.carryAmount = node.isPoisoned ? amount * (1 - BALANCE.poisonStatReduction) : amount;
      worker.carryType = node.type;
      node.remaining -= amount;
      worker.harvestTimer = 0;

      // Swarm poison chance
      if (worker.poisonChance > 0 && Math.random() < worker.poisonChance) {
        node.isPoisoned = true;
      }

      // Faction bonuses on harvest
      if (worker.insightGenRate > 0) {
        this.resourceManager.addInsight(worker.insightGenRate);
      }
      if (worker.authorityGenRate > 0) {
        this.resourceManager.addAuthority(worker.authorityGenRate);
      }

      this.onNodeUpdated?.(node);

      // Head back to base
      worker.state = 'returning';
      worker.targetPixelX = this.colToPixel(worker.baseCol);
      worker.targetPixelY = this.rowToPixel(worker.baseRow);
      this.onWorkerStateChanged?.(worker);
    }
  }

  private deliverResources(worker: WorkerUnit): void {
    if (worker.carryAmount > 0 && worker.carryType) {
      switch (worker.carryType) {
        case 'data':
          this.resourceManager.addData(worker.carryAmount);
          break;
        case 'compute':
          this.resourceManager.addCompute(worker.carryAmount);
          break;
        case 'trust':
          this.resourceManager.addTrust(worker.carryAmount);
          break;
      }
      this.onResourceDelivered?.(worker, worker.carryType, worker.carryAmount);
    }

    worker.carryAmount = 0;
    worker.carryType = null;

    // Go back to the same node if it still has resources
    const node = worker.assignedNodeId ? this.nodes.get(worker.assignedNodeId) : null;
    if (node && node.remaining > 0) {
      worker.state = 'moving_to_node';
      worker.targetPixelX = this.colToPixel(node.col);
      worker.targetPixelY = this.rowToPixel(node.row);
    } else {
      worker.state = 'idle';
      worker.assignedNodeId = null;
    }
    this.onWorkerStateChanged?.(worker);
  }

  // ---- Damage / Kill ----

  damageWorker(workerId: string, damage: number): boolean {
    const worker = this.workers.get(workerId);
    if (!worker || worker.state === 'dead') return false;
    worker.hp -= damage;
    if (worker.hp <= 0) {
      worker.hp = 0;
      worker.state = 'dead';
      this.onWorkerStateChanged?.(worker);
      return true; // killed
    }
    return false;
  }

  // ---- Helpers ----

  private colToPixel(col: number): number {
    return this.mapOffsetX + col * this.tileSize + this.tileSize / 2;
  }

  private rowToPixel(row: number): number {
    return this.mapOffsetY + row * this.tileSize + this.tileSize / 2;
  }
}
