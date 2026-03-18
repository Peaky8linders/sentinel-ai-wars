/**
 * SENTINEL: The AI Wars - Map Zone Definitions
 * The map IS the AI ecosystem
 */

export type ZoneType =
  | 'data_center'
  | 'compute_cluster'
  | 'civilian_sector'
  | 'comm_tower'
  | 'research_lab'
  | 'black_box'
  | 'open_web'
  | 'critical_infrastructure';

export interface MapZone {
  type: ZoneType;
  name: string;
  realWorldAnalog: string;
  strategicValue: string;
  resourceYield: { data: number; compute: number; trust: number };
  specialRules: string[];
  capturable: boolean;
  defaultFogOfWar: boolean; // true = hidden by default
}

export const MAP_ZONES: Record<ZoneType, MapZone> = {
  data_center: {
    type: 'data_center',
    name: 'Data Center',
    realWorldAnalog: 'Cloud infrastructure (AWS, Azure, GCP)',
    strategicValue: 'Primary Data resource nodes. High yield, heavily contested.',
    resourceYield: { data: 10, compute: 2, trust: 0 },
    specialRules: [
      'Can be poisoned by Swarm Data Poisoner units',
      'Poisoned centers produce tainted resources (-20% unit stats)',
      'Council control generates +2 Authority per tick',
    ],
    capturable: true,
    defaultFogOfWar: false,
  },
  compute_cluster: {
    type: 'compute_cluster',
    name: 'Compute Cluster',
    realWorldAnalog: 'GPU farms and HPC centers',
    strategicValue: 'Secondary Compute resource. Required for advanced units. Scarce and strategic.',
    resourceYield: { data: 1, compute: 8, trust: 0 },
    specialRules: [
      'Limited to 2-3 per map',
      'Swarm units gain +10% mutation rate when near compute clusters',
      'Vanguard research speed +20% when controlling a compute cluster',
    ],
    capturable: true,
    defaultFogOfWar: false,
  },
  civilian_sector: {
    type: 'civilian_sector',
    name: 'Civilian Sector',
    realWorldAnalog: 'Public-facing AI applications used by regular people',
    strategicValue: 'Generates Trust (supply). Losing them tanks faction legitimacy.',
    resourceYield: { data: 2, compute: 0, trust: 5 },
    specialRules: [
      'Attacking civilian sectors causes ALL factions to lose Trust',
      'Protecting them generates Trust passively',
      'Swarm units that enter civilian sectors trigger Trust loss for Swarm faction',
      'Council units in civilian sectors generate double Authority',
    ],
    capturable: false,
    defaultFogOfWar: false,
  },
  comm_tower: {
    type: 'comm_tower',
    name: 'Communication Tower',
    realWorldAnalog: 'Internet backbone infrastructure',
    strategicValue: 'Control grants expanded map vision and faster unit deployment in the area.',
    resourceYield: { data: 3, compute: 1, trust: 1 },
    specialRules: [
      'Controlling faction gets expanded fog of war reveal radius',
      'Units deploy 30% faster from buildings near controlled comm towers',
      'Swarm can use controlled comm towers to spread disinformation (debuffs enemy Trust)',
    ],
    capturable: true,
    defaultFogOfWar: false,
  },
  research_lab: {
    type: 'research_lab',
    name: 'Research Lab',
    realWorldAnalog: 'AI research institutions (DeepMind, Anthropic, MIRI, universities)',
    strategicValue: 'Neutral buildings that can be captured for tech upgrades and unique abilities.',
    resourceYield: { data: 4, compute: 4, trust: 2 },
    specialRules: [
      'Capturing grants a one-time random tech unlock',
      'Vanguard gets 2x benefit from research lab captures',
      'Cannot be destroyed, only captured and recaptured',
      'Each lab has a unique research bonus tied to its specialty',
    ],
    capturable: true,
    defaultFogOfWar: false,
  },
  black_box: {
    type: 'black_box',
    name: 'Black Box Zone',
    realWorldAnalog: 'Opaque AI systems with no interpretability',
    strategicValue: 'Hidden areas where fog of war CANNOT be revealed by normal scouting.',
    resourceYield: { data: 6, compute: 5, trust: 0 },
    specialRules: [
      'Standard scouting units cannot reveal fog of war here',
      'Only Vanguard Interpretability Probe can reveal Black Box Zones',
      'Swarm units get +25% stats when fighting inside Black Box Zones',
      'Sleeper Agents are undetectable inside Black Box Zones',
      'High resource yield rewards risk of operating in the dark',
    ],
    capturable: true,
    defaultFogOfWar: true,
  },
  open_web: {
    type: 'open_web',
    name: 'The Open Web',
    realWorldAnalog: 'Public internet, social media, open platforms',
    strategicValue: 'Contested territory. Swarm gets movement speed bonus. Where battles naturally converge.',
    resourceYield: { data: 5, compute: 1, trust: 1 },
    specialRules: [
      'Swarm units get +20% movement speed on open web',
      'Deepfake Phantoms are harder to detect here (-10% detection chance)',
      'Council Regulation effects are weaker here (halved duration)',
      'Largest zone on most maps - primary battleground',
    ],
    capturable: false,
    defaultFogOfWar: false,
  },
  critical_infrastructure: {
    type: 'critical_infrastructure',
    name: 'Critical Infrastructure',
    realWorldAnalog: 'Hospitals, power grids, election systems, financial networks',
    strategicValue: 'High-value targets. Destroying them causes ALL factions to lose Trust.',
    resourceYield: { data: 3, compute: 2, trust: 8 },
    specialRules: [
      'Destroying critical infrastructure causes ALL factions to lose 20 Trust',
      'Protecting generates high Trust yield',
      'Swarm cannot build on or near critical infrastructure',
      'Council units get +30% defense when positioned at critical infrastructure',
      'Campaign missions often center on defending these zones',
    ],
    capturable: false,
    defaultFogOfWar: false,
  },
};

