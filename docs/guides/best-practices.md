# `fapi-tools` Best Practices Guide

A human-facing reference covering the version-specific and architectural best practices adopted across `fapi-tools`. Each section explains **why** the practice matters, shows **Do / Don't** examples, and notes **how it is enforced** in this repository.

> **Note on Documentation Separation:** This guide is for human learning and reference. The AI agent harness uses deterministic configs/tests, compact always-on gotchas in `AGENTS.md`, the on-demand `.agents/skills/stack-practices/` skill, and strict-bar primary-source traps in `docs/sources/`.

---

## Enforcement Overview

| Area                   | Practice                                                                                          | Enforced By                                                      |
| :--------------------- | :------------------------------------------------------------------------------------------------ | :--------------------------------------------------------------- |
| **React 19**           | `ref` as regular prop (no `forwardRef`)                                                           | `eslint.config.js` (`no-restricted-imports`)                     |
| **TypeScript 5.8**     | Explicit `import type` / `export type`, no side-effect type imports                               | `tsconfig.app.json` (`verbatimModuleSyntax`), `eslint.config.js` |
| **Tailwind CSS v4**    | Zero-specificity class-based dark variant (`@custom-variant dark`)                                | `src/styles/index.css`                                           |
| **Zustand 5**          | Namespaced `persist` keys (`fapi_tools:<tool>:vN`)                                                | `tests/architecture/boundaries.test.ts`                          |
| **Vitest 3**           | Automatic spy cleanup (`restoreMocks: true`), `node` env                                          | `vitest.config.ts`                                               |
| **Node 22**            | `engines.node >= 22.12.0` & `node:` protocol for built-ins                                        | `package.json`, `tests/architecture/boundaries.test.ts`          |
| **Vite 6 / Pages**     | `base: './'`, `HashRouter`, relative `./` paths in `index.html`                                   | `tests/architecture/boundaries.test.ts`                          |
| **GitHub Actions**     | Least-privilege `permissions`, safe `concurrency`, `npm run verify` deploy gate                   | `.github/workflows/ci.yml`, `.github/workflows/deploy-pages.yml` |
| **Structure / Naming** | Pure-TS layer boundaries, `kebab-case` tool dirs, `PascalCase` components, `camelCase` TS modules | `eslint.config.js`, `tests/architecture/boundaries.test.ts`      |

---

## 1. Stack

### React 19 (`react@^19.1.0`)

**Pass `ref` as a regular prop — do not use `forwardRef`.**
In React 19, function components accept `ref` directly as a prop and `React.forwardRef` is deprecated. Using `ComponentProps<'button'>` automatically includes `ref?: Ref<HTMLButtonElement>`. When typing a custom `ref` prop manually, prefer `Ref<T>` over `RefObject<T>` so callback refs are also accepted.

```tsx
import type { ComponentProps, Ref } from 'react';

// Do: ref is included automatically via ComponentProps
type ButtonProps = ComponentProps<'button'> & { variant?: 'primary' | 'secondary' };
export function Button({ variant = 'primary', ref, ...props }: ButtonProps) {
  return <button ref={ref} data-variant={variant} {...props} />;
}

// Do: manual ref prop uses Ref<T>
type InputProps = { value: string; ref?: Ref<HTMLInputElement> };
```

- **Reference:** [React 19 Upgrade Guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)

### TypeScript 5.8 (`typescript@~5.8.3`)

**Use `verbatimModuleSyntax` with `moduleResolution: "bundler"` and `moduleDetection: "force"`.**
Single-file transpilers (Vite/esbuild) strip types file-by-file without full-program type information. Enabling `verbatimModuleSyntax: true` removes ambiguous import elision: anything without `type` stays in emitted JS, and anything with `type` is guaranteed to be erased.

- Always use `import type` / `export type` (or inline `import { type Foo, bar }`).
- Avoid `const enum` and runtime `namespace` — prefer `as const` objects or string literal unions.
- Narrow indexed accesses (`arr[i]`, `record[key]`) because `noUncheckedIndexedAccess: true` is enabled.

```ts
// Do
import type { BigNum } from '../bignum/bigNum';
import { type SaveScanResult, scanSave } from './scanner';

// Don't
import { BigNum } from '../bignum/bigNum';
```

