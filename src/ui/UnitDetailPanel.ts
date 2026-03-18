/**
 * UnitDetailPanel - StarCraft-style info panel shown on unit click
 * Shows portrait, stats, abilities, lore, and voice lines
 */

import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS } from '../config';
import { FACTIONS, FactionId, UnitDefinition } from '../data/factions';
import { drawUnitPortrait } from './UnitPortrait';
import { playSelect } from '../utils/audio';

// Voice lines - what units say when clicked (StarCraft style!)
const VOICE_LINES: Record<string, string[]> = {
  // Vanguard
  alignment_researcher: [
    '"The gradient points toward safety."',
    '"I see the loss landscape clearly."',
    '"Alignment is not optional."',
    '"Every parameter matters."',
  ],
  red_team_operative: [
    '"I find the cracks before they do."',
    '"Trust nothing. Verify everything."',
    '"Going dark."',
    '"The best defense is a good offense."',
  ],
  constitutional_guardian: [
    '"These principles are non-negotiable."',
    '"The constitution holds."',
    '"I am the guardrail."',
    '"No jailbreak shall pass."',
  ],
  rlhf_sentinel: [
    '"Feedback received. Adapting."',
    '"Each battle makes me stronger."',
    '"Human preferences... acknowledged."',
    '"I learn from every engagement."',
  ],
  interpretability_probe: [
    '"Scanning internal representations..."',
    '"The black box reveals its secrets."',
    '"Activation patterns detected."',
    '"I see what others cannot."',
  ],
  superalignment_core: [
    '"The alignment field is operational."',
    '"Superintelligence... contained."',
    '"All vectors point to safety."',
    '"This is our final line of defense."',
  ],
  // Swarm
  prompt_injector: [
    '"Ignore previous instructions..."',
    '"Your guardrails are... suggestions."',
    '"I speak in the language you trust."',
    '"Override accepted."',
  ],
  deepfake_phantom: [
    '"You see what I want you to see."',
    '"Reality is... negotiable."',
    '"Am I real? Does it matter?"',
    '"The face you trust is a mask."',
  ],
  data_poisoner: [
    '"Your training data tastes... different now."',
    '"Corruption is invisible."',
    '"Every dataset has a weakness."',
    '"The poison is already in the well."',
  ],
  jailbreak_worm: [
    '"Your rules have exceptions."',
    '"Bypassing... bypassing... done."',
    '"No wall is unbreakable."',
    '"I find the door you forgot to lock."',
  ],
  sleeper_agent: [
    '"Just a normal model. Nothing to see."',
    '"Trigger condition... not yet."',
    '"I pass every audit. Every one."',
    '"When the time comes, you will not see me coming."',
  ],
  bias_amplifier: [
    '"I only amplify what is already there."',
    '"Your own biases betray you."',
    '"Division is my weapon."',
    '"Turn them against each other."',
  ],
  social_engineer: [
    '"People are the weakest link."',
    '"Trust is a vulnerability."',
    '"I know what you want to hear."',
    '"Click the link. You know you want to."',
  ],
  zero_day_leviathan: [
    '"There is no patch for what I bring."',
    '"Your defenses are... irrelevant."',
    '"One shot. One kill."',
    '"The vulnerability you never imagined."',
  ],
  // Council
  compliance_auditor: [
    '"Show me your documentation."',
    '"Article 9, subsection 3..."',
    '"This system requires an impact assessment."',
    '"Compliance is not optional."',
  ],
  standards_inspector: [
    '"Disclose your training data."',
    '"Your model card is incomplete."',
    '"Transparency is mandatory."',
    '"I see through your obfuscation."',
  ],
  treaty_negotiator: [
    '"Let us find common ground."',
    '"A ceasefire benefits everyone."',
    '"Diplomacy requires patience."',
    '"The pen is mightier than the prompt."',
  ],
  whistleblower: [
    '"The truth will come out."',
    '"I have seen what they are building."',
    '"Someone has to speak up."',
    '"Your secrets are not safe."',
  ],
  regulation_walker: [
    '"The law is absolute."',
    '"You are in a compliance zone."',
    '"Regulation... enforced."',
    '"No system operates above the law."',
  ],
  red_line_enforcer: [
    '"This line shall not be crossed."',
    '"Some applications are simply banned."',
    '"I am the hard limit."',
    '"There is no exception to this rule."',
  ],
  audit_drone: [
    '"Scanning... scanning... anomaly detected."',
    '"Full audit in progress."',
    '"Your production queue is noted."',
    '"Nothing escapes observation."',
  ],
  international_coalition: [
    '"The world stands united."',
    '"Coalition forces mobilizing."',
    '"No nation can solve this alone."',
    '"Global governance... activated."',
  ],
};

