# Frontend Stack

Non-obvious, version-specific behavior and traps for the frontend libraries pinned in `package.json`.

## Zustand v5 selectors returning fresh objects/arrays cause infinite re-render loops

- **source:** [Zustand v5 Migration Guide (pmnd.rs)](https://zustand.docs.pmnd.rs/migrations/migrating-to-v5)
- **tags:** `official docs`
- **scope:** `zustand@^5.0.0` (backed by React `useSyncExternalStore`)
- **added:** 2026-12-23
- **last-checked:** 2026-12-23 — unchanged
- **excerpt:**
  - `create()` no longer accepts a custom equality function as a second argument, and React's `useSyncExternalStore` requires selector outputs to be referentially stable when state has not changed. Returning a new object (`{ a, b }`) or array (`[a, b]`) on every selector call triggers an infinite render loop unless wrapped with `useShallow` from `zustand/react/shallow` (or replaced with atomic primitive selectors).

## Tailwind CSS v4 `dark:` defaults to `prefers-color-scheme` and ignores `.dark` without `@custom-variant`

- **source:** [Tailwind CSS v4 Dark Mode Docs](https://tailwindcss.com/docs/dark-mode)
- **tags:** `official docs`
- **scope:** `tailwindcss@^4.0.0` (`@tailwindcss/vite`)
- **added:** 2026-12-23
- **last-checked:** 2026-12-23 — unchanged
- **excerpt:**
  - By default in Tailwind CSS v4, the `dark:` variant targets `@media (prefers-color-scheme: dark)` rather than a `.dark` class. To bind `dark:` to `<html class="dark">` with zero added selector specificity, declare `@custom-variant dark (&:where(.dark, .dark *));` in the main CSS entry point (`src/styles/index.css`).

## TypeScript `verbatimModuleSyntax` disables heuristic import elision

- **source:** [TypeScript TSConfig Reference — `verbatimModuleSyntax`](https://www.typescriptlang.org/tsconfig/#verbatimModuleSyntax)
- **tags:** `official docs`
- **scope:** `typescript@~5.8` with `moduleResolution: "bundler"` (Vite / esbuild single-file transpilation)
- **added:** 2026-12-23
- **last-checked:** 2026-12-23 — unchanged
- **excerpt:**
  - Under `verbatimModuleSyntax: true`, any import or export without a `type` modifier is preserved verbatim in emitted JS, and any import or export with `type` is dropped completely. Omitting `import type` / `export type` for type-only references causes compile errors (and would otherwise risk runtime errors under single-file transpilers).
