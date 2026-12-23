# AGENTS.md

Guidance for AI coding agents working in `fapi-tools`.

## Project Overview

`fapi-tools` is a client-side multi-tool web suite for **Farmers Against Potatoes Idle (FAPI)**.

- **Stack:** Vite 6, React 19, TypeScript (~5.8), Zustand 5, React Router 7 (`HashRouter`), Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React
- **Tooling:** Vitest 3 (`node` environment), ESLint 9 (flat config), Prettier 3, Node 22 (CI)
- **Deployment:** Static build (`dist/`) deployed to GitHub Pages via `.github/workflows/deploy-pages.yml`

## Commands

Run the full verification suite before finishing a change:

```bash
npm run verify       # Full CI gate: typecheck + lint + format:check + test + build
npm run verify:fast  # Rapid loop: typecheck + lint + test
```

Individual commands (in CI order):

```bash
npm run typecheck    # Strict TypeScript check (tsc --noEmit)
npm run lint         # ESLint across all .ts/.tsx files (includes layer boundary rules)
npm run format:check # Prettier check
npm test             # Run all Vitest unit, data-integrity, and architecture tests
npm run build        # Full typecheck + production bundle (tsc -b && vite build)
```

Other useful commands:

```bash
npm run dev                        # Start local Vite dev server
npm run preview                    # Preview production build
npm run format                     # Auto-format with Prettier
npm run test:watch                 # Vitest in watch mode
npx vitest run tests/path/to.test.ts # Run a single test file
```

## Directory Structure

```text
fapi-tools/
├── src/
│   ├── main.tsx               # React root entry
│   ├── App.tsx                # HashRouter + lazy routes generated from TOOLS registry
│   ├── styles/
│   │   └── index.css          # Tailwind v4 @import + @theme tokens & scrollbar/input resets
│   ├── core/                  # Pure TypeScript (no React/DOM UI coupling)
│   │   ├── bignum/bigNum.ts   # Arbitrary-exponent BigNum math (safe past 1e308)
│   │   └── save/              # Save decoder (raw/GZip/Deflate/Base64/copysave), scanner, IndexedDB file handle
│   ├── data/                  # Versioned FAPI game tables, formulas, upgrades, 133-card catalog
│   ├── stores/                # Global Zustand stores (saveStore.ts, toastStore.ts)
│   ├── components/
│   │   ├── ui/                # Reusable Tailwind v4 UI primitives (Button, Badge, Modal, Drawer, ToastContainer)
│   │   └── shell/             # Persistent AppShell, top nav, SaveStatusPill, SaveImportModal
│   └── tools/
│       ├── registry.ts        # Declarative TOOLS registry (controls nav tabs & lazy routes)
│       └── fry-splitter/      # Vertical slice for Fry Splitter tool
│           ├── types.ts
│           ├── engine/        # Pure TS calculation/optimization/save extraction logic
│           ├── store/         # Tool-scoped Zustand store + legacy localStorage migration
│           └── components/    # Tool-specific React components
├── tests/                     # Vitest tests mirroring src/ (plus architecture/ boundary tests)
├── docs/
│   ├── adr/                   # Settled architectural & design decision records (ADRs)
│   ├── sources/               # Topic-organized external sources catalogue (docs, library code, issues)
│   └── specs/                 # Lightweight specs for planned tools & major features
├── .agents/                   # Workspace agent skills (.agents/skills/) & lifecycle hooks (hooks.json)
├── public/                    # Static assets (favicon.svg)
└── .github/workflows/         # CI (ci.yml) and GitHub Pages deployment (deploy-pages.yml)
```

## Architecture & Boundaries

- **Pure TypeScript Core & Engines:** Keep `src/core/`, `src/data/`, and `src/tools/<tool>/engine/` free of React imports so they remain fast and testable in Vitest's `node` environment.
- **Global Save Broadcast:** `useSaveStore` (`src/stores/saveStore.ts`) owns decoding `fapi-save.txt` and pinning a `FileSystemFileHandle` in IndexedDB (`fapi_tools_handles`). Tools subscribe to `useSaveStore((s) => s.activeSave)` and deduplicate updates via `activeSave.importedAt`.
- **Pluggable Tool Slices:** Each tool lives in `src/tools/<tool-id>/` and is registered once in `src/tools/registry.ts` (`TOOLS`). `AppShell` renders navigation tabs and `App.tsx` creates lazy-loaded routes automatically from `TOOLS`.
- **Static Hosting Compatibility:** `App.tsx` uses `HashRouter` and `vite.config.ts` sets `base: './'`. Preserve relative asset paths so GitHub Pages subpath hosting does not break.
- **State Persistence:** Tool stores use Zustand's `persist` middleware with namespaced keys (`fapi_tools:<tool_name>:v1`, e.g., `fapi_tools:fry_splitter:v1`).
- **Architectural Decisions (ADRs):** Settled architectural and design trade-offs are recorded in `docs/adr/` (short operational conventions belong in this file). Check relevant ADRs before changing architecture, state, or tooling conventions, and do not re-litigate accepted decisions.
- **External Sources Catalogue:** Verified external references (docs, pinned library code, web standards, FAPI mechanics, issue threads) are catalogued by topic in `docs/sources/` (see `docs/sources/README.md`). Check relevant topics before running external research and log load-bearing findings via the `manage-sources` skill.

