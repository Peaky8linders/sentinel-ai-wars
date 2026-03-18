# Code Review: feature/sentinel-ai-wars

**Date:** 2026-03-18
**Branch:** feature/sentinel-ai-wars -> main
**Commit:** 0ba9d11
**Diff:** 22 files | +5772 / -47 lines | Large

## Summary

The SENTINEL game codebase is well-structured with clear separation of concerns. However, the review found 6 verified bugs including a unit cap overflow, incorrect RLHF Sentinel mechanic trigger, inconsistent poison damage calculations, and shared mutable module-level state. All critical and important issues have been fixed in the follow-up commit.

## Critical Issues

### [C1] Unit cap exceeds BALANCE.unitCap by 5 (no upper clamp)
- **Location:** `sentinel/src/systems/ResourceManager.ts:176`
- **Bug:** `getUnitCap()` returns `Math.floor(trust/4) + 5`, which at max trust (200) yields 55 -- exceeding the configured cap of 50
- **Impact:** Players can build 5 more units than the balance system intends, breaking game economy
- **Fix:** Added `Math.min(..., BALANCE.unitCap)` clamp and division-by-zero guard
- **Confidence:** High
- **Found by:** Logic & Correctness
- **Status:** FIXED

### [C2] Poisoned harvest uses hardcoded 0.7 multiplier instead of BALANCE.poisonStatReduction
- **Location:** `sentinel/src/systems/WorkerSystem.ts:312`
- **Bug:** Workers lose 30% yield from poisoned nodes, but BALANCE config says 20% (`poisonStatReduction = 0.2`). Additionally, ResourceManager.tick() applies a separate 20% penalty, creating dual inconsistent poison penalties
- **Impact:** Poisoned nodes deplete 43% faster than intended; two different poison penalties in two systems
- **Fix:** Changed to use `BALANCE.poisonStatReduction` constant for consistency
- **Confidence:** High
- **Found by:** Logic & Correctness
- **Status:** FIXED

## Important Issues

### [I1] RLHF Sentinel gains stacks on kills, not survival as documented
- **Location:** `sentinel/src/systems/UnitManager.ts:177-181`
- **Bug:** Unit description says "gains +2 ATK / +1 DEF per battle survived" but code awards stacks when the Sentinel kills an enemy, not when it survives taking damage
- **Impact:** Misaligned mechanic creates wrong incentives (maximize kills vs survive) and contradicts the RLHF educational analog
- **Fix:** Moved stack gain to trigger when the defender is an RLHF Sentinel that survives (hp > 0 after taking damage)
- **Confidence:** High
- **Found by:** Logic & Correctness
- **Status:** FIXED

### [I2] Module-level mutable nextUnitId shared across all UnitManager instances
- **Location:** `sentinel/src/systems/UnitManager.ts:39`
- **Bug:** `let nextUnitId = 0` at module level means multiple UnitManager instances share the counter. IDs never reset between game sessions without module reload
- **Impact:** Unit ID collisions possible in multiplayer/test scenarios; violates stated "no module-level mutable state" rule
- **Fix:** Moved `nextUnitId` into the UnitManager class as `private nextUnitId = 0`
- **Confidence:** High
- **Found by:** Logic & Correctness
- **Status:** FIXED

### [I3] Trust cost check uses falsy comparison (treats 0 same as undefined)
- **Location:** `sentinel/src/systems/ResourceManager.ts:55,63`
- **Bug:** `if (cost.trust)` is falsy when `trust === 0`, making `trust: 0` and `trust: undefined` behave identically. A negative trust cost would add trust during spend
- **Impact:** Latent correctness hazard when unit definitions use explicit `trust: 0`
- **Fix:** Changed to `cost.trust !== undefined && cost.trust > 0`
- **Confidence:** Medium
- **Found by:** Logic & Correctness
- **Status:** FIXED

### [I4] Worker arrival threshold (3px) > movement snap threshold (2px)
- **Location:** `sentinel/src/systems/WorkerSystem.ts:273,287`
- **Bug:** `hasArrived` triggers at dist < 3 but `moveWorker` only snaps position at dist < 2, causing workers to visually float off-center from nodes when harvesting
- **Impact:** Visual desync -- workers appear slightly offset from resource nodes
- **Fix:** Added position snap inside `hasArrived` when returning true
- **Confidence:** Medium
- **Found by:** Logic & Correctness
- **Status:** FIXED

## Suggestions

- Campaign missions skip numbers 13-18, 20-24, 26 (only 13 of 29 defined) -- ensure sequential unlock logic uses array index not mission number
- Sleeper Agent activation swaps attacker/defender roles, causing faction-specific on-kill bonuses to fire for wrong faction in edge cases
- BootScene is not registered in scene array (intentionally removed due to Phaser 3.90 transition bug, but CLAUDE.md still references it)
- Worker slot count filter excludes idle workers, allowing maxWorkers+1 concurrent assignments per node in edge cases

## Review Metadata

- Agents dispatched: 5 (Logic A, Logic B, Contract, Security, Error Handling)
- Files reviewed: 22 changed
- Raw findings: 10 | Verified & Fixed: 6 | Filtered: 4 (suggestions/low-confidence)
- Steering files: CLAUDE.md, .claude/rules/ (5 rule files)
