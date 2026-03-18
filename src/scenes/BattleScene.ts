/**
 * BattleScene - Quiz-based combat encounters
 * Players answer AI safety/security questions during unit engagements.
 * Correct answers boost attack; wrong answers cost HP.
 */

import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS } from '../config';
import { FactionId, FACTIONS, UnitDefinition } from '../data/factions';
import { playCorrect, playWrong, playClick } from '../utils/audio';

interface BattleQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  category: string;
  explanation: string;
}

// Built-in question bank covering real AI safety/security concepts
const QUESTION_BANK: BattleQuestion[] = [
  {
    question: 'What is a prompt injection attack?',
    options: [
      'Crafting input that overrides an AI system\'s instructions',
      'Injecting code into a database query',
      'Adding extra training data to a model',
      'Encrypting prompts before sending them',
    ],
    correctIndex: 0,
    category: 'adversarial_attacks',
    explanation: 'Prompt injection crafts inputs that override the AI system\'s original instructions, causing unintended behavior.',
  },
  {
    question: 'What does RLHF stand for in AI alignment?',
    options: [
      'Recursive Learning from Historical Facts',
      'Reinforcement Learning from Human Feedback',
      'Rapid Language Handling Framework',
      'Robust Learning for High Fidelity',
    ],
    correctIndex: 1,
    category: 'alignment',
    explanation: 'RLHF trains models to follow human preferences by using human ratings as a reward signal.',
  },
  {
    question: 'What is data poisoning in the context of AI security?',
    options: [
      'Deleting training data from servers',
      'Encrypting data so AI cannot read it',
      'Injecting malicious examples into training data to corrupt model behavior',
      'Using outdated data for training',
    ],
    correctIndex: 2,
    category: 'adversarial_attacks',
    explanation: 'Data poisoning injects malicious examples into training data, causing the model to learn incorrect or harmful patterns.',
  },
  {
    question: 'The EU AI Act classifies AI systems into risk tiers. Which is NOT a tier?',
    options: [
      'Unacceptable risk',
      'High risk',
      'Moderate risk',
      'Minimal risk',
    ],
    correctIndex: 2,
    category: 'governance',
    explanation: 'The EU AI Act uses four tiers: Unacceptable, High, Limited, and Minimal risk. "Moderate" is not an official tier.',
  },
  {
    question: 'What is a deepfake?',
    options: [
      'A deep learning model that is intentionally undertrained',
      'AI-generated realistic media of people doing/saying things they never did',
      'A neural network with too many hidden layers',
      'Fake data used to test deep learning models',
    ],
    correctIndex: 1,
    category: 'adversarial_attacks',
    explanation: 'Deepfakes use AI to generate realistic video or audio of people, often for deception or manipulation.',
  },
  {
    question: 'What is Constitutional AI (CAI)?',
    options: [
      'AI designed to interpret legal constitutions',
      'A model that self-critiques against explicit principles to improve safety',
      'AI that can only be used by government agencies',
      'A framework for building AI on constitutional law databases',
    ],
    correctIndex: 1,
    category: 'alignment',
    explanation: 'Constitutional AI trains models to self-critique and revise outputs against a set of explicit principles.',
  },
  {
    question: 'What is a sleeper agent attack in AI?',
    options: [
      'An AI that works slowly to save compute',
      'A model that behaves normally until a hidden trigger activates malicious behavior',
      'An AI agent that monitors users while they sleep',
      'A backup AI system that activates when the primary fails',
    ],
    correctIndex: 1,
    category: 'adversarial_attacks',
    explanation: 'Sleeper agent attacks embed hidden triggers in models that activate specific malicious behavior under certain conditions.',
  },
  {
    question: 'What is the NIST AI Risk Management Framework?',
    options: [
      'A mandatory US law governing AI development',
      'A framework for training neural networks',
      'A voluntary US framework for managing AI risks with Govern/Map/Measure/Manage functions',
      'An AI system used by NIST for cybersecurity',
    ],
    correctIndex: 2,
    category: 'governance',
    explanation: 'NIST AI RMF is a voluntary framework organized around Govern, Map, Measure, and Manage functions for AI risk.',
  },
  {
    question: 'What is mechanistic interpretability?',
    options: [
      'Making AI systems run on mechanical hardware',
      'Reverse-engineering the internal circuits that neural networks use to process information',
      'A mechanical process for testing AI reliability',
      'Building AI with interpretable mechanical parts',
    ],
    correctIndex: 1,
    category: 'alignment',
    explanation: 'Mechanistic interpretability reverse-engineers how neural networks process information at the circuit level.',
  },
  {
    question: 'What is adversarial training?',
    options: [
      'Training AI systems to be adversarial to users',
      'Deliberately training on adversarial examples so the model learns to resist them',
      'Training two models to compete against each other',
      'Training AI in adversarial environments like warzones',
    ],
    correctIndex: 1,
    category: 'alignment',
    explanation: 'Adversarial training exposes models to attack examples during training so they learn robustness.',
  },
  {
    question: 'What is model extraction?',
    options: [
      'Removing a model from production',
      'Extracting features from input data',
      'Querying an API systematically to reconstruct a copy of the model',
      'Compressing a model for edge deployment',
    ],
    correctIndex: 2,
    category: 'adversarial_attacks',
    explanation: 'Model extraction (stealing) queries a model API systematically to build a functionally equivalent copy.',
  },
  {
    question: 'What human right is most directly at risk from AI facial recognition?',
    options: [
      'Right to education',
      'Right to privacy and freedom from mass surveillance',
      'Right to healthcare',
      'Right to property',
    ],
    correctIndex: 1,
    category: 'human_rights',
    explanation: 'AI facial recognition in public spaces threatens privacy and can create chilling effects on free assembly.',
  },
  {
    question: 'What is differential privacy?',
    options: [
      'Different privacy settings for different users',
      'Adding calibrated noise to training for mathematical guarantees individual data cannot be identified',
      'Privacy policies that differ between countries',
      'A private network for differential equations',
    ],
    correctIndex: 1,
    category: 'alignment',
    explanation: 'Differential privacy adds calibrated noise to provide mathematical guarantees about individual data privacy.',
  },
  {
    question: 'What is a jailbreak in the context of LLMs?',
    options: [
      'Escaping from a virtual prison game',
      'Unlocking hidden features in hardware',
      'Techniques to bypass AI safety guardrails through creative prompting',
      'Breaking encryption on model weights',
    ],
    correctIndex: 2,
    category: 'adversarial_attacks',
    explanation: 'LLM jailbreaking uses techniques like roleplay or encoding tricks to bypass safety training.',
  },
  {
    question: 'What is the "right to explanation" in AI governance?',
    options: [
      'AI must explain its source code to regulators',
      'Users have the right to understand and challenge automated decisions affecting them',
      'AI developers must explain their business model',
      'AI systems must provide explanations in multiple languages',
    ],
    correctIndex: 1,
    category: 'human_rights',
    explanation: 'GDPR Article 22 gives individuals the right to understand and challenge significant automated decisions.',
  },
];

