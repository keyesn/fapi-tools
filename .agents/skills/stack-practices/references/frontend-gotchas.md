# Frontend Stack Gotchas (`fapi-tools`)

Version-specific Do / Don't patterns for the pinned frontend dependencies in `package.json`.

## React 19 (`ref` as a Regular Prop)

`forwardRef` is deprecated in React 19 and banned by ESLint in this repo. Accept `ref` directly in props using `Ref<T>` or `ComponentProps<'element'>`.

```tsx
import type { ComponentProps, Ref } from 'react';

// Do: accept ref directly (ComponentProps<'button'> already includes ref)
type ActionButtonProps = ComponentProps<'button'> & { variant?: 'primary' | 'ghost' };
export function ActionButton({ variant = 'primary', ref, ...props }: ActionButtonProps) {
  return <button ref={ref} data-variant={variant} {...props} />;
}

// Do: use Ref<T> (supports callback refs + ref objects), not RefObject<T>
type InputProps = { value: string; ref?: Ref<HTMLInputElement> };
```

## Zustand 5 (`useShallow` & `persist`)

Zustand v5 uses React's `useSyncExternalStore`. Returning a fresh `{}` or `[]` from a selector triggers an infinite re-render loop.

```tsx
import { useShallow } from 'zustand/react/shallow';

// Don't: creates a new object reference every render -> infinite loop in v5
const { a, b } = useMyStore((s) => ({ a: s.a, b: s.b }));

// Do: prefer atomic primitive selectors
const a = useMyStore((s) => s.a);

// Do: wrap multi-value object/array selectors with useShallow
const { a, b } = useMyStore(useShallow((s) => ({ a: s.a, b: s.b })));
```

For `persist` stores:

- Always namespace keys with `fapi_tools:<tool_name>:v1`.
- Use `partialize` to persist only durable state (never transient UI flags or action functions).

## Tailwind CSS v4 (CSS-First `@theme` & Dark Mode)

- Tailwind v4 defaults `dark:` to `@media (prefers-color-scheme: dark)`. `src/styles/index.css` declares `@custom-variant dark (&:where(.dark, .dark *));` so `<html class="dark">` drives `dark:` with zero selector specificity.
- Define custom theme tokens (colors, fonts) inside `@theme { ... }` in `src/styles/index.css`; do not add a legacy `tailwind.config.js`.

## TypeScript 5.8 (`verbatimModuleSyntax` + `bundler`)

- `verbatimModuleSyntax: true` disables heuristic import elision. Always annotate type-only imports/exports with `import type` / `export type` (or inline `import { type Foo, bar }`).
- Avoid `const enum` and runtime `namespace` — they break single-file transpilation (Vite/esbuild). Use `as const` objects or string literal unions instead.

## React Router 7 (`HashRouter` & Lazy Named Exports)

- Preserve `HashRouter` in `src/App.tsx` for GitHub Pages static hosting (no server-side history fallback).
- Import DOM components (`HashRouter`, `Route`, `Routes`, `NavLink`, `Navigate`) from `react-router-dom`.
- Keep dynamic `import()` paths in `src/tools/registry.ts` statically analyzable and adapt named page exports via `.then((m) => ({ default: m.MyToolPage }))`.

## Lucide React 0.5x (Tree-Shaking & Icon Accessibility)

- Use named imports (`import { Upload, RefreshCw } from 'lucide-react';`) so Vite tree-shakes unused icons.
- Lucide icons ship with `aria-hidden="true"` by default. For icon-only buttons, put `aria-label` on the `<button>`, **not** on the icon:

```tsx
// Don't
<button><RefreshCw aria-label="Refresh save" /></button>

// Do
<button type="button" aria-label="Refresh save"><RefreshCw /></button>
```