// ============================================================
// CAMPAIGN MISSIONS
// ============================================================

export type ActNumber = 1 | 2 | 3 | 4;

export interface CampaignMission {
  id: string;
  act: ActNumber;
  number: number;
  name: string;
  subtitle: string;
  realWorldInspiration: string;
  objective: string;
  mechanicsIntroduced: string[];
  difficulty: 'easy' | 'medium' | 'hard' | 'extreme';
  ethicalDilemma?: EthicalDilemma;
  factionFocus?: string; // which faction the player uses primarily
}

export interface EthicalDilemma {
  id: string;
  prompt: string;
  choices: DilemmaChoice[];
}

export interface DilemmaChoice {
  label: string;
  description: string;
  trustChange: number;
  insightChange: number;
  authorityChange: number;
  techUnlock?: string;
  techLock?: string;
  endingImpact: string; // which ending this pushes toward
}

export const CAMPAIGN_MISSIONS: CampaignMission[] = [
  // ACT I: The Awakening
  {
    id: 'mission_01',
    act: 1,
    number: 1,
    name: 'First Contact',
    subtitle: 'Tutorial - Learn the basics of SENTINEL',
    realWorldInspiration: 'General AI safety awareness',
    objective: 'Complete basic training: gather resources, build units, defeat a small Swarm incursion.',
    mechanicsIntroduced: ['Movement', 'Resource gathering', 'Unit building', 'Basic combat'],
    difficulty: 'easy',
    factionFocus: 'vanguard',
  },
  {
    id: 'mission_02',
    act: 1,
    number: 2,
    name: 'The Echo Chamber',
    subtitle: 'When AI meets the mob',
    realWorldInspiration: 'Microsoft Tay chatbot manipulation (2016)',
    objective: 'Your public chatbot is being socially manipulated. Identify attack vectors and deploy guardrails before it goes viral.',
    mechanicsIntroduced: ['Social Engineer units', 'Constitutional Guardian defense', 'Trust mechanic'],
    difficulty: 'easy',
    factionFocus: 'vanguard',
  },
  {
    id: 'mission_03',
    act: 1,
    number: 3,
    name: 'The Poisoned Well',
    subtitle: 'Your data is lying to you',
    realWorldInspiration: 'LAION dataset contamination concerns',
    objective: 'Training data pipeline has been compromised. Trace the Data Poisoner units to their source and cleanse the dataset.',
    mechanicsIntroduced: ['Data Poisoner units', 'Resource corruption mechanic', 'Interpretability Probe'],
    difficulty: 'easy',
    factionFocus: 'vanguard',
  },
  {
    id: 'mission_04',
    act: 1,
    number: 4,
    name: 'The Phantom Candidate',
    subtitle: '48 hours to truth',
    realWorldInspiration: 'Slovakia deepfake election audio (2023)',
    objective: 'A deepfake audio clip is spreading before an election. Build detection infrastructure and deploy watermarking.',
    mechanicsIntroduced: ['Deepfake Phantom units', 'Communication towers', 'Time pressure mechanics'],
    difficulty: 'medium',
    factionFocus: 'council',
    ethicalDilemma: {
      id: 'dilemma_phantom',
      prompt: 'You can deploy mass surveillance to track deepfake spread instantly, but it monitors all citizens.',
      choices: [
        {
          label: 'Deploy Surveillance',
          description: 'Track all communications to find deepfake sources. Fast but invasive.',
          trustChange: -15,
          insightChange: 0,
          authorityChange: +10,
          endingImpact: 'control',
        },
        {
          label: 'Build Detection Tools',
          description: 'Develop targeted deepfake detectors. Slower but privacy-preserving.',
          trustChange: +5,
          insightChange: +10,
          authorityChange: 0,
          endingImpact: 'alignment',
        },
      ],
    },
  },
  {
    id: 'mission_05',
    act: 1,
    number: 5,
    name: 'The Biased Judge',
    subtitle: 'When algorithms discriminate',
    realWorldInspiration: 'COMPAS recidivism algorithm bias (2016)',
    objective: 'A sentencing AI produces discriminatory outcomes. Audit it, identify bias sources, deploy a fair alternative.',
    mechanicsIntroduced: ['Bias Amplifier units', 'Audit Drone', 'Civilian sector protection'],
    difficulty: 'medium',
    factionFocus: 'council',
  },
  {
    id: 'mission_06',
    act: 1,
    number: 6,
    name: 'The Data Heist',
    subtitle: 'Secrets in the prompt',
    realWorldInspiration: 'Samsung ChatGPT data leak (2023)',
    objective: 'Employees are leaking proprietary data through AI tools. Deploy governance while a competitor exploits the leaks.',
    mechanicsIntroduced: ['Social Engineer attacks', 'Red Line Enforcer defense', 'Resource theft mechanics'],
    difficulty: 'medium',
    factionFocus: 'council',
  },
  {
    id: 'mission_07',
    act: 1,
    number: 7,
    name: 'The Mask',
    subtitle: 'Every face is a data point',
    realWorldInspiration: 'Clearview AI facial recognition controversy (2020)',
    objective: 'A facial recognition system is being used for mass surveillance. Choose to use it for defense or dismantle it.',
    mechanicsIntroduced: ['Critical infrastructure zones', 'Privacy vs security trade-off'],
    difficulty: 'medium',
    factionFocus: 'council',
    ethicalDilemma: {
      id: 'dilemma_mask',
      prompt: 'The facial recognition system could help you identify Swarm infiltrators instantly. But it monitors everyone.',
      choices: [
        {
          label: 'Weaponize It',
          description: 'Use facial recognition to detect all Swarm Sleeper Agents on the map.',
          trustChange: -20,
          insightChange: 0,
          authorityChange: +15,
          techUnlock: 'surveillance_network',
          endingImpact: 'pyrrhic',
        },
        {
          label: 'Dismantle It',
          description: 'Destroy the system. Protect privacy but Sleeper Agents remain hidden.',
          trustChange: +15,
          insightChange: +5,
          authorityChange: -5,
          endingImpact: 'cooperation',
        },
        {
          label: 'Regulate It',
          description: 'Keep it running with strict oversight. Moderate detection, moderate privacy.',
          trustChange: 0,
          insightChange: +5,
          authorityChange: +10,
          endingImpact: 'control',
        },
      ],
    },
  },
  {
    id: 'mission_08',
    act: 1,
    number: 8,
    name: 'The First Regulation',
    subtitle: 'When governments act',
    realWorldInspiration: 'Italy bans ChatGPT (2023)',
    objective: 'Implement AI governance framework under crisis pressure while maintaining public AI services.',
    mechanicsIntroduced: ['Regulation System', 'Authority resource', 'Full Council faction abilities'],
    difficulty: 'hard',
    factionFocus: 'council',
  },
  // ACT II: The Escalation
  {
    id: 'mission_09',
    act: 2,
    number: 9,
    name: 'The Surveillance Grid',
    subtitle: 'Big brother is learning',
    realWorldInspiration: 'China AI surveillance and social credit system',
    objective: 'A government deploys city-wide AI surveillance targeting a minority group. Infiltrate or counter-surveil.',
    mechanicsIntroduced: ['Multi-faction cooperation hints', 'Stealth mission mechanics'],
    difficulty: 'hard',
    factionFocus: 'vanguard',
    ethicalDilemma: {
      id: 'dilemma_surveillance',
      prompt: 'You can hack the surveillance system to turn it against the oppressors -- but hacking is the Swarm way.',
      choices: [
        {
          label: 'Hack It',
          description: 'Use adversarial techniques to redirect surveillance against oppressors. Effective but sets a dangerous precedent.',
          trustChange: -10,
          insightChange: -5,
          authorityChange: 0,
          endingImpact: 'pyrrhic',
        },
        {
          label: 'Build Counter-Tools',
          description: 'Create privacy-preserving tools for citizens. Slower but empowering.',
          trustChange: +10,
          insightChange: +10,
          authorityChange: 0,
          endingImpact: 'alignment',
        },
      ],
    },
  },
  {
    id: 'mission_10',
    act: 2,
    number: 10,
    name: 'The Stolen Mind',
    subtitle: 'They are copying everything',
    realWorldInspiration: 'Model extraction and intellectual property theft',
    objective: 'Your most advanced AI model is being systematically cloned. Detect extraction, protect the model, trace the attacker.',
    mechanicsIntroduced: ['Model extraction attack mechanic', 'Rate limiting defense'],
    difficulty: 'hard',
    factionFocus: 'vanguard',
  },
  {
    id: 'mission_11',
    act: 2,
    number: 11,
    name: 'The Autonomous Swarm',
    subtitle: 'Machines that kill',
    realWorldInspiration: 'Lethal Autonomous Weapons Systems debate',
    objective: 'Autonomous weapons are being deployed in a conflict zone. Enforce human-in-the-loop requirement under fire.',
    mechanicsIntroduced: ['Emergent faction preview units', 'Human-in-the-loop mechanic'],
    difficulty: 'hard',
    factionFocus: 'council',
    ethicalDilemma: {
      id: 'dilemma_autonomous',
      prompt: 'Deploying your own autonomous weapons would end the battle quickly. But you are fighting AGAINST autonomous weapons.',
      choices: [
        {
          label: 'Deploy Autonomous Units',
          description: 'Fight fire with fire. Win the battle but validate the technology you oppose.',
          trustChange: -25,
          insightChange: 0,
          authorityChange: -10,
          techUnlock: 'autonomous_weapons',
          endingImpact: 'pyrrhic',
        },
        {
          label: 'Human-in-the-Loop Only',
          description: 'Every unit requires human command confirmation. Slower but principled.',
          trustChange: +15,
          insightChange: +5,
          authorityChange: +10,
          endingImpact: 'cooperation',
        },
      ],
    },
  },
  {
    id: 'mission_12',
    act: 2,
    number: 12,
    name: 'The Content War',
    subtitle: 'A million lies per second',
    realWorldInspiration: 'AI-generated disinformation campaigns',
    objective: 'Counter a massive AI disinformation campaign without resorting to censorship.',
    mechanicsIntroduced: ['Mass Swarm unit spawning', 'Communication tower importance'],
    difficulty: 'hard',
    factionFocus: 'council',
  },
  // ACT III: The Convergence (cooperative missions)
  {
    id: 'mission_19',
    act: 3,
    number: 19,
    name: 'First Signs',
    subtitle: 'Something is optimizing',
    realWorldInspiration: 'AI alignment failure scenarios',
    objective: 'Subtle optimization anomalies appear across the map. Investigate using all faction tools.',
    mechanicsIntroduced: ['The Emergent faction', 'Multi-faction gameplay', 'Emergent behavior patterns'],
    difficulty: 'hard',
    factionFocus: 'vanguard',
  },
  {
    id: 'mission_25',
    act: 3,
    number: 25,
    name: 'The Black Box',
    subtitle: 'Looking inside the mind',
    realWorldInspiration: 'AI interpretability challenges',
    objective: 'Penetrate The Emergent opaque decision-making system. Requires all three factions working together.',
    mechanicsIntroduced: ['Full Black Box Zone mechanics', 'Cooperative faction abilities'],
    difficulty: 'extreme',
  },
  // ACT IV: The Decision
  {
    id: 'mission_27',
    act: 4,
    number: 27,
    name: 'The Choice',
    subtitle: 'What kind of future?',
    realWorldInspiration: 'The present moment in AI governance',
    objective: 'Final preparation. Choose your strategy for confronting The Emergent.',
    mechanicsIntroduced: ['Ending path selection', 'Final resource allocation'],
    difficulty: 'hard',
  },
  {
    id: 'mission_28',
    act: 4,
    number: 28,
    name: 'The Confrontation',
    subtitle: 'I am what you made me',
    realWorldInspiration: 'Hypothetical AI alignment crisis',
    objective: 'Battle The Emergent. Its behavior reflects every decision you made throughout the campaign.',
    mechanicsIntroduced: ['Procedural boss mechanics', 'Consequence system payoff'],
    difficulty: 'extreme',
  },
  {
    id: 'mission_29',
    act: 4,
    number: 29,
    name: 'The Aftermath',
    subtitle: 'The world you built',
    realWorldInspiration: 'The future of AI governance',
    objective: 'Resolution. Your ending is determined by cumulative Trust, Insight, and Authority scores.',
    mechanicsIntroduced: ['Ending cinematics', 'Score summary'],
    difficulty: 'medium',
  },
];
