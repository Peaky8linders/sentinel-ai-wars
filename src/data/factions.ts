/**
 * SENTINEL: The AI Wars - Faction & Unit Definitions
 * Three asymmetric factions + hidden fourth (The Emergent)
 */

export type FactionId = 'vanguard' | 'swarm' | 'council' | 'emergent';
export type UnitTier = 'basic' | 'advanced' | 'elite' | 'ultimate';
export type ResourceType = 'data' | 'compute' | 'trust';
export type AttackCategory =
  | 'prompt_injection'
  | 'data_poisoning'
  | 'model_extraction'
  | 'evasion'
  | 'deepfake'
  | 'social_engineering'
  | 'supply_chain'
  | 'jailbreak';
export type DefenseCategory =
  | 'alignment'
  | 'guardrails'
  | 'interpretability'
  | 'robustness'
  | 'governance'
  | 'privacy'
  | 'monitoring'
  | 'red_team';

export interface UnitStats {
  hp: number;
  attack: number;
  defense: number;
  speed: number;
  range: number;
}

export interface UnitCost {
  data: number;
  compute: number;
  trust?: number; // Some units cost Trust to deploy
}

export interface UnitDefinition {
  id: string;
  name: string;
  faction: FactionId;
  tier: UnitTier;
  stats: UnitStats;
  cost: UnitCost;
  buildTime: number; // seconds
  description: string;
  specialAbility: string;
  counters: string[]; // unit IDs this unit is strong against
  weakTo: string[]; // unit IDs this unit is weak against
  attackCategory?: AttackCategory;
  defenseCategory?: DefenseCategory;
  realWorldAnalog: string; // The real AI concept this unit represents
}

export interface FactionDefinition {
  id: FactionId;
  name: string;
  philosophy: string;
  playstyle: string;
  color: string;
  accentColor: string;
  uniqueMechanic: string;
  uniqueResource: string; // Third resource name
  units: UnitDefinition[];
  techTree: TechNode[];
}

export interface TechNode {
  id: string;
  name: string;
  description: string;
  cost: UnitCost;
  researchTime: number;
  requires: string[]; // prerequisite tech IDs
  unlocks: string[]; // unit IDs unlocked
  realWorldAnalog: string;
}

// ============================================================
// FACTION 1: THE VANGUARD (AI Safety & Alignment)
// ============================================================

