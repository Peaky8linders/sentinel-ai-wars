/**
 * SENTINEL: The AI Wars
 * Main entry point
 *
 * A StarCraft-inspired RTS where adversarial AI attacks are the enemy,
 * AI safety is your defense, and governance shapes the battlefield.
 */

import Phaser from 'phaser';
import { gameConfig } from './config';

const game = new Phaser.Game(gameConfig);

// Expose for debugging (dev only)
if (import.meta.env.DEV) {
  (window as unknown as Record<string, unknown>).__SENTINEL_GAME__ = game;
}

export default game;