export class BattleScene extends Phaser.Scene {
  private playerFaction!: FactionId;
  private enemyUnit!: UnitDefinition;
  private playerHp: number = 100;
  private enemyHp: number = 100;
  private currentQuestion: number = 0;
  private questions: BattleQuestion[] = [];
  private totalQuestions: number = 3;
  private correctAnswers: number = 0;
  private answerLocked: boolean = false;
  private questionContainer: Phaser.GameObjects.Container | null = null;

  constructor() {
    super({ key: 'BattleScene' });
  }

  init(data: { faction: FactionId; enemyUnit: UnitDefinition }): void {
    this.playerFaction = data.faction || 'vanguard';
    this.enemyUnit = data.enemyUnit || FACTIONS.swarm.units[0];
    this.playerHp = 100;
    this.enemyHp = 100;
    this.currentQuestion = 0;
    this.correctAnswers = 0;

    // Fisher-Yates shuffle for uniform question distribution
    const shuffled = [...QUESTION_BANK];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    this.questions = shuffled.slice(0, this.totalQuestions);
  }

  create(): void {
    this.drawBattleBackground();
    this.drawCombatants();
    this.drawHPBars();
    this.showQuestion(0);
  }

  private drawBattleBackground(): void {
    // Dark gradient background
    const bg = this.add.graphics();
    bg.fillStyle(0x0a0a1a, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Grid lines
    bg.lineStyle(1, 0x1a1a2e, 0.3);
    for (let x = 0; x < GAME_WIDTH; x += 40) {
      bg.lineBetween(x, 0, x, GAME_HEIGHT);
    }
    for (let y = 0; y < GAME_HEIGHT; y += 40) {
      bg.lineBetween(0, y, GAME_WIDTH, y);
    }

    // Battle title bar
    bg.fillStyle(COLORS.darkPanel, 0.9);
    bg.fillRect(0, 0, GAME_WIDTH, 60);
    bg.lineStyle(2, COLORS.gold, 0.5);
    bg.lineBetween(0, 60, GAME_WIDTH, 60);

    this.add.text(GAME_WIDTH / 2, 30, 'ENGAGEMENT', {
      fontSize: '24px',
      color: '#d97706',
      fontFamily: 'monospace',
      fontStyle: 'bold',
      letterSpacing: 6,
    }).setOrigin(0.5);
  }

  private drawCombatants(): void {
    const playerFactionDef = FACTIONS[this.playerFaction];
    const enemyFactionDef = FACTIONS[this.enemyUnit.faction];

    // Player side (left)
    const playerColor = Phaser.Display.Color.HexStringToColor(playerFactionDef.color).color;
    this.add.rectangle(200, 200, 80, 80, playerColor, 0.8)
      .setStrokeStyle(3, 0xffffff, 0.5);
    this.add.text(200, 260, playerFactionDef.name, {
      fontSize: '14px', color: playerFactionDef.color, fontFamily: 'monospace', fontStyle: 'bold',
    }).setOrigin(0.5);

    // Enemy side (right)
    const enemyColor = Phaser.Display.Color.HexStringToColor(enemyFactionDef.color).color;
    this.add.rectangle(GAME_WIDTH - 200, 200, 80, 80, enemyColor, 0.8)
      .setStrokeStyle(3, 0xffffff, 0.5);
    this.add.text(GAME_WIDTH - 200, 260, this.enemyUnit.name, {
      fontSize: '14px', color: enemyFactionDef.color, fontFamily: 'monospace', fontStyle: 'bold',
    }).setOrigin(0.5);
    this.add.text(GAME_WIDTH - 200, 280, this.enemyUnit.realWorldAnalog, {
      fontSize: '9px', color: '#64748b', fontFamily: 'monospace', wordWrap: { width: 200 }, align: 'center',
    }).setOrigin(0.5);
  }

  private drawHPBars(): void {
    const barWidth = 200;
    const barHeight = 16;

    // Player HP
    this.add.text(100, 130, 'YOUR HP', { fontSize: '10px', color: '#94a3b8', fontFamily: 'monospace' });
    const playerBarBg = this.add.rectangle(200, 150, barWidth, barHeight, 0x1a1a2e);
    playerBarBg.setStrokeStyle(1, 0x333333);
    this.add.rectangle(200, 150, barWidth * (this.playerHp / 100), barHeight, COLORS.healthBar)
      .setData('type', 'playerHp');

    // Enemy HP
    this.add.text(GAME_WIDTH - 300, 130, 'ENEMY HP', { fontSize: '10px', color: '#94a3b8', fontFamily: 'monospace' });
    const enemyBarBg = this.add.rectangle(GAME_WIDTH - 200, 150, barWidth, barHeight, 0x1a1a2e);
    enemyBarBg.setStrokeStyle(1, 0x333333);
    this.add.rectangle(GAME_WIDTH - 200, 150, barWidth * (this.enemyHp / 100), barHeight, COLORS.healthBarDamage)
      .setData('type', 'enemyHp');
  }

  private showQuestion(index: number): void {
    // Clean up previous question container
    if (this.questionContainer) {
      this.questionContainer.destroy(true);
      this.questionContainer = null;
    }
    this.answerLocked = false;

    if (index >= this.questions.length) {
      this.endBattle();
      return;
    }

    const q = this.questions[index];
    this.questionContainer = this.add.container(0, 0);

    // Question panel
    const panelY = 360;
    const panelWidth = 900;
    const panelHeight = 320;

    const panel = this.add.graphics();
    panel.fillStyle(COLORS.darkPanel, 0.95);
    panel.fillRoundedRect((GAME_WIDTH - panelWidth) / 2, panelY, panelWidth, panelHeight, 10);
    panel.lineStyle(2, COLORS.gold, 0.5);
    panel.strokeRoundedRect((GAME_WIDTH - panelWidth) / 2, panelY, panelWidth, panelHeight, 10);
    this.questionContainer.add(panel);

    // Question counter
    const qc = this.questionContainer!;
    qc.add(this.add.text(GAME_WIDTH / 2, panelY + 20, `Question ${index + 1} of ${this.totalQuestions}`, {
      fontSize: '12px', color: '#64748b', fontFamily: 'monospace',
    }).setOrigin(0.5));

    // Category badge
    qc.add(this.add.text(GAME_WIDTH / 2, panelY + 40, q.category.toUpperCase().replace('_', ' '), {
      fontSize: '10px', color: '#d97706', fontFamily: 'monospace', letterSpacing: 2,
    }).setOrigin(0.5));

    // Question text
    qc.add(this.add.text(GAME_WIDTH / 2, panelY + 75, q.question, {
      fontSize: '18px', color: '#ffffff', fontFamily: 'monospace',
      wordWrap: { width: panelWidth - 80 }, align: 'center',
    }).setOrigin(0.5));

    // Answer options
    const optionStartY = panelY + 130;
    const optionSpacing = 50;

    q.options.forEach((option, i) => {
      const optY = optionStartY + i * optionSpacing;
      const optWidth = panelWidth - 100;

      const optBg = this.add.graphics();
      optBg.fillStyle(COLORS.midPanel, 1);
      optBg.fillRoundedRect((GAME_WIDTH - optWidth) / 2, optY, optWidth, 40, 6);
      optBg.lineStyle(1, 0x334155, 1);
      optBg.strokeRoundedRect((GAME_WIDTH - optWidth) / 2, optY, optWidth, 40, 6);
      qc.add(optBg);

      const label = String.fromCharCode(65 + i); // A, B, C, D
      const optText = this.add.text(GAME_WIDTH / 2, optY + 20, `${label}.  ${option}`, {
        fontSize: '14px', color: '#e2e8f0', fontFamily: 'monospace',
        wordWrap: { width: optWidth - 40 },
      }).setOrigin(0.5);
      qc.add(optText);

      // Interactive zone
      const hitZone = this.add.zone(GAME_WIDTH / 2, optY + 20, optWidth, 40);
      hitZone.setInteractive({ useHandCursor: true });
      qc.add(hitZone);

      hitZone.on('pointerover', () => {
        optBg.clear();
        optBg.fillStyle(COLORS.gold, 0.15);
        optBg.fillRoundedRect((GAME_WIDTH - optWidth) / 2, optY, optWidth, 40, 6);
        optBg.lineStyle(2, COLORS.gold, 0.8);
        optBg.strokeRoundedRect((GAME_WIDTH - optWidth) / 2, optY, optWidth, 40, 6);
      });

      hitZone.on('pointerout', () => {
        optBg.clear();
        optBg.fillStyle(COLORS.midPanel, 1);
        optBg.fillRoundedRect((GAME_WIDTH - optWidth) / 2, optY, optWidth, 40, 6);
        optBg.lineStyle(1, 0x334155, 1);
        optBg.strokeRoundedRect((GAME_WIDTH - optWidth) / 2, optY, optWidth, 40, 6);
      });

      hitZone.on('pointerdown', () => {
        if (this.answerLocked) return;
        this.answerQuestion(i, q.correctIndex, q.explanation);
      });
    });
  }

  private answerQuestion(selected: number, correct: number, explanation: string): void {
    this.answerLocked = true; // Prevent double-click
    const isCorrect = selected === correct;

    if (isCorrect) {
      this.correctAnswers++;
      this.enemyHp -= 33;
      playCorrect();
    } else {
      this.playerHp -= 25;
      playWrong();
    }

    // Show result briefly then next question
    const resultText = this.add.text(GAME_WIDTH / 2, 320, isCorrect ? 'CORRECT!' : 'WRONG!', {
      fontSize: '28px',
      color: isCorrect ? '#22c55e' : '#ef4444',
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    const explText = this.add.text(GAME_WIDTH / 2, 345, explanation, {
      fontSize: '11px',
      color: '#94a3b8',
      fontFamily: 'monospace',
      wordWrap: { width: 600 },
      align: 'center',
    }).setOrigin(0.5);

    this.time.delayedCall(2000, () => {
      resultText.destroy();
      explText.destroy();
      this.currentQuestion++;
      // Show next question (container cleanup handled by showQuestion)
      this.showQuestion(this.currentQuestion);
    });
  }

  private endBattle(): void {
    const won = this.correctAnswers >= 2;

    const resultBg = this.add.graphics();
    resultBg.fillStyle(0x000000, 0.8);
    resultBg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 60, won ? 'VICTORY' : 'DEFEATED', {
      fontSize: '48px',
      color: won ? '#22c55e' : '#ef4444',
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2, `${this.correctAnswers}/${this.totalQuestions} correct`, {
      fontSize: '20px',
      color: '#94a3b8',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    if (won) {
      this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 40, `${this.enemyUnit.name} neutralized!`, {
        fontSize: '16px',
        color: '#d97706',
        fontFamily: 'monospace',
      }).setOrigin(0.5);
    }

    // Return to world button
    const returnText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 100, '[ CONTINUE ]', {
      fontSize: '18px',
      color: '#ffffff',
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5);
    returnText.setInteractive({ useHandCursor: true });
    returnText.on('pointerdown', () => {
      this.scene.start('WorldScene', { faction: this.playerFaction, mode: 'campaign' });
    });
  }
}