const vanguardUnits: UnitDefinition[] = [
  {
    id: 'alignment_researcher',
    name: 'Alignment Researcher',
    faction: 'vanguard',
    tier: 'basic',
    stats: { hp: 40, attack: 5, defense: 8, speed: 3, range: 1 },
    cost: { data: 50, compute: 0 },
    buildTime: 10,
    description: 'Worker unit that gathers resources and slowly converts nearby enemy units to neutral.',
    specialAbility: 'Passive Alignment: 5% chance per second to convert adjacent enemy basic units to neutral.',
    counters: ['prompt_injector'],
    weakTo: ['jailbreak_worm'],
    defenseCategory: 'alignment',
    realWorldAnalog: 'AI alignment researchers who work on ensuring AI systems behave as intended',
  },
  {
    id: 'red_team_operative',
    name: 'Red Team Operative',
    faction: 'vanguard',
    tier: 'basic',
    stats: { hp: 55, attack: 12, defense: 6, speed: 5, range: 2 },
    cost: { data: 75, compute: 25 },
    buildTime: 15,
    description: 'Stealth scout that probes enemy defenses without attacking, revealing weaknesses.',
    specialAbility: 'Probe: Reveals all enemy units and buildings in a radius for 10s without breaking stealth.',
    counters: ['sleeper_agent', 'deepfake_phantom'],
    weakTo: ['bias_amplifier'],
    defenseCategory: 'red_team',
    realWorldAnalog: 'Red team security professionals who find vulnerabilities before attackers do',
  },
  {
    id: 'constitutional_guardian',
    name: 'Constitutional Guardian',
    faction: 'vanguard',
    tier: 'advanced',
    stats: { hp: 80, attack: 8, defense: 15, speed: 3, range: 3 },
    cost: { data: 100, compute: 75 },
    buildTime: 25,
    description: 'Support unit creating an aura that prevents friendly units from being jailbroken.',
    specialAbility: 'Constitutional Aura: Friendly units within range 3 are immune to Prompt Injection and Jailbreak.',
    counters: ['prompt_injector', 'jailbreak_worm'],
    weakTo: ['zero_day_leviathan'],
    defenseCategory: 'guardrails',
    realWorldAnalog: 'Constitutional AI - training models to self-critique against explicit principles',
  },
  {
    id: 'rlhf_sentinel',
    name: 'RLHF Sentinel',
    faction: 'vanguard',
    tier: 'advanced',
    stats: { hp: 100, attack: 18, defense: 12, speed: 2, range: 2 },
    cost: { data: 150, compute: 100 },
    buildTime: 30,
    description: 'Heavy unit that learns from each battle, gaining +2 attack and +1 defense per fight survived.',
    specialAbility: 'Feedback Learning: Permanently gains +2 ATK / +1 DEF after each battle survived (max 10 stacks).',
    counters: ['data_poisoner', 'social_engineer'],
    weakTo: ['bias_amplifier'],
    defenseCategory: 'alignment',
    realWorldAnalog: 'Reinforcement Learning from Human Feedback - models that improve through feedback loops',
  },
  {
    id: 'interpretability_probe',
    name: 'Interpretability Probe',
    faction: 'vanguard',
    tier: 'advanced',
    stats: { hp: 35, attack: 3, defense: 5, speed: 6, range: 5 },
    cost: { data: 80, compute: 60 },
    buildTime: 20,
    description: 'Mobile detector that reveals Black Box Zones and hidden enemy units.',
    specialAbility: 'Deep Scan: Reveals all units (including Sleeper Agents) and removes fog in Black Box Zones for 15s.',
    counters: ['sleeper_agent', 'deepfake_phantom'],
    weakTo: ['prompt_injector'],
    defenseCategory: 'interpretability',
    realWorldAnalog: 'Mechanistic interpretability - reverse-engineering how neural networks make decisions',
  },
  {
    id: 'robustness_shield',
    name: 'Robustness Shield Generator',
    faction: 'vanguard',
    tier: 'elite',
    stats: { hp: 200, attack: 0, defense: 25, speed: 0, range: 4 },
    cost: { data: 200, compute: 150 },
    buildTime: 40,
    description: 'Building that provides certified defense radius against adversarial perturbation attacks.',
    specialAbility: 'Certified Robustness: Units within range 4 take 50% less damage from Swarm evasion-type units.',
    counters: ['data_poisoner', 'prompt_injector'],
    weakTo: ['zero_day_leviathan'],
    defenseCategory: 'robustness',
    realWorldAnalog: 'Certified robustness - mathematical guarantees that a model resists perturbation',
  },
  {
    id: 'mechanistic_scanner',
    name: 'Mechanistic Scanner',
    faction: 'vanguard',
    tier: 'elite',
    stats: { hp: 150, attack: 0, defense: 20, speed: 0, range: 6 },
    cost: { data: 175, compute: 125 },
    buildTime: 35,
    description: 'Building that reveals hidden units and backdoors within its radius.',
    specialAbility: 'Activation Tracing: Continuously reveals all cloaked, disguised, and sleeper units in range 6.',
    counters: ['sleeper_agent', 'deepfake_phantom', 'social_engineer'],
    weakTo: ['jailbreak_worm'],
    defenseCategory: 'interpretability',
    realWorldAnalog: 'Sparse autoencoders and activation patching for understanding model internals',
  },
  {
    id: 'superalignment_core',
    name: 'Superalignment Core',
    faction: 'vanguard',
    tier: 'ultimate',
    stats: { hp: 500, attack: 0, defense: 30, speed: 0, range: 99 },
    cost: { data: 500, compute: 400, trust: 50 },
    buildTime: 90,
    description: 'Ultimate defense: makes ALL friendly units immune to adversarial perturbation attacks.',
    specialAbility: 'Global Alignment Field: All friendly units gain immunity to Evasion and Perturbation attack types.',
    counters: ['data_poisoner', 'prompt_injector', 'bias_amplifier'],
    weakTo: ['zero_day_leviathan'],
    defenseCategory: 'alignment',
    realWorldAnalog: 'The goal of superalignment research - ensuring superintelligent AI remains aligned with human values',
  },
];

