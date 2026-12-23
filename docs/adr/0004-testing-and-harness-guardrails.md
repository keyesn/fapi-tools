---
id: ADR-0004
status: Accepted
date: 2026-12-23
---

# ADR-0004: Testing Layout, Architectural Guardrails, and Agentic Harness

## Context

As `fapi-tools` transitioned to a multi-tool codebase worked on across multiple AI coding sessions, we needed deterministic guardrails to preserve pure-TypeScript layer boundaries, prevent accidental commits of personal `fapi-save.txt` files, and keep agent context lean—without introducing heavy npm devDependencies or brittle OS-specific scripts.

## Decision

1. **Dedicated Top-Level `tests/` Directory in Vitest `node` Environment:** Place all unit, data-integrity, and architecture tests under `tests/` mirroring `src/` (explicit user override of colocated `src/**/*.test.ts`), running in Vitest's `node` environment (`vitest.config.ts`) so pure core/data/engine tests execute quickly without DOM overhead.
2. **Zero-Dependency Static & Test Boundaries:** Enforce architectural invariants using ESLint's built-in `no-restricted-imports` (`eslint.config.js`) and Vitest structural tests (`tests/architecture/boundaries.test.ts`, `hooks.test.ts`):
   - `src/core/`, `src/data/`, and `src/tools/*/engine/` are barred from importing React, UI libraries, Zustand stores, or components.
   - `src/core/` is barred from importing `tools/`, `components/`, or `stores/`, while **intentionally allowing** `src/core/` → `src/data/` because `src/core/save/scanner.ts` maps save fields against `DEFAULT_UPGRADES`.
   - `tests/architecture/boundaries.test.ts` verifies tool registry completeness, namespaced `persist` keys (`fapi_tools:<tool>:vN`), and GitHub Pages invariants (`base: './'` and `HashRouter`).
3. **Antigravity-First Harness + Portable Core:** Pair a lean root `AGENTS.md` and `npm run verify` / `verify:fast` scripts with on-demand `.agents/skills/` playbooks and balanced cross-platform Node.js ESM hooks (`.agents/hooks/*.mjs` configured in `.agents/hooks.json`):
   - `PreToolUse` (`pre-tool-safety.mjs`): Hard-denies editing or staging `fapi-save.txt` and prompts on destructive git commands.
   - `Stop` (`stop-verify.mjs`): Runs `npm run verify:fast` (`typecheck` + `lint` + `test`) only on normal end-of-turn completion when code/config files are dirty, with a `continuationActive` guard capping self-heal retries to one loop per turn.

## Alternatives Considered / Rejected

- **Colocated `src/**/*.test.ts`:** Explicitly rejected by the user in favor of a mirrored top-level `tests/` tree to keep `src/` clean.
- **`eslint-plugin-boundaries`:** Rejected because built-in `no-restricted-imports` plus `tests/architecture/boundaries.test.ts` enforces every required boundary with zero extra packages.
- **Local Git hooks (`husky` + `lint-staged` or `.githooks/pre-commit`):** Rejected to avoid extra devDependencies and manual `core.hooksPath` setup; `.agents/hooks.json`, `npm run verify`, and GitHub Actions CI cover safety and verification.
- **Strict `PostToolUse` auto-formatting + full `build` on every `Stop`:** Rejected as too slow/noisy during iterative edits; `verify:fast` on dirty code turns balances speed and safety.
- **PowerShell (`.ps1`) or Bash hook scripts:** Rejected in favor of Node.js `.mjs` scripts for cross-platform execution and native JSON stdin/stdout handling.
- **Banning `src/core/` → `src/data/`:** Considered initially, but rejected because `src/core/save/scanner.ts` legitimately depends on `src/data/upgrades.ts` for native FAPI save key mapping.
- **Heavy multi-session harness (`feature_list.json`, `init.sh`, committed per-turn progress logs):** Rejected as unnecessary ceremony for this repo size; lightweight specs in `docs/specs/` suffice.

## Consequences

- **Positive:** Zero extra npm devDependencies; deterministic enforcement of pure-TS boundaries, save-file privacy, and static-hosting invariants; fast `node`-env test feedback.
- **Trade-offs / Negative:** ESLint flat config overrides rather than merges `no-restricted-imports` rule blocks, so `src/core/` must repeat the React/UI/Zustand restrictions alongside its `tools/` restriction; `.agents/` hooks and skills are Antigravity-specific (though `AGENTS.md`, ESLint, Vitest, and CI remain tool-agnostic).
