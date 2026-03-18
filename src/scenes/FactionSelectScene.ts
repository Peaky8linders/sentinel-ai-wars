/**
 * FactionSelectScene - Choose your faction before battle
 */

import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS } from '../config';
import { FACTIONS, FactionId } from '../data/factions';

export class FactionSelectScene extends Phaser.Scene {
  private selectedFaction: FactionId | null = null;
  private mode: string = 'campaign';
  private factionCards: Map<FactionId, Phaser.GameObjects.Container> = new Map();
  private detailPanel!: Phaser.GameObjects.Container;

  constructor() {
    super({ key: 'FactionSelectScene' });
  }

  init(data: { mode: string }): void {
    this.mode = data.mode || 'campaign';
    this.selectedFaction = null;
  }

  create(): void {
    // Background
    const bg = this.add.graphics();
    bg.fillStyle(COLORS.background, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Title
    this.add.text(GAME_WIDTH / 2, 40, 'CHOOSE YOUR FACTION', {
      fontSize: '32px',
      color: '#d97706',
      fontFamily: 'monospace',
      fontStyle: 'bold',
      letterSpacing: 4,
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, 75, this.mode === 'campaign' ? 'Campaign Mode' : 'Skirmish Mode', {
      fontSize: '14px',
      color: '#94a3b8',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    // Faction cards
    const factionIds: FactionId[] = ['vanguard', 'swarm', 'council'];
    const cardWidth = 340;
    const totalWidth = cardWidth * 3 + 40 * 2;
    const startX = (GAME_WIDTH - totalWidth) / 2 + cardWidth / 2;

    factionIds.forEach((fId, i) => {
      const x = startX + i * (cardWidth + 40);
      this.createFactionCard(x, 270, cardWidth, fId);
    });

    // Detail panel (shown when faction is selected)
    this.detailPanel = this.add.container(GAME_WIDTH / 2, 510);
    this.detailPanel.setVisible(false);

    // Back button
    this.createBackButton();
  }

  private createFactionCard(x: number, y: number, width: number, factionId: FactionId): void {
    const faction = FACTIONS[factionId];
    const height = 280;
    const container = this.add.container(x, y);

    // Card background
    const cardBg = this.add.graphics();
    cardBg.fillStyle(COLORS.darkPanel, 1);
    cardBg.fillRoundedRect(-width / 2, -height / 2, width, height, 10);
    cardBg.lineStyle(2, Phaser.Display.Color.HexStringToColor(faction.color).color, 0.5);
    cardBg.strokeRoundedRect(-width / 2, -height / 2, width, height, 10);

    // Faction color bar at top
    const topBar = this.add.graphics();
    topBar.fillStyle(Phaser.Display.Color.HexStringToColor(faction.color).color, 0.8);
    topBar.fillRoundedRect(-width / 2, -height / 2, width, 6, { tl: 10, tr: 10, bl: 0, br: 0 });

    // Faction icon (colored circle)
    const icon = this.add.graphics();
    icon.fillStyle(Phaser.Display.Color.HexStringToColor(faction.color).color, 1);
    icon.fillCircle(0, -height / 2 + 50, 25);
    icon.lineStyle(3, 0xffffff, 0.4);
    icon.strokeCircle(0, -height / 2 + 50, 28);

    // Faction name
    const name = this.add.text(0, -height / 2 + 90, faction.name.toUpperCase(), {
      fontSize: '20px',
      color: faction.color,
      fontFamily: 'monospace',
      fontStyle: 'bold',
      letterSpacing: 2,
    }).setOrigin(0.5);

    // Philosophy
    const philosophy = this.add.text(0, -height / 2 + 120, `"${faction.philosophy}"`, {
      fontSize: '11px',
      color: '#94a3b8',
      fontFamily: 'monospace',
      fontStyle: 'italic',
      wordWrap: { width: width - 40 },
      align: 'center',
    }).setOrigin(0.5);

    // Playstyle
    const playstyle = this.add.text(0, -height / 2 + 160, faction.playstyle, {
      fontSize: '12px',
      color: '#cbd5e1',
      fontFamily: 'monospace',
      wordWrap: { width: width - 40 },
      align: 'center',
    }).setOrigin(0.5);

    // Unique mechanic
    const mechLabel = this.add.text(-width / 2 + 20, -height / 2 + 200, 'UNIQUE MECHANIC:', {
      fontSize: '10px',
      color: '#64748b',
      fontFamily: 'monospace',
    });

    const mechDesc = this.add.text(-width / 2 + 20, -height / 2 + 218, faction.uniqueMechanic, {
      fontSize: '11px',
      color: '#e2e8f0',
      fontFamily: 'monospace',
      wordWrap: { width: width - 40 },
    });

    // Unit count
    const unitCount = this.add.text(0, height / 2 - 40, `${faction.units.length} Units | ${faction.techTree.length} Techs`, {
      fontSize: '12px',
      color: '#64748b',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    container.add([cardBg, topBar, icon, name, philosophy, playstyle, mechLabel, mechDesc, unitCount]);

    // Make interactive
    const hitArea = this.add.zone(0, 0, width, height);
    container.add(hitArea);
    hitArea.setInteractive({ useHandCursor: true });

    hitArea.on('pointerover', () => {
      cardBg.clear();
      cardBg.fillStyle(COLORS.midPanel, 1);
      cardBg.fillRoundedRect(-width / 2, -height / 2, width, height, 10);
      cardBg.lineStyle(3, Phaser.Display.Color.HexStringToColor(faction.color).color, 1);
      cardBg.strokeRoundedRect(-width / 2, -height / 2, width, height, 10);
    });

    hitArea.on('pointerout', () => {
      if (this.selectedFaction !== factionId) {
        cardBg.clear();
        cardBg.fillStyle(COLORS.darkPanel, 1);
        cardBg.fillRoundedRect(-width / 2, -height / 2, width, height, 10);
        cardBg.lineStyle(2, Phaser.Display.Color.HexStringToColor(faction.color).color, 0.5);
        cardBg.strokeRoundedRect(-width / 2, -height / 2, width, height, 10);
      }
    });

    hitArea.on('pointerdown', () => {
      this.selectedFaction = factionId;
      this.showDetailPanel(factionId);
    });

    this.factionCards.set(factionId, container);
  }

  private showDetailPanel(factionId: FactionId): void {
    const faction = FACTIONS[factionId];
    this.detailPanel.removeAll(true);

    // Panel background
    const panelBg = this.add.graphics();
    panelBg.fillStyle(COLORS.darkPanel, 0.95);
    panelBg.fillRoundedRect(-400, -50, 800, 100, 8);
    panelBg.lineStyle(2, Phaser.Display.Color.HexStringToColor(faction.color).color, 0.8);
    panelBg.strokeRoundedRect(-400, -50, 800, 100, 8);

    // Unique resource display
    const resourceText = this.add.text(-350, -30, `Special Resource: ${faction.uniqueResource}`, {
      fontSize: '14px',
      color: faction.color,
      fontFamily: 'monospace',
      fontStyle: 'bold',
    });

    // Unit names list
    const unitNames = faction.units.map((u) => u.name).join('  |  ');
    const unitsText = this.add.text(-350, -5, unitNames, {
      fontSize: '11px',
      color: '#94a3b8',
      fontFamily: 'monospace',
      wordWrap: { width: 500 },
    });

    // Launch button
    const launchBtn = this.add.graphics();
    launchBtn.fillStyle(Phaser.Display.Color.HexStringToColor(faction.color).color, 1);
    launchBtn.fillRoundedRect(200, -30, 160, 55, 6);

    const launchText = this.add.text(280, -2, 'DEPLOY', {
      fontSize: '18px',
      color: '#ffffff',
      fontFamily: 'monospace',
      fontStyle: 'bold',
      letterSpacing: 3,
    }).setOrigin(0.5);

    const launchHit = this.add.zone(280, -2, 160, 55);
    launchHit.setInteractive({ useHandCursor: true });
    launchHit.on('pointerdown', () => {
      this.scene.start('WorldScene', { faction: factionId, mode: this.mode });
    });

    this.detailPanel.add([panelBg, resourceText, unitsText, launchBtn, launchText, launchHit]);
    this.detailPanel.setVisible(true);
  }

  private createBackButton(): void {
    const backText = this.add.text(40, 30, '< BACK', {
      fontSize: '16px',
      color: '#64748b',
      fontFamily: 'monospace',
    });
    backText.setInteractive({ useHandCursor: true });
    backText.on('pointerover', () => backText.setColor('#ffffff'));
    backText.on('pointerout', () => backText.setColor('#64748b'));
    backText.on('pointerdown', () => this.scene.start('MenuScene'));
  }
}