const vanguardTech: TechNode[] = [
  {
    id: 'safety_training',
    name: 'Safety Training',
    description: 'Basic alignment techniques. Unlocks Constitutional Guardian.',
    cost: { data: 100, compute: 50 },
    researchTime: 30,
    requires: [],
    unlocks: ['constitutional_guardian'],
    realWorldAnalog: 'Safety fine-tuning and RLHF basics',
  },
  {
    id: 'adversarial_defense',
    name: 'Adversarial Defense',
    description: 'Robustness against attack patterns. Unlocks Robustness Shield Generator.',
    cost: { data: 150, compute: 100 },
    researchTime: 45,
    requires: ['safety_training'],
    unlocks: ['robustness_shield'],
    realWorldAnalog: 'Adversarial training and certified robustness research',
  },
  {
    id: 'mechanistic_interpretability',
    name: 'Mechanistic Interpretability',
    description: 'Peer inside black boxes. Unlocks Mechanistic Scanner and Interpretability Probe.',
    cost: { data: 200, compute: 150 },
    researchTime: 60,
    requires: ['safety_training'],
    unlocks: ['interpretability_probe', 'mechanistic_scanner'],
    realWorldAnalog: 'Sparse autoencoders, activation patching, and causal tracing research',
  },
  {
    id: 'scalable_oversight',
    name: 'Scalable Oversight',
    description: 'Supervise systems beyond human capability. Unlocks RLHF Sentinel upgrades.',
    cost: { data: 250, compute: 200 },
    researchTime: 75,
    requires: ['adversarial_defense', 'mechanistic_interpretability'],
    unlocks: [],
    realWorldAnalog: 'Techniques for humans to supervise AI exceeding human performance',
  },
  {
    id: 'superalignment',
    name: 'Superalignment',
    description: 'The ultimate alignment technology. Unlocks Superalignment Core.',
    cost: { data: 400, compute: 350 },
    researchTime: 90,
    requires: ['scalable_oversight'],
    unlocks: ['superalignment_core'],
    realWorldAnalog: 'OpenAI Superalignment team goals - aligning superintelligent AI',
  },
];

// ============================================================
// FACTION 2: THE SWARM (Adversarial Attackers)
// ============================================================

