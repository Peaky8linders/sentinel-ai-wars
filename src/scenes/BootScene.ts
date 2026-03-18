/**
 * BootScene - Quick initialization then transition to menu
 */

import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  private hasTransitioned = false;

  constructor() {
    super({ key: 'BootScene' });
  }

  create(): void {
    this.hasTransitioned = false;
  }

  update(): void {
    if (!this.hasTransitioned) {
      this.hasTransitioned = true;
      this.scene.start('MenuScene');
    }
  }
}
