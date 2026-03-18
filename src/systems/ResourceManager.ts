/**
 * ResourceManager - Handles Data, Compute, Trust resources
 * Trust is EARNED by protecting civilians, not just built.
 */

import { BALANCE } from '../config';
import { FactionId } from '../data/factions';

export interface ResourceState {
  data: number;
  compute: number;
  trust: number;
  insight: number; // Vanguard-specific
  authority: number; // Council-specific
  exploitPoints: number; // Swarm-specific
}

export interface ResourceNode {
  id: string;
  type: 'data' | 'compute';
  x: number;
  y: number;
  yieldRate: number;
  isPoisoned: boolean;
  controlledBy: FactionId | null;
  maxWorkers: number;
  currentWorkers: number;
}

export class ResourceManager {
  private resources: ResourceState;
  private faction: FactionId;
  private nodes: Map<string, ResourceNode> = new Map();
  private protectedCivilianSectors: number = 0;

  constructor(faction: FactionId) {
    this.faction = faction;
    this.resources = {
      data: BALANCE.startingData,
      compute: BALANCE.startingCompute,
      trust: BALANCE.startingTrust,
      insight: 0,
      authority: 0,
      exploitPoints: 0,
    };
  }

  getResources(): Readonly<ResourceState> {
    return { ...this.resources };
  }

  canAfford(cost: { data: number; compute: number; trust?: number }): boolean {
    if (this.resources.data < cost.data) return false;
    if (this.resources.compute < cost.compute) return false;
    if (cost.trust !== undefined && cost.trust > 0 && this.resources.trust < cost.trust) return false;
    return true;
  }

  spend(cost: { data: number; compute: number; trust?: number }): boolean {
    if (!this.canAfford(cost)) return false;
    this.resources.data -= cost.data;
    this.resources.compute -= cost.compute;
    if (cost.trust !== undefined && cost.trust > 0) this.resources.trust -= cost.trust;
    return true;
  }

  addData(amount: number): void {
    this.resources.data += amount;
  }

  addCompute(amount: number): void {
    this.resources.compute += amount;
  }

  addTrust(amount: number): void {
    this.resources.trust = Math.min(this.resources.trust + amount, BALANCE.maxTrust);
  }

  loseTrust(amount: number): void {
    this.resources.trust = Math.max(this.resources.trust - amount, 0);
  }

  addInsight(amount: number): void {
    this.resources.insight += amount;
  }

  spendInsight(amount: number): boolean {
    if (this.resources.insight < amount) return false;
    this.resources.insight -= amount;
    return true;
  }

  addAuthority(amount: number): void {
    this.resources.authority += amount;
  }

  spendAuthority(amount: number): boolean {
    if (this.resources.authority < amount) return false;
    this.resources.authority -= amount;
    return true;
  }

  addExploitPoints(amount: number): void {
    this.resources.exploitPoints += amount;
  }

  registerNode(node: ResourceNode): void {
    this.nodes.set(node.id, node);
  }

  poisonNode(nodeId: string): boolean {
    const node = this.nodes.get(nodeId);
    if (!node) return false;
    node.isPoisoned = true;
    return true;
  }

  cleanseNode(nodeId: string): boolean {
    const node = this.nodes.get(nodeId);
    if (!node) return false;
    node.isPoisoned = false;
    return true;
  }

  setProtectedCivilianSectors(count: number): void {
    this.protectedCivilianSectors = count;
  }

  /**
   * Called each game tick to update resources based on nodes and protected sectors.
   */
  tick(deltaSeconds: number): void {
    // Gather from controlled resource nodes
    for (const node of this.nodes.values()) {
      if (node.controlledBy !== this.faction) continue;
      if (node.currentWorkers <= 0) continue;

      const multiplier = node.isPoisoned ? (1 - BALANCE.poisonStatReduction) : 1;
      const yield_ = node.yieldRate * node.currentWorkers * deltaSeconds * multiplier;

      if (node.type === 'data') {
        this.resources.data += yield_;
      } else {
        this.resources.compute += yield_;
      }
    }

    // Trust: earned from protected civilian sectors
    if (this.protectedCivilianSectors > 0) {
      this.resources.trust = Math.min(
        this.resources.trust + BALANCE.trustGainRate * this.protectedCivilianSectors * deltaSeconds,
        BALANCE.maxTrust,
      );
    } else {
      // Trust decays if no civilian sectors are protected
      this.resources.trust = Math.max(
        this.resources.trust - BALANCE.trustDecayRate * deltaSeconds,
        0,
      );
    }

    // Council-specific: Authority from neutral building control
    if (this.faction === 'council') {
      const controlledNeutralCount = Array.from(this.nodes.values())
        .filter((n) => n.controlledBy === 'council')
        .length;
      this.resources.authority += BALANCE.authorityPerNeutralBuilding * controlledNeutralCount * deltaSeconds;
    }
  }

  /**
   * Get current unit cap based on Trust level.
   * Trust IS the supply mechanic - earn it or lose army capacity.
   */
  getUnitCap(): number {
    const base = BALANCE.maxTrust > 0
      ? Math.floor(this.resources.trust / (BALANCE.maxTrust / BALANCE.unitCap))
      : 0;
    return Math.min(base + 5, BALANCE.unitCap);
  }
}