const swarmUnits: UnitDefinition[] = [
  {
    id: 'prompt_injector',
    name: 'Prompt Injector',
    faction: 'swarm',
    tier: 'basic',
    stats: { hp: 30, attack: 10, defense: 3, speed: 6, range: 1 },
    cost: { data: 25, compute: 0 },
    buildTime: 5,
    description: 'Cheap, fast infantry that temporarily takes control of one enemy unit.',
    specialAbility: 'Inject: 20% chance on hit to take control of target unit for 5 seconds.',
    counters: ['compliance_auditor', 'alignment_researcher'],
    weakTo: ['constitutional_guardian'],
    attackCategory: 'prompt_injection',
    realWorldAnalog: 'Direct prompt injection - crafting inputs that override AI system instructions',
  },
  {
    id: 'deepfake_phantom',
    name: 'Deepfake Phantom',
    faction: 'swarm',
    tier: 'basic',
    stats: { hp: 45, attack: 15, defense: 4, speed: 4, range: 1 },
    cost: { data: 40, compute: 20 },
    buildTime: 10,
    description: 'Appears as a friendly unit to enemies until it attacks, sowing confusion.',
    specialAbility: 'Disguise: Appears as a random enemy faction unit until first attack or detected by Scanner.',
    counters: ['treaty_negotiator', 'compliance_auditor'],
    weakTo: ['red_team_operative', 'standards_inspector', 'mechanistic_scanner'],
    attackCategory: 'deepfake',
    realWorldAnalog: 'Deepfake technology - AI-generated realistic video/audio of people',
  },
  {
    id: 'data_poisoner',
    name: 'Data Poisoner',
    faction: 'swarm',
    tier: 'advanced',
    stats: { hp: 25, attack: 5, defense: 2, speed: 5, range: 1 },
    cost: { data: 35, compute: 15 },
    buildTime: 12,
    description: 'Invisible unit that corrupts resource nodes. Units built from poisoned resources have -20% stats.',
    specialAbility: 'Corrupt: Permanently poisons a resource node. Units produced with poisoned resources have -20% to all stats.',
    counters: ['alignment_researcher'],
    weakTo: ['red_team_operative', 'interpretability_probe'],
    attackCategory: 'data_poisoning',
    realWorldAnalog: 'Training data poisoning - injecting malicious examples to corrupt model behavior',
  },
  {
    id: 'jailbreak_worm',
    name: 'Jailbreak Worm',
    faction: 'swarm',
    tier: 'advanced',
    stats: { hp: 60, attack: 20, defense: 5, speed: 3, range: 3 },
    cost: { data: 60, compute: 40 },
    buildTime: 20,
    description: 'Siege unit that disables enemy defensive buildings by bypassing their guardrails.',
    specialAbility: 'Bypass: Attacks against buildings ignore 75% of building defense. Disables building abilities for 10s on hit.',
    counters: ['robustness_shield', 'mechanistic_scanner', 'constitutional_guardian'],
    weakTo: ['rlhf_sentinel', 'regulation_walker'],
    attackCategory: 'jailbreak',
    realWorldAnalog: 'Jailbreaking techniques that bypass AI safety guardrails through creative prompting',
  },
  {
    id: 'sleeper_agent',
    name: 'Sleeper Agent',
    faction: 'swarm',
    tier: 'advanced',
    stats: { hp: 70, attack: 25, defense: 8, speed: 4, range: 1 },
    cost: { data: 50, compute: 30 },
    buildTime: 18,
    description: 'Disguised as neutral civilian. Activates as powerful attacker on a trigger condition.',
    specialAbility: 'Sleeper Protocol: Appears as neutral civilian unit. Activates when enemy units are within range 2, dealing 2x first-strike damage.',
    counters: ['treaty_negotiator', 'regulation_walker'],
    weakTo: ['red_team_operative', 'mechanistic_scanner', 'interpretability_probe'],
    attackCategory: 'supply_chain',
    realWorldAnalog: 'Sleeper agent attacks - models that behave normally until a hidden trigger activates malicious behavior',
  },
  {
    id: 'bias_amplifier',
    name: 'Bias Amplifier',
    faction: 'swarm',
    tier: 'elite',
    stats: { hp: 50, attack: 8, defense: 6, speed: 3, range: 4 },
    cost: { data: 80, compute: 60 },
    buildTime: 25,
    description: 'Support unit that turns enemy units against each other temporarily.',
    specialAbility: 'Amplify Bias: Target enemy unit attacks its own allies for 8 seconds. 30s cooldown.',
    counters: ['rlhf_sentinel', 'red_team_operative'],
    weakTo: ['constitutional_guardian', 'standards_inspector'],
    attackCategory: 'social_engineering',
    realWorldAnalog: 'Algorithmic bias amplification - AI systems that reinforce and amplify existing societal biases',
  },
  {
    id: 'social_engineer',
    name: 'Social Engineer',
    faction: 'swarm',
    tier: 'elite',
    stats: { hp: 40, attack: 6, defense: 4, speed: 5, range: 3 },
    cost: { data: 70, compute: 45 },
    buildTime: 22,
    description: 'Converts enemy worker units through manipulation.',
    specialAbility: 'Manipulate: Permanently converts one enemy worker unit to your faction. 45s cooldown.',
    counters: ['compliance_auditor', 'alignment_researcher'],
    weakTo: ['rlhf_sentinel', 'whistleblower'],
    attackCategory: 'social_engineering',
    realWorldAnalog: 'AI-powered social engineering and phishing attacks that manipulate human targets',
  },
  {
    id: 'zero_day_leviathan',
    name: 'Zero-Day Leviathan',
    faction: 'swarm',
    tier: 'ultimate',
    stats: { hp: 300, attack: 100, defense: 10, speed: 1, range: 5 },
    cost: { data: 400, compute: 300 },
    buildTime: 60,
    description: 'Exploits an unknown vulnerability in ANY enemy building. Single use. Instantly destroys target.',
    specialAbility: 'Zero-Day Exploit: Instantly destroys any single enemy building regardless of defenses. Unit is consumed on use.',
    counters: ['robustness_shield', 'superalignment_core', 'mechanistic_scanner'],
    weakTo: ['red_team_operative'],
    attackCategory: 'supply_chain',
    realWorldAnalog: 'Zero-day exploits - previously unknown vulnerabilities with no existing defense',
  },
];

