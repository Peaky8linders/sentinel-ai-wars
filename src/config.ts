/**
 * SENTINEL: The AI Wars - Game Configuration
 */

import Phaser from 'phaser';
import { MenuScene } from './scenes/MenuScene';
import { FactionSelectScene } from './scenes/FactionSelectScene';
import { WorldScene } from './scenes/WorldScene';
import { BattleScene } from './scenes/BattleScene';

export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

export const COLORS = {
  background: 0x0a0a1a,
  vanguard: 0x6366f1,
  vanguardLight: 0xa5b4fc,
  swarm: 0xef4444,
  swarmLight: 0xfca5a5,
  council: 0x10b981,
  councilLight: 0x6ee7b7,
  emergent: 0x8b5cf6,
  emergentLight: 0xc4b5fd,
  gold: 0xd97706,
  white: 0xffffff,
  darkPanel: 0x1a1a2e,
  midPanel: 0x16213e,
  textPrimary: 0xffffff,
  textSecondary: 0x94a3b8,
  healthBar: 0x22c55e,
  healthBarDamage: 0xef4444,
  resourceData: 0x3b82f6,
  resourceCompute: 0xf59e0b,
  resourceTrust: 0x10b981,
};

export const FONT = {
  family: 'monospace',
  title: { fontSize: '48px', color: '#ffffff', fontFamily: 'monospace' },
  subtitle: { fontSize: '24px', color: '#94a3b8', fontFamily: 'monospace' },
  heading: { fontSize: '20px', color: '#ffffff', fontFamily: 'monospace', fontStyle: 'bold' },
  body: { fontSize: '16px', color: '#e2e8f0', fontFamily: 'monospace' },
  small: { fontSize: '12px', color: '#94a3b8', fontFamily: 'monospace' },
  button: { fontSize: '18px', color: '#ffffff', fontFamily: 'monospace', fontStyle: 'bold' },
};

export const gameConfig: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  parent: 'game-container',
  backgroundColor: '#0a0a1a',
  scene: [MenuScene, FactionSelectScene, WorldScene, BattleScene],
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false,
    },
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  pixelArt: true,
};

// Game balance constants
export const BALANCE = {
  startingData: 400,
  startingCompute: 100,
  startingTrust: 100,
  maxTrust: 200,
  dataGatherRate: 2, // per second per worker
  computeGatherRate: 1,
  trustDecayRate: 0.1, // per second if no civilian sectors protected
  trustGainRate: 1, // per second per protected civilian sector
  unitCap: 50,
  buildQueueMax: 5,
  mutationResistanceGain: 0.15, // 15% resistance per death to specific counter
  insightPerAnalysis: 10,
  authorityPerNeutralBuilding: 1, // per second
  poisonStatReduction: 0.2, // 20% stat reduction from poisoned resources
  rlhfStackMax: 10,
  rlhfAttackPerStack: 2,
  rlhfDefensePerStack: 1,
};