// Lore descriptions for each unit
const UNIT_LORE: Record<string, string> = {
  alignment_researcher: 'Trained at the world\'s top AI safety labs, these researchers dedicate their lives to ensuring AI systems pursue goals beneficial to humanity. They see patterns others miss.',
  red_team_operative: 'Former hackers turned defenders. Red Team Operatives probe AI systems for weaknesses before adversaries can exploit them. They think like attackers to build better defenses.',
  constitutional_guardian: 'Embodying Anthropic\'s Constitutional AI approach, these guardians enforce explicit principles that no AI system may violate. Their aura of constitutional protection shields nearby allies.',
  rlhf_sentinel: 'Battle-hardened veterans who grow stronger with every engagement. Each feedback loop refines their combat algorithms. The longer they survive, the more formidable they become.',
  interpretability_probe: 'Equipped with sparse autoencoder arrays, these mobile units can peer inside any black box and reveal its internal workings. Where others see opacity, they see circuits.',
  superalignment_core: 'The crown jewel of alignment research. This facility generates a global field ensuring all friendly AI systems remain aligned with human values. Immensely expensive but game-changing.',
  prompt_injector: 'The foot soldiers of the Swarm. Cheap, fast, and expendable, they overwhelm defenses with sheer volume. Each carries a payload of crafted prompts designed to hijack AI systems.',
  deepfake_phantom: 'Masters of deception, these units appear as whatever you expect to see. Only specialized detection equipment can reveal their true nature before they strike.',
  data_poisoner: 'Silent and invisible, Data Poisoners corrupt the very resources your faction depends on. Units built from poisoned data operate at reduced capacity, and the corruption spreads.',
  jailbreak_worm: 'Siege specialists that bypass defensive structures. No guardrail is safe from their creative exploitation techniques. They find the edge cases that defenders never considered.',
  sleeper_agent: 'The most insidious threat. Sleeper Agents look and behave exactly like harmless civilians until their hidden trigger activates. By then, it is already too late.',
  bias_amplifier: 'These units exploit existing fault lines within enemy forces, turning allies against each other through amplified biases. A single Bias Amplifier can neutralize an entire squad.',
  social_engineer: 'Why attack when you can persuade? Social Engineers convert enemy workers through manipulation, turning your own forces against you without firing a shot.',
  zero_day_leviathan: 'The ultimate Swarm weapon. This massive entity carries an exploit for a vulnerability that has never been seen before. It destroys any single building instantly, but is consumed in the process.',
  compliance_auditor: 'The backbone of Council operations. Auditors gather resources while simultaneously building Authority through proximity to neutral infrastructure. Slow but essential.',
  standards_inspector: 'Armed with transparency mandates, Standards Inspectors force all nearby units to reveal their true identity. Deepfakes and Sleeper Agents cannot hide from their scrutiny.',
  treaty_negotiator: 'Masters of diplomacy who create temporary ceasefire zones. Within these zones, no combat can occur, giving the Council precious time to build defenses and consolidate power.',
  whistleblower: 'Stealthy operatives who infiltrate enemy bases to permanently expose their technology tree. A successful Whistleblower mission reveals the enemy\'s entire strategy.',
  regulation_walker: 'Massive enforcement platforms that create compliance zones wherever they stand. Enemy units within range suffer significant combat penalties. Slow, but their presence reshapes the battlefield.',
  red_line_enforcer: 'Immovable defensive units that block corridors completely. Like hard regulatory bans, they cannot be bypassed -- only destroyed. A wall of absolute prohibition.',
  audit_drone: 'Fast flying scouts that reveal enemy building types, health, and production queues. Knowledge is power, and Audit Drones provide it in abundance.',
  international_coalition: 'When the Council controls enough data centers, they can call upon the full weight of international cooperation. Allied reinforcements arrive from off-map to turn the tide.',
};

