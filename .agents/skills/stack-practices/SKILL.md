---
name: stack-practices
description: >-
  Version-specific best practices and Do/Don't patterns for fapi-tools
  (React 19, TypeScript 5.8, Zustand 5, React Router 7, Tailwind CSS v4,
  Lucide React, Vite 6, Vitest 3, ESLint 9, Prettier 3, Node 22, GitHub Pages).
  Use when writing or reviewing UI components, Zustand stores, Tailwind styles,
  Vitest tests, linter/compiler configs, or GitHub Actions workflows.
---

# fapi-tools Stack & Tooling Practices

Use this skill for version-specific patterns and code reviews in `fapi-tools`. Routine language basics are omitted; focus strictly on the project's pinned stack gotchas and guardrails.

## Quick Reference Map

Load only the reference sheet relevant to your current task:

- **Frontend Stack (React 19, Zustand 5, Tailwind v4, TypeScript 5.8, React Router 7, Lucide):**
  Read [references/frontend-gotchas.md](./references/frontend-gotchas.md)
- **Tooling, Deployment & Structure (Vitest 3, ESLint 9, Prettier 3, Node 22, Vite 6 / GitHub Pages, Naming):**
  Read [references/tooling-and-structure.md](./references/tooling-and-structure.md)
- **Primary-Source Version Traps:**
  See `docs/sources/frontend-stack.md` and `docs/sources/build-and-deploy.md`

## Review Checklist

Before finishing a change, verify:

1. **React 19 & Lucide:** `ref` is passed as a regular prop (no `forwardRef`); icon-only `<button>` elements carry `aria-label` on the button, not the icon.
2. **Zustand 5:** Multi-value selectors use `useShallow` from `zustand/react/shallow` (or atomic selectors); persisted stores define `partialize` and a `fapi_tools:<tool_name>:vN` key.
3. **TypeScript 5.8:** Type-only imports/exports use `import type` / `export type`; no `const enum` or runtime `namespace`.
4. **Tailwind v4:** Custom tokens live in `@theme` inside `src/styles/index.css`; `@custom-variant dark (&:where(.dark, .dark *));` remains intact.
5. **Tooling & Hosting:** Node built-ins in `tests/` and `.agents/hooks/` use `node:`; static assets use relative `./` paths or `import.meta.env.BASE_URL`.
6. **Verification:** Run `npm run verify` (or `npm run verify:fast` during iteration).
