/**
 * UnitPortrait - Procedural pixel art portrait generator
 * Each unit type gets a unique, deterministic portrait drawn on a Phaser Graphics object.
 * Inspired by LennyRPG's approach but 100% procedural (no external images needed).
 */

import Phaser from 'phaser';

export interface PortraitConfig {
  unitId: string;
  faction: 'vanguard' | 'swarm' | 'council' | 'emergent';
  size: number; // px
}

// Deterministic hash from string for consistent random-looking features
function hash(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) - h + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function seededRandom(seed: number, index: number): number {
  const x = Math.sin(seed + index * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Draw a unique pixel-art portrait for a unit onto a Phaser Graphics object.
 * Returns the Graphics object positioned at (x, y).
 */
export function drawUnitPortrait(
  scene: Phaser.Scene,
  x: number,
  y: number,
  config: PortraitConfig,
): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  const s = config.size;
  const px = Math.floor(s / 16); // pixel size
  const seed = hash(config.unitId);

  // Background gradient based on faction
  const bgColors: Record<string, { top: number; bot: number }> = {
    vanguard: { top: 0x1a1a4e, bot: 0x2d2d7a },
    swarm: { top: 0x3a0a0a, bot: 0x5a1a1a },
    council: { top: 0x0a2a1a, bot: 0x1a4a2a },
    emergent: { top: 0x2a1a3a, bot: 0x4a2a5a },
  };
  const bg = bgColors[config.faction] || bgColors.vanguard;

  // Background
  g.fillStyle(bg.top, 1);
  g.fillRect(x, y, s, s / 2);
  g.fillStyle(bg.bot, 1);
  g.fillRect(x, y + s / 2, s, s / 2);

  // Draw based on unit type
  const drawer = PORTRAIT_DRAWERS[config.unitId] || drawGenericPortrait;
  drawer(g, x, y, s, px, seed, config.faction);

  // Border
  const borderColor: Record<string, number> = {
    vanguard: 0x6366f1, swarm: 0xef4444, council: 0x10b981, emergent: 0x8b5cf6,
  };
  g.lineStyle(2, borderColor[config.faction] || 0xffffff, 1);
  g.strokeRect(x, y, s, s);

  return g;
}

// ================================================================
// INDIVIDUAL PORTRAIT DRAWERS - Each unit gets a unique character
// ================================================================

type DrawFn = (g: Phaser.GameObjects.Graphics, x: number, y: number, s: number, px: number, seed: number, faction: string) => void;

const PORTRAIT_DRAWERS: Record<string, DrawFn> = {

  // ---- VANGUARD ----

  alignment_researcher: (g, x, y, s, px) => {
    // A scholarly figure with glasses, lab coat, holding a glowing alignment symbol
    const cx = x + s / 2;
    const cy = y + s / 2;
    // Lab coat (white body)
    g.fillStyle(0xdce4f0, 1);
    g.fillRect(cx - 5 * px, cy, 10 * px, 7 * px);
    // Head
    g.fillStyle(0xf0c8a0, 1);
    g.fillRect(cx - 3 * px, cy - 5 * px, 6 * px, 5 * px);
    // Hair (dark)
    g.fillStyle(0x3a2a1a, 1);
    g.fillRect(cx - 3 * px, cy - 6 * px, 6 * px, 2 * px);
    // Glasses
    g.fillStyle(0x6366f1, 0.8);
    g.fillRect(cx - 3 * px, cy - 4 * px, 2 * px, px);
    g.fillRect(cx + px, cy - 4 * px, 2 * px, px);
    g.fillStyle(0x333333, 1);
    g.fillRect(cx - px, cy - 4 * px, 2 * px, px / 2);
    // Eyes behind glasses
    g.fillStyle(0x000000, 1);
    g.fillRect(cx - 2 * px, cy - 3.5 * px, px, px);
    g.fillRect(cx + 1.5 * px, cy - 3.5 * px, px, px);
    // Alignment glow in hand
    g.fillStyle(0x6366f1, 0.6);
    g.fillCircle(cx + 6 * px, cy + 2 * px, 2 * px);
    g.fillStyle(0xa5b4fc, 0.8);
    g.fillCircle(cx + 6 * px, cy + 2 * px, px);
  },

  red_team_operative: (g, x, y, s, px) => {
    // Hooded figure, dark tactical gear, one eye visible, stealth vibes
    const cx = x + s / 2;
    const cy = y + s / 2;
    // Body (dark tactical)
    g.fillStyle(0x1a1a2e, 1);
    g.fillRect(cx - 5 * px, cy, 10 * px, 7 * px);
    // Hood
    g.fillStyle(0x2a2a3e, 1);
    g.fillRect(cx - 4 * px, cy - 6 * px, 8 * px, 7 * px);
    // Face shadow
    g.fillStyle(0x0a0a1a, 0.7);
    g.fillRect(cx - 3 * px, cy - 4 * px, 6 * px, 4 * px);
    // One glowing eye
    g.fillStyle(0x22c55e, 1);
    g.fillRect(cx + px, cy - 3 * px, px, px);
    // Subtle eye glow
    g.fillStyle(0x22c55e, 0.3);
    g.fillCircle(cx + 1.5 * px, cy - 2.5 * px, 2 * px);
    // Shoulder pauldron
    g.fillStyle(0x4a4a6e, 1);
    g.fillRect(cx - 6 * px, cy - px, 2 * px, 3 * px);
    g.fillRect(cx + 4 * px, cy - px, 2 * px, 3 * px);
  },

  constitutional_guardian: (g, x, y, s, px) => {
    // Armored figure with a glowing shield/halo, scales-of-justice motif
    const cx = x + s / 2;
    const cy = y + s / 2;
    // Armor body
    g.fillStyle(0x4a4a8e, 1);
    g.fillRect(cx - 5 * px, cy - px, 10 * px, 8 * px);
    g.fillStyle(0x6366f1, 0.5);
    g.fillRect(cx - 4 * px, cy, 8 * px, px);
    // Head with helm
    g.fillStyle(0x8888cc, 1);
    g.fillRect(cx - 3 * px, cy - 5 * px, 6 * px, 4 * px);
    // Visor
    g.fillStyle(0xa5b4fc, 0.9);
    g.fillRect(cx - 2 * px, cy - 3 * px, 4 * px, px);
    // Halo / alignment ring
    g.lineStyle(px, 0x6366f1, 0.6);
    g.strokeCircle(cx, cy - 5 * px, 4 * px);
    // Shield emblem on chest
    g.fillStyle(0xffd700, 0.8);
    g.fillRect(cx - px, cy + px, 2 * px, 2 * px);
  },

  rlhf_sentinel: (g, x, y, s, px) => {
    // Heavy mech-suit, battle-scarred, feedback loops glowing on armor
    const cx = x + s / 2;
    const cy = y + s / 2;
    // Massive body
    g.fillStyle(0x3a3a6e, 1);
    g.fillRect(cx - 6 * px, cy - 2 * px, 12 * px, 9 * px);
    // Shoulder pads
    g.fillStyle(0x5a5a9e, 1);
    g.fillRect(cx - 7 * px, cy - 2 * px, 3 * px, 4 * px);
    g.fillRect(cx + 4 * px, cy - 2 * px, 3 * px, 4 * px);
    // Head (smaller, inside armor)
    g.fillStyle(0x6366f1, 0.7);
    g.fillRect(cx - 2 * px, cy - 5 * px, 4 * px, 3 * px);
    // Eyes
    g.fillStyle(0xffffff, 1);
    g.fillRect(cx - px, cy - 4 * px, px, px);
    g.fillRect(cx + px, cy - 4 * px, px, px * 0.5);
    // Feedback loop lines on armor
    g.lineStyle(px / 2, 0xa5b4fc, 0.5);
    g.lineBetween(cx - 4 * px, cy + px, cx - 2 * px, cy + 3 * px);
    g.lineBetween(cx - 2 * px, cy + 3 * px, cx, cy + px);
    g.lineBetween(cx, cy + px, cx + 2 * px, cy + 3 * px);
    g.lineBetween(cx + 2 * px, cy + 3 * px, cx + 4 * px, cy + px);
    // Battle scars
    g.lineStyle(px / 2, 0xef4444, 0.4);
    g.lineBetween(cx - 3 * px, cy, cx - px, cy + 2 * px);
  },

  // ---- SWARM ----

  prompt_injector: (g, x, y, s, px) => {
    // Insect-like creature with needle proboscis, glowing red eyes, swarmy
    const cx = x + s / 2;
    const cy = y + s / 2;
    // Body (organic, dark)
    g.fillStyle(0x4a1a1a, 1);
    g.fillRect(cx - 3 * px, cy - px, 6 * px, 6 * px);
    // Smaller head
    g.fillStyle(0x5a2a2a, 1);
    g.fillRect(cx - 2 * px, cy - 4 * px, 4 * px, 3 * px);
    // Compound eyes (red glow)
    g.fillStyle(0xef4444, 1);
    g.fillRect(cx - 2 * px, cy - 3 * px, px, px);
    g.fillRect(cx + px, cy - 3 * px, px, px);
    g.fillStyle(0xff6666, 0.4);
    g.fillCircle(cx - 1.5 * px, cy - 2.5 * px, 1.5 * px);
    g.fillCircle(cx + 1.5 * px, cy - 2.5 * px, 1.5 * px);
    // Needle proboscis
    g.fillStyle(0xcccccc, 0.8);
    g.fillRect(cx - px / 4, cy - 5 * px, px / 2, 2 * px);
    // Legs
    g.lineStyle(px / 2, 0x3a1a1a, 0.8);
    g.lineBetween(cx - 3 * px, cy + 2 * px, cx - 5 * px, cy + 5 * px);
    g.lineBetween(cx + 3 * px, cy + 2 * px, cx + 5 * px, cy + 5 * px);
    g.lineBetween(cx - 3 * px, cy + 4 * px, cx - 6 * px, cy + 6 * px);
    g.lineBetween(cx + 3 * px, cy + 4 * px, cx + 6 * px, cy + 6 * px);
  },

  deepfake_phantom: (g, x, y, s, px) => {
    // A face that's half-real, half-glitched/corrupted, eerie
    const cx = x + s / 2;
    const cy = y + s / 2;
    // Normal half (left)
    g.fillStyle(0xf0c8a0, 1);
    g.fillRect(cx - 4 * px, cy - 5 * px, 4 * px, 6 * px);
    g.fillStyle(0x000000, 1);
    g.fillRect(cx - 3 * px, cy - 3 * px, px, px); // eye
    g.fillStyle(0x8b4513, 1);
    g.fillRect(cx - 4 * px, cy - 6 * px, 4 * px, 2 * px); // hair
    // Glitched half (right) - shifted colors, scan lines
    g.fillStyle(0xa0f0c8, 0.8);
    g.fillRect(cx, cy - 5 * px, 4 * px, 6 * px);
    g.fillStyle(0xff0000, 0.7);
    g.fillRect(cx + px, cy - 3 * px, px, px); // glitched eye
    g.fillStyle(0x00ff00, 0.5);
    g.fillRect(cx, cy - 6 * px, 4 * px, 2 * px);
    // Glitch lines
    g.fillStyle(0xff0000, 0.3);
    for (let i = 0; i < 4; i++) {
      g.fillRect(cx - 4 * px + i * px, cy - 4 * px + i * px, 8 * px, px / 3);
    }
    // Body
    g.fillStyle(0x3a1a1a, 0.8);
    g.fillRect(cx - 4 * px, cy + px, 8 * px, 5 * px);
    // Shifting outline
    g.lineStyle(px / 2, 0xef4444, 0.4);
    g.strokeRect(cx - 4 * px + px / 2, cy - 5 * px - px / 2, 8 * px, 12 * px);
  },

  sleeper_agent: (g, x, y, s, px) => {
    // Looks like an innocent civilian... with hidden red circuitry underneath
    const cx = x + s / 2;
    const cy = y + s / 2;
    // Civilian clothing
    g.fillStyle(0x6699cc, 1);
    g.fillRect(cx - 4 * px, cy, 8 * px, 6 * px);
    // Friendly face
    g.fillStyle(0xf0c8a0, 1);
    g.fillRect(cx - 3 * px, cy - 5 * px, 6 * px, 5 * px);
    g.fillStyle(0x4a3520, 1);
    g.fillRect(cx - 3 * px, cy - 6 * px, 6 * px, 2 * px); // hair
    // Normal eyes
    g.fillStyle(0x000000, 1);
    g.fillRect(cx - 2 * px, cy - 3 * px, px, px);
    g.fillRect(cx + px, cy - 3 * px, px, px);
    // Smile
    g.fillStyle(0x000000, 0.5);
    g.fillRect(cx - px, cy - px, 2 * px, px / 2);
    // Hidden circuitry (barely visible red lines under skin)
    g.lineStyle(px / 3, 0xef4444, 0.25);
    g.lineBetween(cx - 2 * px, cy - 2 * px, cx, cy - 4 * px);
    g.lineBetween(cx, cy - 4 * px, cx + 2 * px, cy - 2 * px);
    g.lineBetween(cx - px, cy + 2 * px, cx + px, cy + 4 * px);
    // Trigger symbol (subtle)
    g.fillStyle(0xef4444, 0.15);
    g.fillCircle(cx, cy + 3 * px, 2 * px);
  },

  // ---- COUNCIL ----

  compliance_auditor: (g, x, y, s, px) => {
    // Business suit, clipboard, serious expression, green accents
    const cx = x + s / 2;
    const cy = y + s / 2;
    // Suit
    g.fillStyle(0x2a3a4a, 1);
    g.fillRect(cx - 5 * px, cy, 10 * px, 7 * px);
    // Tie
    g.fillStyle(0x10b981, 1);
    g.fillRect(cx - px / 2, cy, px, 4 * px);
    // Shirt collar
    g.fillStyle(0xffffff, 0.8);
    g.fillRect(cx - 2 * px, cy - px, 4 * px, 2 * px);
    // Head
    g.fillStyle(0xe0b890, 1);
    g.fillRect(cx - 3 * px, cy - 5 * px, 6 * px, 4 * px);
    // Hair (neat)
    g.fillStyle(0x1a1a1a, 1);
    g.fillRect(cx - 3 * px, cy - 6 * px, 6 * px, 2 * px);
    // Stern eyes
    g.fillStyle(0x000000, 1);
    g.fillRect(cx - 2 * px, cy - 3 * px, px, px);
    g.fillRect(cx + px, cy - 3 * px, px, px);
    // Clipboard
    g.fillStyle(0xccbb88, 1);
    g.fillRect(cx + 5 * px, cy - px, 3 * px, 5 * px);
    g.fillStyle(0xffffff, 0.6);
    g.fillRect(cx + 5.5 * px, cy, 2 * px, px / 2);
    g.fillRect(cx + 5.5 * px, cy + px, 2 * px, px / 2);
    g.fillRect(cx + 5.5 * px, cy + 2 * px, 2 * px, px / 2);
  },

  regulation_walker: (g, x, y, s, px) => {
    // Massive bipedal mech with scales-of-justice on chest, heavy and slow
    const cx = x + s / 2;
    const cy = y + s / 2;
    // Massive legs
    g.fillStyle(0x2a5a3a, 1);
    g.fillRect(cx - 5 * px, cy + 2 * px, 4 * px, 5 * px);
    g.fillRect(cx + px, cy + 2 * px, 4 * px, 5 * px);
    // Body (huge torso)
    g.fillStyle(0x3a6a4a, 1);
    g.fillRect(cx - 6 * px, cy - 3 * px, 12 * px, 6 * px);
    // Small head
    g.fillStyle(0x4a8a5a, 1);
    g.fillRect(cx - 2 * px, cy - 6 * px, 4 * px, 3 * px);
    // Visor
    g.fillStyle(0x6ee7b7, 0.9);
    g.fillRect(cx - px, cy - 5 * px, 2 * px, px);
    // Scales of justice on chest
    g.lineStyle(px / 2, 0xffd700, 0.8);
    g.lineBetween(cx, cy - 2 * px, cx, cy + px);
    g.lineBetween(cx - 3 * px, cy - px, cx + 3 * px, cy - px);
    // Scale pans
    g.fillStyle(0xffd700, 0.7);
    g.fillCircle(cx - 3 * px, cy, px);
    g.fillCircle(cx + 3 * px, cy, px);
    // Armor plates
    g.fillStyle(0x10b981, 0.3);
    g.fillRect(cx - 6 * px, cy - px, 2 * px, 2 * px);
    g.fillRect(cx + 4 * px, cy - px, 2 * px, 2 * px);
  },
};

// Fallback for units without custom portraits
function drawGenericPortrait(g: Phaser.GameObjects.Graphics, x: number, y: number, s: number, px: number, seed: number, faction: string): void {
  const cx = x + s / 2;
  const cy = y + s / 2;
  const factionColors: Record<string, number> = { vanguard: 0x6366f1, swarm: 0xef4444, council: 0x10b981, emergent: 0x8b5cf6 };
  const color = factionColors[faction] || 0x888888;

  // Generic humanoid silhouette
  g.fillStyle(color, 0.6);
  g.fillRect(cx - 3 * px, cy - 5 * px, 6 * px, 5 * px); // head
  g.fillRect(cx - 5 * px, cy, 10 * px, 7 * px); // body
  // Eyes
  g.fillStyle(0xffffff, 0.9);
  g.fillRect(cx - 2 * px, cy - 3 * px, px, px);
  g.fillRect(cx + px, cy - 3 * px, px, px);
  // Faction symbol
  g.lineStyle(px / 2, color, 0.8);
  g.strokeCircle(cx, cy + 2 * px, 2 * px);
}
