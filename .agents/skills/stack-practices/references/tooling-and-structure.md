# Tooling, Deployment & Structure (`fapi-tools`)

## Vitest 3 & Node 22

- Tests run in Vitest's `node` environment (`vitest.config.ts`) — keep `src/core/`, `src/data/`, and `src/tools/*/engine/` DOM-free.
- `restoreMocks: true` is enabled globally in `vitest.config.ts`, automatically calling `vi.restoreAllMocks()` before each test. **Caveat:** Do not mix `test.concurrent` with spies while global `restoreMocks: true` is enabled (concurrent tests can race on restoration).
- Always import Node built-ins with the `node:` protocol (`import fs from 'node:fs';`, `import path from 'node:path';`) in `tests/` and `.agents/hooks/` (enforced by `tests/architecture/boundaries.test.ts`).
- Target Node `>=22.12.0` (`package.json` `engines.node` and CI workflows).

## ESLint 9 + `typescript-eslint` v8 + Prettier 3

- ESLint stays syntactic (`tseslint.configs.recommended`) so `npm run verify:fast` and `.agents/hooks/stop-verify.mjs` remain sub-second; full typechecking runs via `npm run typecheck`.
- Type-import discipline is enforced by `@typescript-eslint/consistent-type-imports` (`inline-type-imports`) and `@typescript-eslint/no-import-type-side-effects`.
- Formatting is owned exclusively by Prettier (`npm run format` / `npm run format:check`); do not add stylistic formatting rules to `eslint.config.js`.
- Remember ESLint flat config overrides (rather than merges) `no-restricted-imports` across matching blocks — `src/core/` repeats React/UI/Zustand bans alongside its `tools/` ban (see ADR-0004).

## Vite 6 & GitHub Pages Deployment

- `vite.config.ts` sets `base: './'` for subpath-portable static builds (`dist/`).
- In `index.html`, always use relative `./` paths for static `public/` assets (e.g., `./favicon.svg`), never root-absolute `/favicon.svg` (enforced by `boundaries.test.ts`).
- For dynamic asset URLs in TS/TSX, use `${import.meta.env.BASE_URL}path/to/file`.
- `.github/workflows/deploy-pages.yml` uses `concurrency.cancel-in-progress: false` (so live deploys finish cleanly while newer pushes queue), `actions/configure-pages@v5`, least-privilege permissions (`contents: read`, `pages: write`, `id-token: write`), and `npm run verify` before uploading `dist/`.
- `.github/workflows/ci.yml` uses `concurrency.cancel-in-progress: true` (cancelling stale PR runs) and `permissions: { contents: read }`.

## File Structure & Naming Conventions

Enforced by `tests/architecture/boundaries.test.ts`:

- **Tool directories (`src/tools/<tool-id>/`):** `kebab-case`, matching `id` in `src/tools/registry.ts`.
- **React components (`src/components/**/*.tsx`, `src/tools/*/components/*.tsx`):** `PascalCase.tsx` with named exports.
- **Pure TS modules & stores (`src/core/`, `src/data/`, `src/stores/`, `src/tools/*/engine/`, `src/tools/*/store/`):** `camelCase.ts`.
- **Tests (`tests/`):** Mirror `src/` paths as `*.test.ts(x)` (shared fixtures/helpers may live under `tests/helpers/` or `tests/fixtures/`).