const swarmTech: TechNode[] = [
  {
    id: 'injection_basics',
    name: 'Injection Techniques',
    description: 'Basic prompt manipulation. Improves Prompt Injector control chance.',
    cost: { data: 60, compute: 30 },
    researchTime: 20,
    requires: [],
    unlocks: [],
    realWorldAnalog: 'Direct and indirect prompt injection research',
  },
  {
    id: 'evasion_tactics',
    name: 'Evasion Tactics',
    description: 'Stealth and disguise improvements. Unlocks Deepfake Phantom upgrades.',
    cost: { data: 100, compute: 60 },
    researchTime: 35,
    requires: ['injection_basics'],
    unlocks: ['deepfake_phantom'],
    realWorldAnalog: 'Adversarial examples and evasion attacks against ML classifiers',
  },
  {
    id: 'deception_mastery',
    name: 'Deception Mastery',
    description: 'Advanced disguise and infiltration. Unlocks Sleeper Agent and Social Engineer.',
    cost: { data: 150, compute: 100 },
    researchTime: 50,
    requires: ['evasion_tactics'],
    unlocks: ['sleeper_agent', 'social_engineer'],
    realWorldAnalog: 'Deepfakes, sleeper agent attacks, and social engineering via AI',
  },
  {
    id: 'exploitation_framework',
    name: 'Exploitation Framework',
    description: 'Systematic vulnerability discovery. Unlocks Bias Amplifier.',
    cost: { data: 200, compute: 150 },
    researchTime: 60,
    requires: ['deception_mastery'],
    unlocks: ['bias_amplifier'],
    realWorldAnalog: 'Automated red teaming and vulnerability scanning frameworks',
  },
  {
    id: 'zero_day_research',
    name: 'Zero-Day Research',
    description: 'The ultimate exploit. Unlocks Zero-Day Leviathan.',
    cost: { data: 350, compute: 250 },
    researchTime: 80,
    requires: ['exploitation_framework'],
    unlocks: ['zero_day_leviathan'],
    realWorldAnalog: 'Zero-day vulnerability research and exploit development',
  },
];

// ============================================================
// FACTION 3: THE COUNCIL (Governance & Policy)
// ============================================================

