---
name: add-fapi-tool
description: >-
  Step-by-step playbook for scaffolding and integrating a new FAPI tool vertical
  slice in fapi-tools (types, pure-TS engine, Zustand store, global save sync,
  lazy registry entry, UI components, and Vitest tests).
---

# Add a New FAPI Tool

Follow this checklist whenever adding a new tool to `fapi-tools`.

## 1. Check Spec & Naming

- If a feature spec exists in `docs/specs/`, read it first. Otherwise consider drafting one with the `new-feature-spec` skill for non-trivial tools.
- Choose a kebab-case tool ID (`<tool-id>`, e.g., `expedition-planner`) and a matching snake_case storage namespace (`fapi_tools:<tool_name>:v1`).

## 2. Create the Vertical Slice

Create files under `src/tools/<tool-id>/`:

```text
src/tools/<tool-id>/
├── types.ts
├── engine/         # Pure TypeScript ONLY (no React/Zustand/UI imports)
├── store/          # Tool-scoped Zustand store with persist middleware
└── components/     # Named-export React components (<ToolName>Page.tsx, etc.)
```

### Guardrails

- **Pure Engine:** Keep `engine/` free of `react`, `react-dom`, `react-router-dom`, `lucide-react`, `zustand`, `components/`, and `stores/` imports (enforced by ESLint and `tests/architecture/boundaries.test.ts`).
- **BigNum Math:** Use `BigNum` from `src/core/bignum/bigNum.ts` for any FAPI currency, cost, or multiplier that can exceed `1e308`.
- **Store Persistence:** Use Zustand `persist` with a key matching `/fapi_tools:[a-z0-9_]+:v\d+/`.
- **UI Primitives:** Reuse components from `src/components/ui/` (`Button`, `Badge`, `Modal`, `Drawer`) and Tailwind v4 dark-first tokens (`slate-850`, `slate-925`, `slate-950`).
- **Stack Patterns:** Follow the `stack-practices` skill for React 19 `ref` props, Zustand 5 `useShallow` / `partialize`, Lucide `<button aria-label>`, and TypeScript 5.8 `import type` conventions.

## 3. Subscribe to Global Save Sync

In `<ToolName>Page.tsx`:

- Read `const activeSave = useSaveStore((s) => s.activeSave);`.
- Deduplicate updates using a `useRef<number>(0)` tracking `activeSave.importedAt`.
- Extract tool-specific fields in a pure helper under `engine/saveExtractor.ts` and notify the user via `useToastStore((s) => s.showToast)`.

## 4. Register in `src/tools/registry.ts`

- Add a lazy-loaded `FapiToolDefinition` entry to `TOOLS` adapting the named export:
  ```ts
  const MyToolPage = lazy(() =>
    import('./<tool-id>/components/MyToolPage').then((m) => ({
      default: m.MyToolPage,
    })),
  );
  ```
- Ensure `id` matches the directory name `src/tools/<tool-id>/` and `path` is unique (e.g., `/<tool-id>`).

## 5. Add Mirrored Tests & Verify

- Add unit tests under `tests/tools/<tool-id>/engine/` (and `store/` if applicable).
- Run `npm run verify` and ensure `typecheck`, `lint`, `format:check`, `test` (including `tests/architecture/boundaries.test.ts`), and `build` all pass.
