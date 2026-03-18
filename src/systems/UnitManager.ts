/**
 * UnitManager - Handles unit creation, tracking, abilities, and combat
 */

import { BALANCE } from '../config';
import { FactionId, UnitDefinition, FACTIONS } from '../data/factions';
import { ResourceManager } from './ResourceManager';

export interface UnitInstance {
  id: string;
  definitionId: string;
  faction: FactionId;
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  speed: number;
  range: number;
  x: number;
  y: number;
  isAlive: boolean;
  isPoisoned: boolean;
  isDisguised: boolean; // For Deepfake Phantom
  isSleeping: boolean; // For Sleeper Agent
  isCloaked: boolean;
  rlhfStacks: number; // For RLHF Sentinel
  mutationResistance: Map<string, number>; // Swarm mutation: defense type -> resistance %
  abilityCooldown: number; // seconds remaining
  targetId: string | null;
  statusEffects: StatusEffect[];
}

export interface StatusEffect {
  type: 'injected' | 'biased' | 'audited' | 'shielded' | 'frozen' | 'debuffed';
  duration: number; // seconds remaining
  source: string; // unit ID that applied this
}

export class UnitManager {
  private units: Map<string, UnitInstance> = new Map();
  private faction: FactionId;
  private resourceManager: ResourceManager;
  private mutationMemory: Map<string, Map<string, number>> = new Map(); // unitDefId -> (killedBy -> resistance)
  private nextUnitId = 0;

  constructor(faction: FactionId, resourceManager: ResourceManager) {
    this.faction = faction;
    this.resourceManager = resourceManager;
  }

  getUnits(): UnitInstance[] {
    return Array.from(this.units.values()).filter((u) => u.isAlive);
  }

  getUnitById(id: string): UnitInstance | undefined {
    return this.units.get(id);
  }

  getUnitCount(): number {
    return this.getUnits().length;
  }

  /**
   * Attempt to build a unit. Checks resources and unit cap.
   */
  buildUnit(definitionId: string, x: number, y: number): UnitInstance | null {
    const faction = FACTIONS[this.faction];
    const def = faction.units.find((u) => u.id === definitionId);
    if (!def) return null;

    // Check unit cap (based on Trust)
    if (this.getUnitCount() >= this.resourceManager.getUnitCap()) return null;

    // Check resources
    if (!this.resourceManager.canAfford(def.cost)) return null;

    // Spend resources
    this.resourceManager.spend(def.cost);

    // Apply poison debuff if resources were poisoned
    const isPoisoned = false; // TODO: check resource node status

    // Apply Swarm mutation resistance
    const mutRes = this.mutationMemory.get(definitionId) || new Map();

    const unit: UnitInstance = {
      id: `unit_${this.nextUnitId++}`,
      definitionId: def.id,
      faction: this.faction,
      hp: def.stats.hp,
      maxHp: def.stats.hp,
      attack: isPoisoned ? def.stats.attack * (1 - BALANCE.poisonStatReduction) : def.stats.attack,
      defense: isPoisoned ? def.stats.defense * (1 - BALANCE.poisonStatReduction) : def.stats.defense,
      speed: def.stats.speed,
      range: def.stats.range,
      x,
      y,
      isAlive: true,
      isPoisoned,
      isDisguised: def.id === 'deepfake_phantom',
      isSleeping: def.id === 'sleeper_agent',
      isCloaked: def.id === 'data_poisoner' || def.id === 'whistleblower',
      rlhfStacks: 0,
      mutationResistance: new Map(mutRes),
      abilityCooldown: 0,
      targetId: null,
      statusEffects: [],
    };

    this.units.set(unit.id, unit);
    return unit;
  }

  /**
   * Process combat between attacker and defender.
   */
  attack(attackerId: string, defenderId: string): CombatResult | null {
    const attacker = this.units.get(attackerId);
    const defender = this.units.get(defenderId);
    if (!attacker || !defender || !attacker.isAlive || !defender.isAlive) return null;

    // Check if Sleeper Agent should activate
    if (defender.isSleeping) {
      defender.isSleeping = false;
      // Sleeper agents deal 2x damage on first strike
      return this.processCombat(defender, attacker, true);
    }

    // Deepfake Phantom reveal on attack
    if (attacker.isDisguised) {
      attacker.isDisguised = false;
    }

    return this.processCombat(attacker, defender, false);
  }