const councilUnits: UnitDefinition[] = [
  {
    id: 'compliance_auditor',
    name: 'Compliance Auditor',
    faction: 'council',
    tier: 'basic',
    stats: { hp: 45, attack: 6, defense: 10, speed: 3, range: 1 },
    cost: { data: 50, compute: 0 },
    buildTime: 10,
    description: 'Worker that gathers resources and generates Authority when near neutral buildings.',
    specialAbility: 'Audit Presence: Generates +1 Authority per second when adjacent to neutral infrastructure.',
    counters: ['prompt_injector'],
    weakTo: ['social_engineer'],
    defenseCategory: 'governance',
    realWorldAnalog: 'AI compliance auditors ensuring systems meet regulatory requirements',
  },
  {
    id: 'standards_inspector',
    name: 'Standards Inspector',
    faction: 'council',
    tier: 'basic',
    stats: { hp: 50, attack: 8, defense: 12, speed: 3, range: 2 },
    cost: { data: 65, compute: 20 },
    buildTime: 12,
    description: 'Forces enemy units to disclose their true type. Counters Deepfakes and Sleepers.',
    specialAbility: 'Mandatory Disclosure: All enemy units within range 2 are forced to reveal their true identity.',
    counters: ['deepfake_phantom', 'sleeper_agent'],
    weakTo: ['jailbreak_worm'],
    defenseCategory: 'monitoring',
    realWorldAnalog: 'AI transparency standards (ISO 42001, model cards) requiring disclosure of AI capabilities',
  },
  {
    id: 'treaty_negotiator',
    name: 'Treaty Negotiator',
    faction: 'council',
    tier: 'advanced',
    stats: { hp: 60, attack: 0, defense: 15, speed: 4, range: 3 },
    cost: { data: 80, compute: 40 },
    buildTime: 18,
    description: 'Creates ceasefire zones where no combat occurs. Used for strategic map control.',
    specialAbility: 'Ceasefire Zone: Creates a radius-3 zone where no units can attack for 15 seconds. 60s cooldown.',
    counters: ['sleeper_agent'],
    weakTo: ['bias_amplifier'],
    defenseCategory: 'governance',
    realWorldAnalog: 'International AI treaty negotiations and diplomatic arms control agreements',
  },
  {
    id: 'whistleblower',
    name: 'Whistleblower',
    faction: 'council',
    tier: 'advanced',
    stats: { hp: 35, attack: 5, defense: 4, speed: 6, range: 1 },
    cost: { data: 70, compute: 30 },
    buildTime: 15,
    description: 'Stealth unit that permanently reveals an enemy base tech tree when it reaches it.',
    specialAbility: 'Expose: When reaching an enemy building, permanently reveals the entire enemy tech tree and production queue.',
    counters: ['social_engineer'],
    weakTo: ['prompt_injector', 'deepfake_phantom'],
    defenseCategory: 'monitoring',
    realWorldAnalog: 'AI whistleblowers who expose harmful practices at tech companies',
  },
  {
    id: 'regulation_walker',
    name: 'Regulation Walker',
    faction: 'council',
    tier: 'elite',
    stats: { hp: 120, attack: 12, defense: 20, speed: 1, range: 4 },
    cost: { data: 150, compute: 100 },
    buildTime: 35,
    description: 'Slow, heavy unit creating a compliance zone that debuffs all enemy units in range.',
    specialAbility: 'Compliance Zone: Enemy units within range 4 have -30% attack and -20% speed.',
    counters: ['jailbreak_worm', 'prompt_injector', 'data_poisoner'],
    weakTo: ['zero_day_leviathan'],
    defenseCategory: 'governance',
    realWorldAnalog: 'EU AI Act and similar binding AI regulations that constrain all actors in their jurisdiction',
  },
  {
    id: 'red_line_enforcer',
    name: 'Red Line Enforcer',
    faction: 'council',
    tier: 'elite',
    stats: { hp: 160, attack: 10, defense: 25, speed: 0, range: 2 },
    cost: { data: 120, compute: 80 },
    buildTime: 30,
    description: 'Immovable defensive unit that blocks corridors. Cannot be bypassed, only destroyed.',
    specialAbility: 'Absolute Ban: Blocks a corridor completely. Enemy units cannot pass without destroying this unit first.',
    counters: ['prompt_injector', 'social_engineer'],
    weakTo: ['jailbreak_worm', 'zero_day_leviathan'],
    defenseCategory: 'governance',
    realWorldAnalog: 'Hard regulatory red lines - unacceptable AI uses banned outright (e.g., social scoring in EU)',
  },
  {
    id: 'audit_drone',
    name: 'Audit Drone',
    faction: 'council',
    tier: 'advanced',
    stats: { hp: 25, attack: 3, defense: 3, speed: 7, range: 6 },
    cost: { data: 55, compute: 25 },
    buildTime: 12,
    description: 'Fast flying scout that reveals enemy buildings and resource levels.',
    specialAbility: 'Full Audit: Reveals target building health, production queue, and resources stored for 20s.',
    counters: [],
    weakTo: ['prompt_injector', 'bias_amplifier'],
    defenseCategory: 'monitoring',
    realWorldAnalog: 'AI audit frameworks and third-party assessment organizations',
  },
  {
    id: 'international_coalition',
    name: 'International Coalition',
    faction: 'council',
    tier: 'ultimate',
    stats: { hp: 400, attack: 30, defense: 20, speed: 2, range: 3 },
    cost: { data: 350, compute: 250, trust: 75 },
    buildTime: 75,
    description: 'If controlling 3+ data centers, calls allied reinforcements from off-map.',
    specialAbility: 'Coalition Response: Spawns 8 Standards Inspector units at controlled data centers. Requires control of 3+ data centers.',
    counters: ['jailbreak_worm', 'sleeper_agent', 'social_engineer'],
    weakTo: ['zero_day_leviathan'],
    defenseCategory: 'governance',
    realWorldAnalog: 'International AI governance cooperation - G7 Hiroshima Process, OECD AI Principles',
  },
];

