# Build, Tooling & Deployment

Non-obvious, version-specific behavior and traps for testing, linting, bundling, and GitHub Pages deployment.

## Vitest `restoreMocks: true` races with `test.concurrent`

- **source:** [Vitest Config Reference — `restoreMocks`](https://vitest.dev/config/#restoremocks)
- **tags:** `official docs`
- **scope:** `vitest@^3.0.0`
- **added:** 2026-12-23
- **last-checked:** 2026-12-23 — unchanged
- **excerpt:**
  - Setting `restoreMocks: true` automatically calls `vi.restoreAllMocks()` before every test to reset `vi.spyOn` spies back to their original implementations. Avoid combining global `restoreMocks: true` with `test.concurrent`, because a finishing concurrent test can restore spies still in use by a sibling test running in parallel.

## GitHub Pages deployment workflows should set `concurrency.cancel-in-progress: false`

- **source:** [GitHub Actions Starter Workflows — Pages (`actions/starter-workflows`)](https://github.com/actions/starter-workflows/tree/main/pages)
- **tags:** `official docs`
- **scope:** GitHub Actions + `actions/deploy-pages@v4`
- **added:** 2026-12-23
- **last-checked:** 2026-12-23 — unchanged
- **excerpt:**
  - Official GitHub Pages starter workflows configure `concurrency: { group: "pages", cancel-in-progress: false }` so an active production deployment finishes cleanly while the latest push waits in the pending queue (unlike PR CI workflows, where `cancel-in-progress: true` safely cancels stale test runs).
