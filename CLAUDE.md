# Project Overview

This repository contains two projects:

## 1. IdeaPilot (Python backend - root directory)
See `ideapilot/` for the unified product merging IdeaEngine, IdeaBuster, and Ingestion Engine.

## 2. SENTINEL: The AI Wars (TypeScript game - `sentinel/` directory)

### What It Is
A StarCraft-inspired real-time strategy game where:
- **Adversarial AI attacks** are the enemy units (prompt injection, deepfakes, data poisoning, sleeper agents)
- **AI safety & alignment** is your defense (RLHF, constitutional AI, interpretability, guardrails)
- **AI governance** shapes the battlefield (regulations, standards, international cooperation)
- Players learn AI security, human rights, and governance through gameplay mechanics

### Architecture
```
sentinel/
├── src/
│   ├── main.ts              Entry point, Phaser game initialization
│   ├── config.ts             Game config, colors, balance constants
│   ├── scenes/
│   │   ├── BootScene.ts      Asset loading, placeholder texture generation
│   │   ├── MenuScene.ts      Title screen with animated particles
│   │   ├── FactionSelectScene.ts  Choose faction with detail panels
│   │   ├── WorldScene.ts     Main gameplay: tilemap, resource HUD, unit control
│   │   └── BattleScene.ts    Quiz-based combat with AI safety questions
│   ├── systems/
│   │   ├── ResourceManager.ts  Data/Compute/Trust + faction-specific resources
│   │   └── UnitManager.ts     Unit creation, combat, mutation, status effects
│   ├── data/
│   │   ├── factions.ts        3 factions + 24 units + 15 tech nodes + 6 regulations
│   │   └── maps.ts            8 zone types + 29 campaign missions + ethical dilemmas
│   ├── ui/                    (planned) UI components
│   └── utils/                 (planned) Shared utilities
├── public/                    Static assets
├── index.html                 Entry HTML
├── vite.config.ts             Vite bundler config
├── tsconfig.json              TypeScript config
└── package.json               Dependencies
```

### Three Factions (Asymmetric Design)
| Faction | Analog | Philosophy | Unique Mechanic |
|---------|--------|------------|-----------------|
| **The Vanguard** | Protoss | "Align first. Deploy second." | Interpretability Vision (reveal unit internals) |
| **The Swarm** | Zerg | "Every system has a crack." | Mutation (resistance evolves from deaths) |
| **The Council** | Terran | "Build the rules." | Regulation System (map-wide rule changes) |
| **The Emergent** | Campaign boss | "I am what you made me." | Procedural behavior from player decisions |

### Three Resources
- **Data** (Minerals) - From data centers, can be poisoned
- **Compute** (Vespene) - From compute clusters, scarce
- **Trust** (Supply) - EARNED by protecting civilians, lost by unethical actions

### Tech Stack
- Phaser 3 + TypeScript + Vite
- Supabase (planned) for leaderboard and saves
- Vercel (planned) for deployment

### Running
```bash
cd sentinel
npm install
npm run dev        # Dev server on port 3000
npm run build      # Production build
npm run typecheck  # Type checking
```

### Conventions
- All game data in `src/data/` as typed TypeScript objects
- Game systems in `src/systems/` are stateful managers
- Scenes in `src/scenes/` follow Phaser lifecycle (init/preload/create/update)
- Colors defined centrally in `config.ts`
- Balance constants in `BALANCE` object in `config.ts`
- Unit definitions include `realWorldAnalog` field mapping game concepts to real AI concepts
- No external asset files yet - all textures generated programmatically in BootScene