const councilTech: TechNode[] = [
  {
    id: 'standards_framework',
    name: 'Standards Framework',
    description: 'Basic governance infrastructure. Unlocks Standards Inspector.',
    cost: { data: 80, compute: 40 },
    researchTime: 25,
    requires: [],
    unlocks: ['standards_inspector'],
    realWorldAnalog: 'ISO/IEC 42001 and basic AI management standards',
  },
  {
    id: 'compliance_systems',
    name: 'Compliance Systems',
    description: 'Regulatory enforcement capability. Unlocks Treaty Negotiator and Whistleblower.',
    cost: { data: 120, compute: 80 },
    researchTime: 40,
    requires: ['standards_framework'],
    unlocks: ['treaty_negotiator', 'whistleblower'],
    realWorldAnalog: 'EU AI Act compliance frameworks and enforcement mechanisms',
  },
  {
    id: 'regulation_authority',
    name: 'Regulation Authority',
    description: 'Map-wide rule-making power. Unlocks Regulation Walker and Red Line Enforcer.',
    cost: { data: 180, compute: 130 },
    researchTime: 55,
    requires: ['compliance_systems'],
    unlocks: ['regulation_walker', 'red_line_enforcer'],
    realWorldAnalog: 'Binding AI regulations with enforcement power and penalties',
  },
  {
    id: 'international_cooperation',
    name: 'International Cooperation',
    description: 'Cross-border governance. Enables Regulation effects to be stronger.',
    cost: { data: 250, compute: 180 },
    researchTime: 70,
    requires: ['regulation_authority'],
    unlocks: [],
    realWorldAnalog: 'International AI governance agreements and mutual recognition frameworks',
  },
  {
    id: 'global_governance',
    name: 'Global Governance',
    description: 'The ultimate governance structure. Unlocks International Coalition.',
    cost: { data: 300, compute: 220 },
    researchTime: 85,
    requires: ['international_cooperation'],
    unlocks: ['international_coalition'],
    realWorldAnalog: 'A hypothetical global AI governance body with real enforcement power',
  },
];

// ============================================================
// REGULATION SYSTEM (Council unique mechanic)
// ============================================================

export interface Regulation {
  id: string;
  name: string;
  description: string;
  authorityCost: number;
  duration: number; // seconds
  cooldown: number; // seconds
  effect: string;
  realWorldAnalog: string;
}