  private processCombat(
    attacker: UnitInstance,
    defender: UnitInstance,
    isFirstStrike: boolean,
  ): CombatResult {
    // Calculate damage
    const attackerDef = this.getDefinition(attacker);
    const defenderDef = this.getDefinition(defender);

    let damage = attacker.attack;

    // First strike bonus (Sleeper Agent)
    if (isFirstStrike) damage *= 2;

    // Counter bonus: +50% damage if attacker counters defender
    if (attackerDef && defenderDef && attackerDef.counters.includes(defender.definitionId)) {
      damage *= 1.5;
    }

    // Weakness penalty: -25% damage if attacker is weak to defender
    if (attackerDef && defenderDef && attackerDef.weakTo.includes(defender.definitionId)) {
      damage *= 0.75;
    }

    // Apply mutation resistance (Swarm mechanic)
    if (defender.faction === 'swarm' && attackerDef) {
      const resistance = defender.mutationResistance.get(attackerDef.id) || 0;
      damage *= (1 - resistance);
    }

    // Apply defense
    const effectiveDamage = Math.max(1, damage - defender.defense * 0.5);

    defender.hp -= effectiveDamage;
    const killed = defender.hp <= 0;

    // RLHF Sentinel gains stacks from surviving combat (taking damage but staying alive)
    if (defender.definitionId === 'rlhf_sentinel' && defender.hp > 0 && defender.rlhfStacks < BALANCE.rlhfStackMax) {
      defender.rlhfStacks++;
      defender.attack += BALANCE.rlhfAttackPerStack;
      defender.defense += BALANCE.rlhfDefensePerStack;
    }

    if (killed) {
      defender.isAlive = false;

      // Vanguard Insight from analyzing before kill
      if (attacker.faction === 'vanguard') {
        this.resourceManager.addInsight(BALANCE.insightPerAnalysis);
      }

      // Swarm Mutation: record what killed this unit type
      if (defender.faction === 'swarm' && attackerDef) {
        this.recordMutation(defender.definitionId, attackerDef.id);
      }
    }

    return {
      attackerId: attacker.id,
      defenderId: defender.id,
      damage: effectiveDamage,
      killed,
      wasCounter: !!(attackerDef && attackerDef.counters.includes(defender.definitionId)),
      wasMutationResisted: false,
    };
  }

  /**
   * Swarm mutation: next generation of this unit type gains resistance to what killed it.
   */
  private recordMutation(unitDefId: string, killedByDefId: string): void {
    if (!this.mutationMemory.has(unitDefId)) {
      this.mutationMemory.set(unitDefId, new Map());
    }
    const resistances = this.mutationMemory.get(unitDefId)!;
    const current = resistances.get(killedByDefId) || 0;
    resistances.set(killedByDefId, Math.min(current + BALANCE.mutationResistanceGain, 0.75)); // cap at 75%
  }

  private getDefinition(unit: UnitInstance): UnitDefinition | undefined {
    const faction = FACTIONS[unit.faction];
    return faction?.units.find((u) => u.id === unit.definitionId);
  }

  /**
   * Update all units (status effects, cooldowns, etc.)
   */
  tick(deltaSeconds: number): void {
    for (const unit of this.units.values()) {
      if (!unit.isAlive) continue;

      // Update ability cooldowns
      if (unit.abilityCooldown > 0) {
        unit.abilityCooldown = Math.max(0, unit.abilityCooldown - deltaSeconds);
      }

      // Process status effects
      unit.statusEffects = unit.statusEffects.filter((effect) => {
        effect.duration -= deltaSeconds;
        return effect.duration > 0;
      });
    }
  }

  /**
   * Remove dead units from tracking.
   */
  cleanup(): void {
    for (const [id, unit] of this.units.entries()) {
      if (!unit.isAlive) {
        this.units.delete(id);
      }
    }
  }
}

export interface CombatResult {
  attackerId: string;
  defenderId: string;
  damage: number;
  killed: boolean;
  wasCounter: boolean;
  wasMutationResisted: boolean;
}
