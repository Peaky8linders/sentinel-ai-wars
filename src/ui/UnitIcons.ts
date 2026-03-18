/**
 * UnitIcons - Small 24x24 pixel-art icons for build menus and HUD
 * Each unit gets a distinctive mini-icon drawn procedurally
 */

import Phaser from 'phaser';

type IconDrawFn = (g: Phaser.GameObjects.Graphics, x: number, y: number, s: number) => void;

/** Draw a unit's mini-icon at (x, y) with size s. Returns the Graphics object. */
export function drawUnitIcon(
  scene: Phaser.Scene,
  x: number,
  y: number,
  unitId: string,
  faction: 'vanguard' | 'swarm' | 'council' | 'emergent',
  size = 24,
): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  const factionColors: Record<string, { bg: number; accent: number }> = {
    vanguard: { bg: 0x1a1a4e, accent: 0x6366f1 },
    swarm: { bg: 0x3a0a0a, accent: 0xef4444 },
    council: { bg: 0x0a2a1a, accent: 0x10b981 },
    emergent: { bg: 0x2a1a3a, accent: 0x8b5cf6 },
  };
  const fc = factionColors[faction] || factionColors.vanguard;

  // Background
  g.fillStyle(fc.bg, 1);
  g.fillRoundedRect(x, y, size, size, 3);
  g.lineStyle(1, fc.accent, 0.6);
  g.strokeRoundedRect(x, y, size, size, 3);

  // Draw unit-specific icon
  const drawer = ICON_DRAWERS[unitId];
  if (drawer) {
    drawer(g, x, y, size);
  } else {
    // Generic: faction-colored diamond
    g.fillStyle(fc.accent, 0.8);
    const cx = x + size / 2, cy = y + size / 2, r = size * 0.3;
    g.beginPath();
    g.moveTo(cx, cy - r);
    g.lineTo(cx + r, cy);
    g.lineTo(cx, cy + r);
    g.lineTo(cx - r, cy);
    g.closePath();
    g.fillPath();
  }

  return g;
}