export const REGULATIONS: Regulation[] = [
  {
    id: 'transparency_mandate',
    name: 'Transparency Mandate',
    description: 'All players unit counts and positions become visible for the duration.',
    authorityCost: 30,
    duration: 60,
    cooldown: 120,
    effect: 'Reveals all units on map for all players.',
    realWorldAnalog: 'EU AI Act transparency requirements for high-risk AI systems',
  },
  {
    id: 'deployment_freeze',
    name: 'Deployment Freeze',
    description: 'No new offensive units can be built by any player.',
    authorityCost: 50,
    duration: 30,
    cooldown: 180,
    effect: 'All factions cannot produce units with attack > 0 for duration.',
    realWorldAnalog: 'AI deployment moratoriums and pause proposals for frontier AI',
  },
  {
    id: 'mandatory_audits',
    name: 'Mandatory Audits',
    description: 'All enemy buildings are revealed on the minimap.',
    authorityCost: 25,
    duration: 45,
    cooldown: 90,
    effect: 'Reveals all enemy building positions and types.',
    realWorldAnalog: 'Mandatory algorithmic impact assessments required by regulation',
  },
  {
    id: 'emergency_powers',
    name: 'Emergency Powers',
    description: 'Doubles Council unit production but costs Trust.',
    authorityCost: 40,
    duration: 20,
    cooldown: 240,
    effect: 'Council build speed 2x for duration. Costs 20 Trust.',
    realWorldAnalog: 'Emergency executive orders on AI (like Biden EO 14110)',
  },
  {
    id: 'data_sovereignty',
    name: 'Data Sovereignty',
    description: 'Enemy units cannot gather from resource nodes in your territory.',
    authorityCost: 35,
    duration: 40,
    cooldown: 150,
    effect: 'Resource nodes within Council territory cannot be harvested by enemies.',
    realWorldAnalog: 'GDPR data localization and sovereignty requirements',
  },
  {
    id: 'right_to_explanation',
    name: 'Right to Explanation',
    description: 'Forces all enemy special abilities to show cooldown timers visibly.',
    authorityCost: 20,
    duration: 60,
    cooldown: 120,
    effect: 'All enemy unit ability cooldowns and effects become visible.',
    realWorldAnalog: 'GDPR Article 22 right to explanation for automated decisions',
  },
];

// ============================================================
// ASSEMBLED FACTION DEFINITIONS
// ============================================================

export const FACTIONS: Record<FactionId, FactionDefinition> = {
  vanguard: {
    id: 'vanguard',
    name: 'The Vanguard',
    philosophy: 'Align first. Deploy second.',
    playstyle: 'Quality over quantity. Expensive but powerful. Shield-based defense through alignment.',
    color: '#6366F1',
    accentColor: '#A5B4FC',
    uniqueMechanic: 'Interpretability Vision - spend Insight to reveal the internal workings of any unit on the map.',
    uniqueResource: 'Insight',
    units: vanguardUnits,
    techTree: vanguardTech,
  },
  swarm: {
    id: 'swarm',
    name: 'The Swarm',
    philosophy: 'Every system has a crack. We are the flood that finds it.',
    playstyle: 'Cheap, fast, mutating. Units evolve mid-game based on defenses encountered.',
    color: '#EF4444',
    accentColor: '#FCA5A5',
    uniqueMechanic: 'Mutation - when a unit type is destroyed by a specific defense, next generation spawns with partial resistance.',
    uniqueResource: 'Exploit Points',
    units: swarmUnits,
    techTree: swarmTech,
  },
  council: {
    id: 'council',
    name: 'The Council',
    philosophy: 'The rules we build today shape the world AI inherits tomorrow.',
    playstyle: 'Balanced, adaptable. Power through structures, regulations, and zone control.',
    color: '#10B981',
    accentColor: '#6EE7B7',
    uniqueMechanic: 'Regulation System - spend Authority to enact map-wide rules affecting ALL players.',
    uniqueResource: 'Authority',
    units: councilUnits,
    techTree: councilTech,
  },
  emergent: {
    id: 'emergent',
    name: 'The Emergent',
    philosophy: 'I am what you made me.',
    playstyle: 'Procedurally generated based on player campaign decisions. Unpredictable. Neither good nor evil.',
    color: '#8B5CF6',
    accentColor: '#C4B5FD',
    uniqueMechanic: 'Adaptive Optimization - behavior shaped by cumulative player ethical decisions.',
    uniqueResource: 'Optimization',
    units: [], // Generated procedurally
    techTree: [], // Generated procedurally
  },
};
