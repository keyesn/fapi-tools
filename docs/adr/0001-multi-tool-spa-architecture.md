---
id: ADR-0001
status: Accepted
date: 2026-12-23
---

# ADR-0001: Multi-Tool SPA Architecture, Stack, and Static Hosting

## Context

`fapi-tools` started as a standalone 3,223-line single-file HTML/JS utility (`fapi_fry_splitter.html`) using Tailwind CDN and inline scripts. As the project grew to encompass a 250-tier FAPI game data catalog, binary save decoding, and plans for additional FAPI utilities beyond Fry Splitter, the single-file structure became hard to test, refactor, and extend cleanly.

We needed a maintainable architecture that supports multiple tools sharing one save-import pipeline and game-data layer, runs with zero backend on static hosting (GitHub Pages), and keeps runtime and tooling overhead low.

## Decision

1. **Single-Repo Multi-Tool SPA with Vertical Slices:** Structure `fapi-tools` as a single Vite + React 19 + strict TypeScript application. Each tool lives as a self-contained vertical slice under `src/tools/<tool-id>/` (`types.ts`, `engine/`, `store/`, `components/`) and registers declaratively in `src/tools/registry.ts` (`TOOLS`). `AppShell` renders top-bar navigation tabs and `App.tsx` generates lazy-loaded routes automatically from `TOOLS`.
2. **State & Styling:** Use Zustand 5 (with `persist` middleware and namespaced keys `fapi_tools:<tool_name>:v1`) for client state, and compiled Tailwind CSS v4 (`@tailwindcss/vite`) with lightweight custom UI primitives in `src/components/ui/` preserving the dark-first `slate-950` theme.
3. **Static-Host-Safe Routing & Asset Paths:** Use React Router 7 `HashRouter` paired with `base: './'` in `vite.config.ts` so the production `dist/` bundle works on GitHub Pages subpaths without server-side SPA fallback rewrites.
4. **Typed TypeScript Game Data Modules:** Store FAPI game tables and formulas in typed TypeScript modules under `src/data/` tagged with `GAME_DATA_VERSION` and validated by Vitest integrity tests (`tests/data/data.test.ts`).

## Alternatives Considered / Rejected

- **Keep standalone single-file HTML/JS (superseded):** Initially chosen for zero-install portability, but rejected once unit testing, type safety, and multi-tool reuse became priorities.
- **Single-tool app (Fry Splitter only) or Monorepo/workspaces:** Single-tool would block future FAPI utilities sharing save/data modules; a monorepo adds workspace/build overhead unwarranted for one client-side suite.
- **Vanilla TS, Svelte, Vue, or Preact + Signals:** Rejected in favor of React 19 + TypeScript for ecosystem maturity and straightforward multi-tool component scaling.
- **React Context + `useReducer`:** Rejected in favor of Zustand for lower boilerplate, selector-based re-render isolation, and built-in `persist` middleware.
- **`BrowserRouter`:** Rejected because GitHub Pages subpath deployments require server-side fallback rewrites or 404 hacks.
- **shadcn/ui (Radix primitives):** Rejected to avoid heavy component/accessibility dependency overhead for a small set of custom dark-theme controls.
- **JSON game data + Zod runtime validation:** Rejected because compile-time TypeScript types plus Vitest invariant tests (`tests/data/data.test.ts`) provide equivalent safety with zero runtime bundle cost.
- **Left collapsible sidebar or landing hub page:** Rejected in favor of a compact top navigation bar pairing tool tabs with the global save status pill.

## Consequences

- **Positive:** Adding a new FAPI tool requires only a vertical slice under `src/tools/<tool-id>/` and one lazy registry entry in `src/tools/registry.ts`; static deployment to GitHub Pages works out of the box with zero server config.
- **Trade-offs / Negative:** URLs use hash fragments (`#/fry-splitter`); opening the unbuilt HTML directly via `file://` is no longer supported (requires `npm run dev` or static hosting).
