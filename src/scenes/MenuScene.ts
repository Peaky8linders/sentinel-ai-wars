/**
 * MenuScene - Title screen with animated background and menu options
 */

import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS, FONT } from '../config';

export class MenuScene extends Phaser.Scene {
  private particles: { x: number; y: number; speed: number; size: number; alpha: number }[] = [];
  private particleGraphics!: Phaser.GameObjects.Graphics;

  constructor() {
    super({ key: 'MenuScene' });
  }

  create(): void {
    // Dark background with subtle grid
    this.drawBackground();

    // Floating particle system (data nodes)
    this.initParticles();

    // Title
    const titleY = GAME_HEIGHT * 0.25;

    this.add.text(GAME_WIDTH / 2, titleY, 'SENTINEL', {
      fontSize: '72px',
      color: '#d97706',
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, titleY + 60, 'THE AI WARS', {
      fontSize: '28px',
      color: '#ffffff',
      fontFamily: 'monospace',
      letterSpacing: 12,
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, titleY + 100, 'In the age of artificial intelligence,', {
      fontSize: '14px',
      color: '#94a3b8',
      fontFamily: 'monospace',
      fontStyle: 'italic',
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, titleY + 120, 'the greatest weapon is understanding.', {
      fontSize: '14px',
      color: '#94a3b8',
      fontFamily: 'monospace',
      fontStyle: 'italic',
    }).setOrigin(0.5);

    // Menu buttons
    const buttonY = GAME_HEIGHT * 0.55;
    const buttonSpacing = 65;

    this.createMenuButton(GAME_WIDTH / 2, buttonY, 'CAMPAIGN', () => {
      this.scene.start('FactionSelectScene', { mode: 'campaign' });
    });

    this.createMenuButton(GAME_WIDTH / 2, buttonY + buttonSpacing, 'SKIRMISH', () => {
      this.scene.start('FactionSelectScene', { mode: 'skirmish' });
    });

    this.createMenuButton(GAME_WIDTH / 2, buttonY + buttonSpacing * 2, 'TRILATERAL', () => {
      // Multiplayer co-op - coming soon
    }, true);

    // Version & credits
    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 40, 'v0.1.0  |  Built with Phaser 3  |  2026', {
      fontSize: '11px',
      color: '#475569',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    // Faction logos along bottom
    this.drawFactionIndicators();
  }

  update(): void {
    this.updateParticles();
  }

  private drawBackground(): void {
    const bg = this.add.graphics();
    bg.fillStyle(COLORS.background, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Subtle grid
    bg.lineStyle(1, 0x1a1a2e, 0.3);
    for (let x = 0; x < GAME_WIDTH; x += 40) {
      bg.lineBetween(x, 0, x, GAME_HEIGHT);
    }
    for (let y = 0; y < GAME_HEIGHT; y += 40) {
      bg.lineBetween(0, y, GAME_WIDTH, y);
    }

    // Vignette corners
    bg.fillStyle(0x000000, 0.4);
    bg.fillRect(0, 0, 100, GAME_HEIGHT);
    bg.fillRect(GAME_WIDTH - 100, 0, 100, GAME_HEIGHT);
  }

  private initParticles(): void {
    this.particleGraphics = this.add.graphics();
    this.particles = [];
    for (let i = 0; i < 60; i++) {
      this.particles.push({
        x: Math.random() * GAME_WIDTH,
        y: Math.random() * GAME_HEIGHT,
        speed: 0.2 + Math.random() * 0.5,
        size: 1 + Math.random() * 3,
        alpha: 0.1 + Math.random() * 0.4,
      });
    }
  }

  private updateParticles(): void {
    this.particleGraphics.clear();

    for (const p of this.particles) {
      p.y -= p.speed;
      if (p.y < -10) {
        p.y = GAME_HEIGHT + 10;
        p.x = Math.random() * GAME_WIDTH;
      }

      // Determine color based on position (faction zones)
      let color = COLORS.gold;
      if (p.x < GAME_WIDTH / 3) color = COLORS.vanguard;
      else if (p.x > (GAME_WIDTH * 2) / 3) color = COLORS.council;
      else color = COLORS.swarm;

      this.particleGraphics.fillStyle(color, p.alpha);
      this.particleGraphics.fillCircle(p.x, p.y, p.size);
    }
  }

  private createMenuButton(
    x: number,
    y: number,
    label: string,
    onClick: () => void,
    disabled = false,
  ): void {
    const width = 280;
    const height = 50;

    // Button background drawn at absolute position
    const bg = this.add.graphics();
    const drawBg = (fillColor: number, fillAlpha: number, strokeColor: number, strokeAlpha: number) => {
      bg.clear();
      bg.fillStyle(fillColor, fillAlpha);
      bg.fillRoundedRect(x - width / 2, y - height / 2, width, height, 6);
      bg.lineStyle(2, strokeColor, strokeAlpha);
      bg.strokeRoundedRect(x - width / 2, y - height / 2, width, height, 6);
    };

    drawBg(disabled ? 0x1a1a2e : COLORS.darkPanel, 1, disabled ? 0x333333 : COLORS.gold, disabled ? 0.3 : 0.8);

    // Button text at absolute position
    const text = this.add.text(x, y, label, {
      fontSize: '18px',
      color: disabled ? '#4a5568' : '#ffffff',
      fontFamily: 'monospace',
      fontStyle: 'bold',
      letterSpacing: 4,
    }).setOrigin(0.5);

    if (!disabled) {
      // Use a rectangle as hit area at absolute position (no container)
      const hitArea = this.add.rectangle(x, y, width, height, 0x000000, 0)
        .setInteractive({ useHandCursor: true });

      hitArea.on('pointerover', () => {
        drawBg(COLORS.gold, 0.2, COLORS.gold, 1);
        text.setColor('#d97706');
      });

      hitArea.on('pointerout', () => {
        drawBg(COLORS.darkPanel, 1, COLORS.gold, 0.8);
        text.setColor('#ffffff');
      });

      hitArea.on('pointerdown', onClick);
    }

    if (disabled) {
      this.add.text(x + width / 2 + 10, y, '(COMING SOON)', {
        fontSize: '9px',
        color: '#4a5568',
        fontFamily: 'monospace',
      }).setOrigin(0, 0.5);
    }
  }

  private drawFactionIndicators(): void {
    const y = GAME_HEIGHT - 80;
    const factions = [
      { name: 'VANGUARD', color: COLORS.vanguard, x: GAME_WIDTH * 0.25 },
      { name: 'SWARM', color: COLORS.swarm, x: GAME_WIDTH * 0.5 },
      { name: 'COUNCIL', color: COLORS.council, x: GAME_WIDTH * 0.75 },
    ];

    for (const f of factions) {
      const indicator = this.add.graphics();
      indicator.fillStyle(f.color, 0.6);
      indicator.fillCircle(f.x, y, 6);
      indicator.lineStyle(1, f.color, 1);
      indicator.strokeCircle(f.x, y, 10);

      this.add.text(f.x, y + 20, f.name, {
        fontSize: '10px',
        color: '#64748b',
        fontFamily: 'monospace',
        letterSpacing: 2,
      }).setOrigin(0.5);
    }
  }
}