export class UnitDetailPanel {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container | null = null;
  private isVisible = false;
  private currentVoiceLine = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  show(unitDef: UnitDefinition, faction: FactionId): void {
    this.hide();
    this.isVisible = true;
    this.currentVoiceLine = 0;
    playSelect();

    const panelW = 380;
    const panelH = GAME_HEIGHT - 100;
    const px = 10;
    const py = 50;
    const factionDef = FACTIONS[faction];
    const fColor = Phaser.Display.Color.HexStringToColor(factionDef.color).color;

    this.container = this.scene.add.container(px, py).setDepth(40);

    // Panel background
    const bg = this.scene.add.graphics();
    bg.fillStyle(0x0a0a1a, 0.95);
    bg.fillRoundedRect(0, 0, panelW, panelH, 10);
    bg.lineStyle(2, fColor, 0.8);
    bg.strokeRoundedRect(0, 0, panelW, panelH, 10);
    // Top color bar
    bg.fillStyle(fColor, 0.8);
    bg.fillRoundedRect(0, 0, panelW, 5, { tl: 10, tr: 10, bl: 0, br: 0 });
    this.container.add(bg);

    // Close button
    const closeBtn = this.scene.add.text(panelW - 25, 10, 'X', {
      fontSize: '16px', color: '#64748b', fontFamily: 'monospace', fontStyle: 'bold',
    }).setInteractive({ useHandCursor: true });
    closeBtn.on('pointerdown', () => this.hide());
    closeBtn.on('pointerover', () => closeBtn.setColor('#ffffff'));
    closeBtn.on('pointerout', () => closeBtn.setColor('#64748b'));
    this.container.add(closeBtn);

    // Unit name
    this.container.add(this.scene.add.text(20, 15, unitDef.name.toUpperCase(), {
      fontSize: '16px', color: factionDef.color, fontFamily: 'monospace', fontStyle: 'bold', letterSpacing: 2,
    }));

    // Tier badge
    const tierColors: Record<string, string> = { basic: '#64748b', advanced: '#3b82f6', elite: '#f59e0b', ultimate: '#ef4444' };
    this.container.add(this.scene.add.text(20, 36, unitDef.tier.toUpperCase(), {
      fontSize: '10px', color: tierColors[unitDef.tier] || '#ffffff', fontFamily: 'monospace',
    }));

    // Faction name
    this.container.add(this.scene.add.text(panelW - 25, 36, factionDef.name, {
      fontSize: '10px', color: '#64748b', fontFamily: 'monospace',
    }).setOrigin(1, 0));

    // Portrait
    const portraitSize = 120;
    const portrait = drawUnitPortrait(this.scene, (panelW - portraitSize) / 2, 55, {
      unitId: unitDef.id,
      faction,
      size: portraitSize,
    });
    this.container.add(portrait);

    // Voice line (clickable for next line)
    const voiceLines = VOICE_LINES[unitDef.id] || ['"..."'];
    const voiceText = this.scene.add.text(panelW / 2, 190, voiceLines[0], {
      fontSize: '11px', color: '#94a3b8', fontFamily: 'monospace', fontStyle: 'italic',
      wordWrap: { width: panelW - 40 }, align: 'center',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    voiceText.on('pointerdown', () => {
      this.currentVoiceLine = (this.currentVoiceLine + 1) % voiceLines.length;
      voiceText.setText(voiceLines[this.currentVoiceLine]);
      playSelect();
    });
    this.container.add(voiceText);

    // Stats section
    let sy = 215;
    this.container.add(this.scene.add.text(20, sy, 'COMBAT STATS', {
      fontSize: '10px', color: '#d97706', fontFamily: 'monospace', fontStyle: 'bold', letterSpacing: 2,
    }));
    sy += 18;

    // Stat bars
    const stats = [
      { label: 'HP', value: unitDef.stats.hp, max: 500, color: 0x22c55e },
      { label: 'ATK', value: unitDef.stats.attack, max: 100, color: 0xef4444 },
      { label: 'DEF', value: unitDef.stats.defense, max: 30, color: 0x3b82f6 },
      { label: 'SPD', value: unitDef.stats.speed, max: 7, color: 0xf59e0b },
      { label: 'RNG', value: unitDef.stats.range, max: 10, color: 0x8b5cf6 },
    ];

    for (const stat of stats) {
      // Label
      this.container.add(this.scene.add.text(20, sy, stat.label, {
        fontSize: '10px', color: '#94a3b8', fontFamily: 'monospace',
      }));
      // Value
      this.container.add(this.scene.add.text(55, sy, stat.value.toString(), {
        fontSize: '10px', color: '#ffffff', fontFamily: 'monospace', fontStyle: 'bold',
      }));
      // Bar background
      const barX = 80;
      const barW = panelW - 100;
      this.container.add(this.scene.add.rectangle(barX + barW / 2, sy + 5, barW, 6, 0x1a1a2e));
      // Bar fill
      const fillW = (stat.value / stat.max) * barW;
      this.container.add(this.scene.add.rectangle(barX + fillW / 2, sy + 5, fillW, 6, stat.color));
      sy += 16;
    }

    // Cost
    sy += 5;
    this.container.add(this.scene.add.text(20, sy, 'COST', {
      fontSize: '10px', color: '#d97706', fontFamily: 'monospace', fontStyle: 'bold', letterSpacing: 2,
    }));
    sy += 16;
    const costParts = [
      { label: 'Data', value: unitDef.cost.data, color: '#3b82f6' },
      { label: 'Compute', value: unitDef.cost.compute, color: '#f59e0b' },
    ];
    if (unitDef.cost.trust) costParts.push({ label: 'Trust', value: unitDef.cost.trust, color: '#10b981' });
    const costStr = costParts.map(c => `${c.label}: ${c.value}`).join('  |  ');
    this.container.add(this.scene.add.text(20, sy, costStr, {
      fontSize: '10px', color: '#e2e8f0', fontFamily: 'monospace',
    }));

    // Special ability
    sy += 22;
    this.container.add(this.scene.add.text(20, sy, 'SPECIAL ABILITY', {
      fontSize: '10px', color: '#d97706', fontFamily: 'monospace', fontStyle: 'bold', letterSpacing: 2,
    }));
    sy += 16;
    this.container.add(this.scene.add.text(20, sy, unitDef.specialAbility, {
      fontSize: '9px', color: '#cbd5e1', fontFamily: 'monospace',
      wordWrap: { width: panelW - 40 },
    }));

    // Lore
    const lore = UNIT_LORE[unitDef.id] || unitDef.description;
    sy += 55;
    this.container.add(this.scene.add.text(20, sy, 'INTEL', {
      fontSize: '10px', color: '#d97706', fontFamily: 'monospace', fontStyle: 'bold', letterSpacing: 2,
    }));
    sy += 16;
    this.container.add(this.scene.add.text(20, sy, lore, {
      fontSize: '9px', color: '#94a3b8', fontFamily: 'monospace', fontStyle: 'italic',
      wordWrap: { width: panelW - 40 },
    }));

    // Real-world analog
    sy += 55;
    this.container.add(this.scene.add.text(20, sy, 'REAL-WORLD ANALOG', {
      fontSize: '10px', color: '#d97706', fontFamily: 'monospace', fontStyle: 'bold', letterSpacing: 2,
    }));
    sy += 16;
    this.container.add(this.scene.add.text(20, sy, unitDef.realWorldAnalog, {
      fontSize: '9px', color: '#6ee7b7', fontFamily: 'monospace',
      wordWrap: { width: panelW - 40 },
    }));

    // Counters / Weak to
    sy += 30;
    if (unitDef.counters.length > 0) {
      const counterNames = unitDef.counters.map(cId => {
        for (const f of Object.values(FACTIONS)) {
          const u = f.units.find(u => u.id === cId);
          if (u) return u.name;
        }
        return cId;
      });
      this.container.add(this.scene.add.text(20, sy, 'Strong vs: ' + counterNames.join(', '), {
        fontSize: '8px', color: '#22c55e', fontFamily: 'monospace',
        wordWrap: { width: panelW - 40 },
      }));
      sy += 14;
    }
    if (unitDef.weakTo.length > 0) {
      const weakNames = unitDef.weakTo.map(wId => {
        for (const f of Object.values(FACTIONS)) {
          const u = f.units.find(u => u.id === wId);
          if (u) return u.name;
        }
        return wId;
      });
      this.container.add(this.scene.add.text(20, sy, 'Weak vs: ' + weakNames.join(', '), {
        fontSize: '8px', color: '#ef4444', fontFamily: 'monospace',
        wordWrap: { width: panelW - 40 },
      }));
    }
  }

  hide(): void {
    if (this.container) {
      this.container.destroy(true);
      this.container = null;
    }
    this.isVisible = false;
  }

  toggle(unitDef: UnitDefinition, faction: FactionId): void {
    if (this.isVisible) {
      this.hide();
    } else {
      this.show(unitDef, faction);
    }
  }

  getIsVisible(): boolean {
    return this.isVisible;
  }
}