## Code Conventions

- **Strict TypeScript:** `tsconfig.app.json` enables `strict`, `verbatimModuleSyntax`, `noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters`, and `noFallthroughCasesInSwitch`.
  - Always narrow or guard indexed array/record accesses (`arr[i]`, `record[key]`).
  - Use `import type` / `export type` for type-only references (enforced by `verbatimModuleSyntax` and ESLint) and `readonly` on immutable interfaces/arrays.
- **Naming Conventions:** `kebab-case` tool directories (`src/tools/<tool-id>/`), `PascalCase` React components (`*.tsx` in `components/`), `camelCase` pure TS modules/stores (`*.ts`), and `node:` prefix for Node built-in imports in `tests/` and `.agents/hooks/` (enforced by `tests/architecture/boundaries.test.ts`).
- **Stack Gotchas (Always-On):**
  - **React 19:** Pass `ref` as a regular prop (`ref?: Ref<T>` / `ComponentProps<'button'>`); do not use deprecated `forwardRef` (enforced by ESLint).
  - **Zustand 5:** Use atomic selectors or wrap multi-value object/array selectors in `useShallow` (`zustand/react/shallow`) to avoid `useSyncExternalStore` infinite loops; use `partialize` with `persist`.
  - **Tailwind CSS v4:** Define tokens in `@theme` and keep `@custom-variant dark (&:where(.dark, .dark *));` in `src/styles/index.css`.
  - **Lucide React:** Use named imports; icons default to `aria-hidden="true"` — put `aria-label` on wrapping icon-only `<button>` elements, not on the icon.
  - **Static Hosting:** Preserve `base: './'`, `HashRouter`, and relative `./` asset paths in `index.html` (or `import.meta.env.BASE_URL` for dynamic asset URLs).
- **Named Exports:** Prefer named exports for components, stores, and functions. Lazy routes in `src/tools/registry.ts` adapt named page exports via `.then((m) => ({ default: m.MyPage }))`.
- **BigNum Math:** Never use plain JS `number` arithmetic for FAPI currencies, costs, or multipliers that can exceed IEEE-754 double limits (`1e308`). Use `BigNum` from `src/core/bignum/bigNum.ts`.
- **Formatting (Prettier):** Semicolons (`true`), single quotes (`true`), trailing commas (`all`), `printWidth: 100`.
- **Linting (ESLint):** Flat config in `eslint.config.js` with `typescript-eslint`, `eslint-plugin-react-hooks`, and `eslint-plugin-react-refresh` (`only-export-components` warns when non-component values are exported alongside components).
- **Styling:** Tailwind CSS v4 dark-first theme (`<html class="dark">`). Custom tokens (`slate-850`, `slate-925`, `slate-950`, `Inter`, `JetBrains Mono`) are defined in `src/styles/index.css`. Reuse primitives from `src/components/ui/` before adding new ones.
- **Git & Privacy:** `fapi-save.txt` is gitignored and may exist locally in the workspace root for testing. Never commit personal save files.

## Testing Conventions

- Tests live under `tests/` and mirror `src/` paths (e.g., `src/core/bignum/bigNum.ts` -> `tests/core/bignum/bigNum.test.ts`).
- Vitest runs in the `node` environment (`vitest.config.ts`); do not assume a DOM unless explicitly mocked or configured.
- `tests/data/data.test.ts` validates game data invariants (sequential card indices, valid card types, positive costs, unique upgrade IDs, matching cost/bonus table lengths).

## Agent Harness & Common Workflows

On-demand playbooks live in `.agents/skills/` (`add-fapi-tool`, `update-game-data`, `new-feature-spec`, `manage-sources`, `stack-practices`), and deterministic safety/verification hooks live in `.agents/hooks.json`. Feature specs live in `docs/specs/` (see `docs/specs/README.md`) and external research sources live in `docs/sources/` (see `docs/sources/README.md`).

### Updating Game Data for a FAPI Patch

1. Update `GAME_DATA_VERSION` and `GAME_DATA_SOURCE` in `src/data/version.ts`.
2. Update formulas, upgrades, or card catalogs in `src/data/formulas.ts`, `src/data/upgrades.ts`, or `src/data/mainGameCards.ts`.
3. Run `npm run verify` to verify `tests/data/data.test.ts`, optimizer tests, and build pass.

### Adding a New Tool

1. Create a vertical slice under `src/tools/<your-tool>/` (`types.ts`, `engine/`, `store/`, `components/`).
2. Subscribe to `useSaveStore((s) => s.activeSave)` in the tool's page component to react to global save imports/refreshes.
3. Add a lazy-loaded `FapiToolDefinition` entry to `TOOLS` in `src/tools/registry.ts`.
4. Add unit tests for the tool's engine and store under `tests/tools/<your-tool>/` and run `npm run verify`.