const ICON_DRAWERS: Record<string, IconDrawFn> = {

  // ======== VANGUARD ========

  alignment_researcher: (g, x, y, s) => {
    const cx = x + s / 2, cy = y + s / 2, p = s / 8;
    // Head
    g.fillStyle(0xf0c8a0, 1);
    g.fillRect(cx - 2 * p, cy - 3 * p, 4 * p, 3 * p);
    // Glasses
    g.fillStyle(0x6366f1, 0.9);
    g.fillRect(cx - 2 * p, cy - 2 * p, 1.5 * p, p);
    g.fillRect(cx + 0.5 * p, cy - 2 * p, 1.5 * p, p);
    // Body (lab coat)
    g.fillStyle(0xdce4f0, 1);
    g.fillRect(cx - 2.5 * p, cy, 5 * p, 3 * p);
    // Glow orb
    g.fillStyle(0x6366f1, 0.5);
    g.fillCircle(cx + 3 * p, cy + p, 1.5 * p);
    g.fillStyle(0xa5b4fc, 0.8);
    g.fillCircle(cx + 3 * p, cy + p, 0.7 * p);
  },

  red_team_operative: (g, x, y, s) => {
    const cx = x + s / 2, cy = y + s / 2, p = s / 8;
    // Hood
    g.fillStyle(0x2a2a3e, 1);
    g.fillRect(cx - 2.5 * p, cy - 3 * p, 5 * p, 4 * p);
    // Face shadow
    g.fillStyle(0x0a0a1a, 0.8);
    g.fillRect(cx - 1.5 * p, cy - 2 * p, 3 * p, 2 * p);
    // Glowing eye
    g.fillStyle(0x22c55e, 1);
    g.fillRect(cx + 0.5 * p, cy - 1.5 * p, p * 0.8, p * 0.8);
    g.fillStyle(0x22c55e, 0.3);
    g.fillCircle(cx + p, cy - p, 1.5 * p);
    // Body
    g.fillStyle(0x1a1a2e, 1);
    g.fillRect(cx - 2 * p, cy + p, 4 * p, 2.5 * p);
  },

  constitutional_guardian: (g, x, y, s) => {
    const cx = x + s / 2, cy = y + s / 2, p = s / 8;
    // Helmet
    g.fillStyle(0x8888cc, 1);
    g.fillRect(cx - 2 * p, cy - 3 * p, 4 * p, 3 * p);
    // Visor
    g.fillStyle(0xa5b4fc, 0.9);
    g.fillRect(cx - 1.5 * p, cy - 2 * p, 3 * p, p);
    // Body armor
    g.fillStyle(0x4a4a8e, 1);
    g.fillRect(cx - 2.5 * p, cy, 5 * p, 3 * p);
    // Halo
    g.lineStyle(p * 0.5, 0x6366f1, 0.6);
    g.strokeCircle(cx, cy - 3 * p, 2.5 * p);
    // Shield emblem
    g.fillStyle(0xffd700, 0.8);
    g.fillRect(cx - 0.5 * p, cy + 0.5 * p, p, p);
  },

  rlhf_sentinel: (g, x, y, s) => {
    const cx = x + s / 2, cy = y + s / 2, p = s / 8;
    // Massive body
    g.fillStyle(0x3a3a6e, 1);
    g.fillRect(cx - 3 * p, cy - p, 6 * p, 4 * p);
    // Shoulder pads
    g.fillStyle(0x5a5a9e, 1);
    g.fillRect(cx - 3.5 * p, cy - p, 1.5 * p, 2 * p);
    g.fillRect(cx + 2 * p, cy - p, 1.5 * p, 2 * p);
    // Small head
    g.fillStyle(0x6366f1, 0.7);
    g.fillRect(cx - 1.5 * p, cy - 3 * p, 3 * p, 2 * p);
    // Eyes
    g.fillStyle(0xffffff, 1);
    g.fillRect(cx - p, cy - 2.5 * p, 0.7 * p, 0.7 * p);
    g.fillRect(cx + 0.3 * p, cy - 2.5 * p, 0.7 * p, 0.7 * p);
    // Feedback lines on chest
    g.lineStyle(p * 0.3, 0xa5b4fc, 0.6);
    g.lineBetween(cx - 2 * p, cy + p, cx, cy + 2 * p);
    g.lineBetween(cx, cy + 2 * p, cx + 2 * p, cy + p);
  },

  interpretability_probe: (g, x, y, s) => {
    const cx = x + s / 2, cy = y + s / 2, p = s / 8;
    // Satellite dish shape
    g.fillStyle(0x6366f1, 0.5);
    g.beginPath();
    g.arc(cx, cy - p, 3 * p, Math.PI, 0, false);
    g.fillPath();
    // Antenna stem
    g.fillStyle(0xcccccc, 0.8);
    g.fillRect(cx - 0.3 * p, cy - p, 0.6 * p, 3 * p);
    // Scan beam
    g.fillStyle(0xa5b4fc, 0.3);
    g.beginPath();
    g.moveTo(cx, cy - p);
    g.lineTo(cx - 2.5 * p, cy + 3 * p);
    g.lineTo(cx + 2.5 * p, cy + 3 * p);
    g.closePath();
    g.fillPath();
    // Eye lens
    g.fillStyle(0xffffff, 0.9);
    g.fillCircle(cx, cy - p, 0.8 * p);
  },

  robustness_shield: (g, x, y, s) => {
    const cx = x + s / 2, cy = y + s / 2, p = s / 8;
    // Shield shape
    g.fillStyle(0x6366f1, 0.4);
    g.beginPath();
    g.moveTo(cx, cy - 3 * p);
    g.lineTo(cx + 3 * p, cy - p);
    g.lineTo(cx + 2.5 * p, cy + 2 * p);
    g.lineTo(cx, cy + 3.5 * p);
    g.lineTo(cx - 2.5 * p, cy + 2 * p);
    g.lineTo(cx - 3 * p, cy - p);
    g.closePath();
    g.fillPath();
    g.lineStyle(p * 0.4, 0xa5b4fc, 0.8);
    g.strokePath();
    // Check mark
    g.lineStyle(p * 0.5, 0x22c55e, 1);
    g.lineBetween(cx - p, cy, cx - 0.2 * p, cy + 1.5 * p);
    g.lineBetween(cx - 0.2 * p, cy + 1.5 * p, cx + 1.5 * p, cy - p);
  },

  mechanistic_scanner: (g, x, y, s) => {
    const cx = x + s / 2, cy = y + s / 2, p = s / 8;
    // Building base
    g.fillStyle(0x3a3a6e, 1);
    g.fillRect(cx - 2.5 * p, cy, 5 * p, 3 * p);
    // Scanner dish
    g.fillStyle(0x6366f1, 0.6);
    g.fillCircle(cx, cy - p, 2.5 * p);
    g.fillStyle(0x1a1a4e, 1);
    g.fillCircle(cx, cy - p, 1.5 * p);
    // Scan rings
    g.lineStyle(p * 0.3, 0xa5b4fc, 0.4);
    g.strokeCircle(cx, cy - p, 3 * p);
    // Center eye
    g.fillStyle(0xa5b4fc, 1);
    g.fillCircle(cx, cy - p, 0.6 * p);
  },

  superalignment_core: (g, x, y, s) => {
    const cx = x + s / 2, cy = y + s / 2, p = s / 8;
    // Glowing core
    g.fillStyle(0x6366f1, 0.2);
    g.fillCircle(cx, cy, 3.5 * p);
    g.fillStyle(0x6366f1, 0.4);
    g.fillCircle(cx, cy, 2.5 * p);
    g.fillStyle(0xa5b4fc, 0.6);
    g.fillCircle(cx, cy, 1.5 * p);
    g.fillStyle(0xffffff, 0.9);
    g.fillCircle(cx, cy, 0.6 * p);
    // Orbital rings
    g.lineStyle(p * 0.3, 0xa5b4fc, 0.5);
    g.strokeCircle(cx, cy, 3 * p);
    // Star points
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2;
      const ex = cx + Math.cos(angle) * 3.5 * p;
      const ey = cy + Math.sin(angle) * 3.5 * p;
      g.fillStyle(0xffffff, 0.7);
      g.fillCircle(ex, ey, 0.4 * p);
    }
  },

  // ======== SWARM ========

  prompt_injector: (g, x, y, s) => {
    const cx = x + s / 2, cy = y + s / 2, p = s / 8;
    // Bug body
    g.fillStyle(0x4a1a1a, 1);
    g.fillRect(cx - 1.5 * p, cy - p, 3 * p, 3 * p);
    // Head
    g.fillStyle(0x5a2a2a, 1);
    g.fillRect(cx - p, cy - 3 * p, 2 * p, 2 * p);
    // Red eyes
    g.fillStyle(0xef4444, 1);
    g.fillRect(cx - p, cy - 2.5 * p, 0.6 * p, 0.6 * p);
    g.fillRect(cx + 0.4 * p, cy - 2.5 * p, 0.6 * p, 0.6 * p);
    // Needle
    g.fillStyle(0xcccccc, 0.8);
    g.fillRect(cx - 0.15 * p, cy - 4.5 * p, 0.3 * p, 1.5 * p);
    // Legs
    g.lineStyle(p * 0.3, 0x3a1a1a, 0.8);
    g.lineBetween(cx - 1.5 * p, cy + p, cx - 3 * p, cy + 3 * p);
    g.lineBetween(cx + 1.5 * p, cy + p, cx + 3 * p, cy + 3 * p);
  },

  deepfake_phantom: (g, x, y, s) => {
    const cx = x + s / 2, cy = y + s / 2, p = s / 8;
    // Split face - left normal
    g.fillStyle(0xf0c8a0, 1);
    g.fillRect(cx - 2.5 * p, cy - 3 * p, 2.5 * p, 4 * p);
    // Right glitched
    g.fillStyle(0xa0f0c8, 0.8);
    g.fillRect(cx, cy - 3 * p, 2.5 * p, 4 * p);
    // Eyes
    g.fillStyle(0x000000, 1);
    g.fillRect(cx - 1.5 * p, cy - 1.5 * p, 0.7 * p, 0.7 * p);
    g.fillStyle(0xff0000, 0.9);
    g.fillRect(cx + 0.8 * p, cy - 1.5 * p, 0.7 * p, 0.7 * p);
    // Glitch lines
    g.fillStyle(0xff0000, 0.3);
    g.fillRect(cx - 2.5 * p, cy - 0.5 * p, 5 * p, 0.3 * p);
    g.fillRect(cx - 2.5 * p, cy + p, 5 * p, 0.3 * p);
    // Body
    g.fillStyle(0x3a1a1a, 0.7);
    g.fillRect(cx - 2 * p, cy + 1.5 * p, 4 * p, 2 * p);
  },

  data_poisoner: (g, x, y, s) => {
    const cx = x + s / 2, cy = y + s / 2, p = s / 8;
    // Cloaked figure
    g.fillStyle(0x1a1a1a, 0.7);
    g.fillRect(cx - 2 * p, cy - 2 * p, 4 * p, 5 * p);
    // Vial of poison
    g.fillStyle(0x22cc44, 0.8);
    g.fillRect(cx + p, cy - p, 1.5 * p, 2.5 * p);
    g.fillStyle(0xcccccc, 0.8);
    g.fillRect(cx + 1.2 * p, cy - 1.8 * p, 0.6 * p, p);
    // Drip
    g.fillStyle(0x22cc44, 0.6);
    g.fillCircle(cx + 1.5 * p, cy + 2.5 * p, 0.4 * p);
    // Invisible shimmer
    g.lineStyle(p * 0.2, 0xffffff, 0.15);
    g.strokeRect(cx - 2.5 * p, cy - 2.5 * p, 5 * p, 6 * p);
  },

  jailbreak_worm: (g, x, y, s) => {
    const cx = x + s / 2, cy = y + s / 2, p = s / 8;
    // Worm body segments
    g.fillStyle(0x6a2a2a, 1);
    g.fillCircle(cx - 1.5 * p, cy + p, 1.2 * p);
    g.fillCircle(cx, cy - 0.5 * p, 1.3 * p);
    g.fillCircle(cx + 1.5 * p, cy + 0.5 * p, 1.2 * p);
    // Head
    g.fillStyle(0x8a3a3a, 1);
    g.fillCircle(cx - 2.5 * p, cy + 2 * p, 1.5 * p);
    // Jaws
    g.fillStyle(0xcccccc, 0.8);
    g.fillRect(cx - 3.5 * p, cy + 1.5 * p, 0.8 * p, 1.5 * p);
    g.fillRect(cx - 2 * p, cy + 2.5 * p, 0.8 * p, 1 * p);
    // Eye
    g.fillStyle(0xef4444, 1);
    g.fillCircle(cx - 2.5 * p, cy + 1.5 * p, 0.4 * p);
  },

  sleeper_agent: (g, x, y, s) => {
    const cx = x + s / 2, cy = y + s / 2, p = s / 8;
    // Civilian appearance
    g.fillStyle(0x6699cc, 1);
    g.fillRect(cx - 2 * p, cy, 4 * p, 3 * p);
    // Friendly face
    g.fillStyle(0xf0c8a0, 1);
    g.fillRect(cx - 1.5 * p, cy - 2.5 * p, 3 * p, 2.5 * p);
    g.fillStyle(0x4a3520, 1);
    g.fillRect(cx - 1.5 * p, cy - 3 * p, 3 * p, p);
    // Smiling eyes
    g.fillStyle(0x000000, 1);
    g.fillRect(cx - p, cy - 1.5 * p, 0.5 * p, 0.5 * p);
    g.fillRect(cx + 0.5 * p, cy - 1.5 * p, 0.5 * p, 0.5 * p);
    // Hidden red dot (trigger)
    g.fillStyle(0xef4444, 0.2);
    g.fillCircle(cx, cy + 1.5 * p, p);
  },

  bias_amplifier: (g, x, y, s) => {
    const cx = x + s / 2, cy = y + s / 2, p = s / 8;
    // Speaker/amplifier shape
    g.fillStyle(0x4a1a1a, 1);
    g.fillRect(cx - p, cy - 2 * p, 2.5 * p, 4 * p);
    // Cone
    g.fillStyle(0x6a2a2a, 1);
    g.beginPath();
    g.moveTo(cx + 1.5 * p, cy - 2 * p);
    g.lineTo(cx + 3.5 * p, cy - 3 * p);
    g.lineTo(cx + 3.5 * p, cy + 3 * p);
    g.lineTo(cx + 1.5 * p, cy + 2 * p);
    g.closePath();
    g.fillPath();
    // Sound waves (divisive)
    g.lineStyle(p * 0.3, 0xef4444, 0.4);
    g.strokeCircle(cx - 2 * p, cy, 1.5 * p);
    g.lineStyle(p * 0.3, 0xef4444, 0.25);
    g.strokeCircle(cx - 2 * p, cy, 2.5 * p);
  },

  social_engineer: (g, x, y, s) => {
    const cx = x + s / 2, cy = y + s / 2, p = s / 8;
    // Puppet master hands
    g.fillStyle(0x5a2a2a, 1);
    g.fillRect(cx - 2 * p, cy - 3 * p, 4 * p, 2 * p);
    // Strings
    g.lineStyle(p * 0.2, 0xcccccc, 0.6);
    g.lineBetween(cx - 1.5 * p, cy - p, cx - 2 * p, cy + 2 * p);
    g.lineBetween(cx, cy - p, cx, cy + 2 * p);
    g.lineBetween(cx + 1.5 * p, cy - p, cx + 2 * p, cy + 2 * p);
    // Puppet (small figure)
    g.fillStyle(0xf0c8a0, 0.7);
    g.fillCircle(cx, cy + 2.5 * p, p);
    g.fillStyle(0x6699cc, 0.5);
    g.fillRect(cx - 0.8 * p, cy + 3 * p, 1.6 * p, p);
  },

  zero_day_leviathan: (g, x, y, s) => {
    const cx = x + s / 2, cy = y + s / 2, p = s / 8;
    // Massive beast silhouette
    g.fillStyle(0x5a1a1a, 1);
    g.fillRect(cx - 3 * p, cy - p, 6 * p, 3 * p);
    // Head with horn
    g.fillStyle(0x6a2a2a, 1);
    g.fillRect(cx - 3.5 * p, cy - 2.5 * p, 3 * p, 2 * p);
    g.fillStyle(0xcccccc, 0.8);
    g.fillRect(cx - 3.5 * p, cy - 3.5 * p, 0.8 * p, 1.5 * p);
    // Glowing red eye
    g.fillStyle(0xef4444, 1);
    g.fillCircle(cx - 2.5 * p, cy - 2 * p, 0.5 * p);
    g.fillStyle(0xef4444, 0.3);
    g.fillCircle(cx - 2.5 * p, cy - 2 * p, 1.2 * p);
    // "0" mark
    g.lineStyle(p * 0.4, 0xef4444, 0.7);
    g.strokeCircle(cx + 1.5 * p, cy, 1.2 * p);
  },

  // ======== COUNCIL ========

  compliance_auditor: (g, x, y, s) => {
    const cx = x + s / 2, cy = y + s / 2, p = s / 8;
    // Suit
    g.fillStyle(0x2a3a4a, 1);
    g.fillRect(cx - 2 * p, cy, 4 * p, 3 * p);
    // Green tie
    g.fillStyle(0x10b981, 1);
    g.fillRect(cx - 0.2 * p, cy, 0.4 * p, 2 * p);
    // Head
    g.fillStyle(0xe0b890, 1);
    g.fillRect(cx - 1.5 * p, cy - 2.5 * p, 3 * p, 2.5 * p);
    g.fillStyle(0x1a1a1a, 1);
    g.fillRect(cx - 1.5 * p, cy - 3 * p, 3 * p, p);
    // Clipboard
    g.fillStyle(0xccbb88, 1);
    g.fillRect(cx + 2.5 * p, cy - p, 1.5 * p, 2.5 * p);
    g.fillStyle(0xffffff, 0.5);
    g.fillRect(cx + 2.7 * p, cy - 0.3 * p, p, 0.2 * p);
    g.fillRect(cx + 2.7 * p, cy + 0.3 * p, p, 0.2 * p);
  },

  standards_inspector: (g, x, y, s) => {
    const cx = x + s / 2, cy = y + s / 2, p = s / 8;
    // Figure with magnifying glass
    g.fillStyle(0x2a4a3a, 1);
    g.fillRect(cx - 2 * p, cy, 4 * p, 3 * p);
    g.fillStyle(0xe0b890, 1);
    g.fillRect(cx - 1.5 * p, cy - 2.5 * p, 3 * p, 2.5 * p);
    // Magnifying glass
    g.lineStyle(p * 0.4, 0x10b981, 0.8);
    g.strokeCircle(cx + 2.5 * p, cy - p, 1.2 * p);
    g.lineBetween(cx + 3.3 * p, cy - 0.2 * p, cx + 4 * p, cy + p);
    // Eye (looking through glass)
    g.fillStyle(0x000000, 1);
    g.fillRect(cx + 2 * p, cy - 1.2 * p, 0.6 * p, 0.6 * p);
  },

  treaty_negotiator: (g, x, y, s) => {
    const cx = x + s / 2, cy = y + s / 2, p = s / 8;
    // Two hands shaking
    g.fillStyle(0xe0b890, 1);
    g.fillRect(cx - 3 * p, cy - p, 2.5 * p, 1.5 * p);
    g.fillStyle(0xd0a880, 1);
    g.fillRect(cx + 0.5 * p, cy - p, 2.5 * p, 1.5 * p);
    // Clasp
    g.fillStyle(0xe0b890, 0.8);
    g.fillRect(cx - 0.5 * p, cy - 0.5 * p, p, p);
    // Olive branch
    g.lineStyle(p * 0.3, 0x10b981, 0.7);
    g.lineBetween(cx, cy - 2 * p, cx, cy + 2 * p);
    g.fillStyle(0x10b981, 0.6);
    g.fillCircle(cx - 0.8 * p, cy - 1.5 * p, 0.5 * p);
    g.fillCircle(cx + 0.8 * p, cy - 0.5 * p, 0.5 * p);
    g.fillCircle(cx - 0.8 * p, cy + 0.5 * p, 0.5 * p);
  },

  whistleblower: (g, x, y, s) => {
    const cx = x + s / 2, cy = y + s / 2, p = s / 8;
    // Cloaked figure
    g.fillStyle(0x1a3a2a, 0.8);
    g.fillRect(cx - 2 * p, cy - 2 * p, 4 * p, 5 * p);
    // Face
    g.fillStyle(0xe0b890, 0.8);
    g.fillRect(cx - p, cy - 2 * p, 2 * p, 1.5 * p);
    // Document
    g.fillStyle(0xffffff, 0.9);
    g.fillRect(cx + 2 * p, cy - p, 1.5 * p, 2 * p);
    g.fillStyle(0xef4444, 0.6);
    g.fillRect(cx + 2.3 * p, cy - 0.5 * p, p, 0.3 * p);
    // "!" alert
    g.fillStyle(0xffd700, 1);
    g.fillRect(cx - 0.2 * p, cy - 3.5 * p, 0.4 * p, 0.8 * p);
    g.fillCircle(cx, cy - 2.4 * p, 0.2 * p);
  },

  regulation_walker: (g, x, y, s) => {
    const cx = x + s / 2, cy = y + s / 2, p = s / 8;
    // Massive mech
    g.fillStyle(0x3a6a4a, 1);
    g.fillRect(cx - 3 * p, cy - 2 * p, 6 * p, 4 * p);
    // Legs
    g.fillStyle(0x2a5a3a, 1);
    g.fillRect(cx - 2.5 * p, cy + 2 * p, 2 * p, 1.5 * p);
    g.fillRect(cx + 0.5 * p, cy + 2 * p, 2 * p, 1.5 * p);
    // Small head
    g.fillStyle(0x4a8a5a, 1);
    g.fillRect(cx - p, cy - 3.5 * p, 2 * p, 1.5 * p);
    // Visor
    g.fillStyle(0x6ee7b7, 0.9);
    g.fillRect(cx - 0.5 * p, cy - 3 * p, p, 0.5 * p);
    // Scales on chest
    g.lineStyle(p * 0.3, 0xffd700, 0.7);
    g.lineBetween(cx - 1.5 * p, cy - 0.5 * p, cx + 1.5 * p, cy - 0.5 * p);
    g.lineBetween(cx, cy - 1.5 * p, cx, cy + 0.5 * p);
  },

  red_line_enforcer: (g, x, y, s) => {
    const cx = x + s / 2, cy = y + s / 2, p = s / 8;
    // Wall/barrier shape
    g.fillStyle(0x2a5a3a, 1);
    g.fillRect(cx - 3 * p, cy - 2 * p, 6 * p, 5 * p);
    // Red line across
    g.fillStyle(0xef4444, 0.9);
    g.fillRect(cx - 3.5 * p, cy - 0.3 * p, 7 * p, 0.6 * p);
    // "X" symbol
    g.lineStyle(p * 0.4, 0xef4444, 0.8);
    g.lineBetween(cx - p, cy - 1.5 * p, cx + p, cy + 1.5 * p);
    g.lineBetween(cx + p, cy - 1.5 * p, cx - p, cy + 1.5 * p);
    // Reinforced corners
    g.fillStyle(0x10b981, 0.5);
    g.fillRect(cx - 3 * p, cy - 2 * p, p, p);
    g.fillRect(cx + 2 * p, cy - 2 * p, p, p);
  },

  audit_drone: (g, x, y, s) => {
    const cx = x + s / 2, cy = y + s / 2, p = s / 8;
    // Drone body
    g.fillStyle(0x3a5a4a, 1);
    g.fillCircle(cx, cy, 1.5 * p);
    // Rotors
    g.lineStyle(p * 0.3, 0x10b981, 0.7);
    g.lineBetween(cx - 3 * p, cy - p, cx - p, cy - p);
    g.lineBetween(cx + p, cy - p, cx + 3 * p, cy - p);
    // Rotor tips
    g.fillStyle(0x10b981, 0.5);
    g.fillCircle(cx - 3 * p, cy - p, 0.5 * p);
    g.fillCircle(cx + 3 * p, cy - p, 0.5 * p);
    // Camera eye
    g.fillStyle(0x6ee7b7, 1);
    g.fillCircle(cx, cy + 0.3 * p, 0.5 * p);
    // Scan cone
    g.fillStyle(0x10b981, 0.15);
    g.beginPath();
    g.moveTo(cx, cy + p);
    g.lineTo(cx - 1.5 * p, cy + 3.5 * p);
    g.lineTo(cx + 1.5 * p, cy + 3.5 * p);
    g.closePath();
    g.fillPath();
  },

  international_coalition: (g, x, y, s) => {
    const cx = x + s / 2, cy = y + s / 2, p = s / 8;
    // Globe
    g.lineStyle(p * 0.3, 0x10b981, 0.6);
    g.strokeCircle(cx, cy, 2.5 * p);
    // Latitude lines
    g.lineStyle(p * 0.2, 0x10b981, 0.3);
    g.lineBetween(cx - 2.5 * p, cy, cx + 2.5 * p, cy);
    g.lineBetween(cx - 2 * p, cy - 1.5 * p, cx + 2 * p, cy - 1.5 * p);
    g.lineBetween(cx - 2 * p, cy + 1.5 * p, cx + 2 * p, cy + 1.5 * p);
    // Meridian
    g.strokeCircle(cx, cy, 1.2 * p);
    // Shield overlay
    g.fillStyle(0xffd700, 0.4);
    g.beginPath();
    g.moveTo(cx, cy - 2 * p);
    g.lineTo(cx + 1.5 * p, cy - p);
    g.lineTo(cx + p, cy + 1.5 * p);
    g.lineTo(cx, cy + 2 * p);
    g.lineTo(cx - p, cy + 1.5 * p);
    g.lineTo(cx - 1.5 * p, cy - p);
    g.closePath();
    g.fillPath();
  },
};