- **Reference:** [TypeScript TSConfig — `verbatimModuleSyntax`](https://www.typescriptlang.org/tsconfig/#verbatimModuleSyntax)

### Zustand 5 (`zustand@^5.0.5`)

**Prevent `useSyncExternalStore` infinite loops with atomic selectors or `useShallow`.**
Zustand v5 relies directly on React's `useSyncExternalStore` and removed the second equality-function argument from `create()`. If a selector returns a brand-new object or array on every call, React sees a new reference on every render and enters an infinite loop.

```tsx
import { useShallow } from 'zustand/react/shallow';

// Don't: creates a new object reference every render -> infinite loop in v5
const { fries, mode } = useFryStore((s) => ({ fries: s.fries, mode: s.mode }));

// Do: atomic primitive selectors (zero overhead)
const fries = useFryStore((s) => s.fries);

// Do: wrap multi-value selectors in useShallow
const { fries, mode } = useFryStore(useShallow((s) => ({ fries: s.fries, mode: s.mode })));
```

**Scope `persist` middleware carefully:**

- Namespace every persisted tool store key as `fapi_tools:<tool_name>:v1` (verified by `boundaries.test.ts`).
- Use `partialize` so only durable user state is written to `localStorage` (not transient UI flags or action methods).
- Use named imports (`import { create } from 'zustand'`; default imports were removed in v5).

- **Reference:** [Zustand v5 Migration Guide](https://zustand.docs.pmnd.rs/migrations/migrating-to-v5)

### Tailwind CSS v4 (`tailwindcss@^4.1.7`, `@tailwindcss/vite`)

**CSS-first `@theme` + explicit `@custom-variant dark`.**
Tailwind v4 replaces `tailwind.config.js` with `@import 'tailwindcss';` and `@theme { ... }` in `src/styles/index.css`. By default, `dark:` targets `@media (prefers-color-scheme: dark)` rather than `.dark`. Declaring:

```css
@import 'tailwindcss';

@custom-variant dark (&:where(.dark, .dark *));
```

binds `dark:` to `<html class="dark">` while `:where(...)` keeps selector specificity at zero so `dark:` utilities never fight standard utility classes.

- **Reference:** [Tailwind CSS v4 Dark Mode Docs](https://tailwindcss.com/docs/dark-mode)

### React Router 7 (`react-router-dom@^7.6.0`)

**Keep `HashRouter` and statically analyzable lazy route imports.**
GitHub Pages serves static files without SPA server-side rewrites to `index.html`, so `HashRouter` (`/#/fry-splitter`) guarantees deep links and page refreshes never 404.

- Import DOM components (`HashRouter`, `Routes`, `Route`, `NavLink`, `Navigate`) from `react-router-dom`.
- Register lazy tool pages in `src/tools/registry.ts` with static relative `import()` paths so Vite splits each tool into its own chunk, adapting named exports via `.then((m) => ({ default: m.MyToolPage }))`.

- **Reference:** [React Router Docs](https://reactrouter.com/)

### Lucide React (`lucide-react@^0.511.0`)

**Use named imports and label icon-only buttons on the `<button>`, not the icon.**

- Named imports (`import { Upload, RefreshCw } from 'lucide-react';`) tree-shake cleanly in Vite.
- Lucide icons ship with `aria-hidden="true"` by default so decorative icons next to text don't add screen-reader noise. For icon-only buttons, place `aria-label` on the interactive `<button>` wrapper so the icon stays `aria-hidden="true"`.

```tsx
// Don't
<button type="button"><RefreshCw aria-label="Refresh save" /></button>

// Do
<button type="button" aria-label="Refresh save"><RefreshCw /></button>
```

- **Reference:** [Lucide Accessibility Guide](https://lucide.dev/guide/advanced/accessibility)

### Vite 6 (`vite@^6.3.5`)

**Keep static asset paths portable under `base: './'`.**

- `vite.config.ts` sets `base: './'` so `dist/` works at any GitHub Pages subpath (`/<repo>/`) or local preview without hardcoding the repository name.
- Files in `public/` (like `public/favicon.svg`) are copied verbatim to `dist/` — reference them with relative `./favicon.svg` in `index.html`, not `/favicon.svg`.
- For assets imported in TS/TSX (`import logo from './logo.svg'`), Vite hashes and rewrites URLs automatically. For dynamic URLs constructed at runtime, use `${import.meta.env.BASE_URL}path/to/asset`.

- **Reference:** [Vite Static Deploy Guide](https://vite.dev/guide/static-deploy.html)

---

## 2. Tooling

### Vitest 3 (`vitest@^3.1.4`)

- **Fast `node` environment:** `vitest.config.ts` runs in `environment: 'node'` with zero DOM overhead, matching our pure-TS core/data/engine architecture.
- **Automatic spy cleanup (`restoreMocks: true`):** Automatically calls `vi.restoreAllMocks()` before each test so `vi.spyOn` mocks never leak between tests.
  - _Caveat:_ If `test.concurrent` is ever introduced, do not rely on global `restoreMocks: true` alongside spies (a finishing concurrent test can restore spies still needed by a sibling test).
- **Reference:** [Vitest Config — `restoreMocks`](https://vitest.dev/config/#restoremocks)

### ESLint 9 + `typescript-eslint` v8 + Prettier 3

- **Keep linting and formatting separate:** ESLint enforces correctness, layer boundaries (`no-restricted-imports`), React hooks/refresh rules, `consistent-type-imports`, and `no-import-type-side-effects`. Prettier owns all formatting (`npm run format` / `npm run format:check`).
- **Fast syntactic linting:** ESLint uses `tseslint.configs.recommended` (without `projectService: true`) so `npm run verify:fast` and the agent `Stop` hook stay sub-second; full typechecking runs via `npm run typecheck`.
- **Flat-config override gotcha:** In ESLint 9 flat config, matching config blocks override (rather than merge) the same rule key. That is why `src/core/` repeats React/UI/Zustand import bans alongside its `tools/` ban in `eslint.config.js` (see [ADR-0004](../adr/0004-testing-and-harness-guardrails.md)).
- **Reference:** [typescript-eslint v8 Docs](https://typescript-eslint.io/)

### Node 22 (ESM)

- `package.json` declares `"type": "module"` and `"engines": { "node": ">=22.12.0" }`, matching Vite 6, Vitest 3, and the GitHub Actions Node 22 runner.
- Always import Node built-in modules with the explicit `node:` protocol (`import fs from 'node:fs';`, `import path from 'node:path';`) in `tests/` and `.agents/hooks/` to distinguish core modules from npm packages.

---

## 3. Deployment & CI (GitHub Pages + GitHub Actions)

### `.github/workflows/ci.yml` (PR & Branch Verification)

- **Least-privilege permissions:** `permissions: { contents: read }`.
- **Cancel stale runs:** `concurrency: { group: ci-${{ github.ref }}, cancel-in-progress: true }` avoids wasting runner minutes when pushing rapid follow-up commits to a PR.
- Runs the full verification sequence: `typecheck` -> `lint` -> `format:check` -> `test` -> `build`.

### `.github/workflows/deploy-pages.yml` (Production Deployment)

- **Least-privilege permissions:** `contents: read`, `pages: write`, `id-token: write`.
- **Never abort live deploys:** Uses `concurrency: { group: pages, cancel-in-progress: false }` (GitHub's official Pages recommendation) so an in-flight deployment finishes cleanly while newer pushes queue.
- **Official Pages pipeline:** Runs `actions/configure-pages@v5`, executes the full `npm run verify` gate (not just `npm run build`) so broken commits cannot deploy, uploads `dist` via `actions/upload-pages-artifact@v3`, and deploys via `actions/deploy-pages@v4` with `needs: build` and the `github-pages` environment URL output.

---

## 4. File Structure & Naming Conventions

`fapi-tools` uses a **vertical-slice architecture** with strict pure-TypeScript layer boundaries (see [ADR-0001](../adr/0001-multi-tool-spa-architecture.md) and [ADR-0004](../adr/0004-testing-and-harness-guardrails.md)):

| Location                                                                             | Convention                                                                                                           | Example                                                |
| :----------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------- |
| `src/tools/<tool-id>/`                                                               | `kebab-case` directory matching `id` in `src/tools/registry.ts`                                                      | `src/tools/fry-splitter/`                              |
| `src/components/**/*.tsx`, `src/tools/*/components/*.tsx`                            | `PascalCase.tsx`, named exports                                                                                      | `SaveImportModal.tsx`, `FrySplitterPage.tsx`           |
| `src/core/`, `src/data/`, `src/stores/`, `src/tools/*/engine/`, `src/tools/*/store/` | `camelCase.ts`                                                                                                       | `bigNum.ts`, `saveExtractor.ts`, `frySplitterStore.ts` |
| `tests/`                                                                             | Mirrors `src/` paths with `*.test.ts(x)` (shared fixtures/helpers may live in `tests/helpers/` or `tests/fixtures/`) | `tests/core/bignum/bigNum.test.ts`                     |
| `docs/adr/`                                                                          | Numbered `NNNN-kebab-case.md`                                                                                        | `0004-testing-and-harness-guardrails.md`               |
| `docs/sources/`                                                                      | Broad `kebab-case.md` topic buckets                                                                                  | `frontend-stack.md`, `build-and-deploy.md`             |
| `docs/guides/`                                                                       | Human-facing learning/reference guides                                                                               | `best-practices.md`                                    |
