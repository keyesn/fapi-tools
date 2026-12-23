# FAPI Tools

A multi-tool web suite for **Farmers Against Potatoes Idle (FAPI)** built with **Vite + React + Strict TypeScript + Zustand + Tailwind CSS v4**.

## Features

- **Global Save Sync (`fapi-save.txt`):** Decode raw binary, GZip/Deflate, Base64, or `copysave` clipboard strings once in the top bar and broadcast to all tools. Supports File System Access API pinning for 1-click disk refresh.
- **Fry Splitter Optimizer:** Exact FAPI shop formulas and 133-card Unique Main Game catalog (`v10562`) with Balanced vs. Pure Farm strategies, Unique soft-cap slider, formula calibration drawer, manual cost overrides, and JSON profile import/export.
- **Pluggable Multi-Tool Architecture:** Add new FAPI tools cleanly without touching core save decoding or math logic.

## Project Structure

```text
fapi-tools/
├── src/
│   ├── core/            # Pure TypeScript: BigNum math & save decoder/scanner
│   ├── data/            # Versioned FAPI game tables, formulas, and card catalogs
│   ├── stores/          # Shared Zustand stores (global save store & toasts)
│   ├── components/
│   │   ├── ui/          # Reusable Tailwind v4 UI primitives
│   │   └── shell/       # Persistent AppShell, top tool tabs, global SaveImportModal
│   └── tools/
│       ├── registry.ts  # Declarative tool registry
│       └── fry-splitter/# Fry Splitter engine, store, and UI components
└── tests/               # Vitest unit & data-integrity tests (mirrors src/)
```

## Development

```bash
npm install
npm run dev          # Start local dev server
npm run typecheck    # Strict TypeScript check
npm run lint         # ESLint check
npm run format:check # Prettier check
npm test             # Run Vitest unit tests
npm run build        # Production build to dist/
```

## Updating Game Data on FAPI Patches

1. Update version metadata in `src/data/version.ts`.
2. Update shop tables or card lists in `src/data/formulas.ts`, `src/data/mainGameCards.ts`, or `src/data/upgrades.ts`.
3. Run `npm test` to verify `tests/data/data.test.ts` integrity checks pass.

## Adding a New Tool

1. Create a vertical slice under `src/tools/<your-tool>/` (e.g., `engine/`, `store/`, `components/`).
2. Subscribe to `useSaveStore((s) => s.activeSave)` to react automatically when the user imports or refreshes `fapi-save.txt`.
3. Register the tool in `src/tools/registry.ts` — it will automatically appear in the top navigation bar and route lazily.
