# External Sources Catalogue

Topic-organized catalogue of external documentation, pinned library code, web standards, issue threads, and FAPI game/community references that agent sessions in `fapi-tools` have read and relied upon.

## Purpose & Inclusion Bar

- **Read before searching:** When researching a non-obvious external API, browser quirk, tooling behavior, or FAPI mechanic, check the relevant topic file here before running web searches.
- **Record load-bearing & non-obvious findings only:** Log sources that establish FAPI game formulas/save-format behavior, browser API quirks (e.g., File System Access API, IndexedDB), library edge cases/workarounds, GitHub issue threads, version gotchas, or confirmed documentation gaps. Skip routine framework syntax/API lookups.
- **One-way citations:** ADRs (`docs/adr/`), specs (`docs/specs/`), and code comments may cite `docs/sources/<topic>.md`, but source entries do **not** maintain `used-by` backlinks.

## Topic Index

| Topic File                                   | Scope / Covers                                                                                                | Last Updated |
| :------------------------------------------- | :------------------------------------------------------------------------------------------------------------ | :----------- |
| [build-and-deploy.md](./build-and-deploy.md) | Vitest 3 `restoreMocks` + `test.concurrent` race, GitHub Pages `cancel-in-progress: false`                    | 2026-12-23   |
| [fapi-mechanics.md](./fapi-mechanics.md)     | FAPI `fapi-save.txt` encoding/checksum, `FarmingShop` IL formulas & schema quirks, community docs gap         | 2026-12-23   |
| [frontend-stack.md](./frontend-stack.md)     | Zustand v5 `useShallow` infinite-loop trap, Tailwind v4 `@custom-variant dark`, TS 5.8 `verbatimModuleSyntax` | 2026-12-23   |
| [web-apis.md](./web-apis.md)                 | Web Streams `DecompressionStream` backpressure deadlock                                                       | 2026-12-23   |

### Suggested Topic Buckets

Prefer adding to an existing topic file over creating narrow single-purpose files. When creating a new file, use kebab-case and consider these broad buckets first:

- `fapi-mechanics.md` — FAPI game formulas, save-file encoding/fields, patch notes, community wiki/tool references
- `web-apis.md` — Browser platform APIs (File System Access API, IndexedDB, CompressionStream, browser compatibility quirks)
- `frontend-stack.md` — Non-obvious React, Vite, Tailwind CSS, Zustand, React Router, TypeScript, or Vitest edge cases
- `build-and-deploy.md` — GitHub Pages, GitHub Actions, ESLint/Prettier, bundler/static-hosting constraints

## Entry Format

Group entries under `## <Short Claim or Subtopic Title>` inside `docs/sources/<kebab-case-topic>.md`:

```markdown
## <Short Claim or Subtopic Title>

- **source:** [Page Title](https://example.com) | `owner/repo` `path/to/file.ts:10-25` @ `<commit-sha>` | `package@version` `path/to/file.js:10-25`
- **tags:** `official docs` · `library code` · `web standard / MDN` · `game data / community` · `issue/PR` · `spec` · `blog / article` · `other`
- **scope:** _(optional)_ Version, browser, OS, or FAPI patch applicability (e.g., `Chromium-only`, `Tailwind CSS v4`, `FAPI v2.x`)
- **added:** YYYY-MM-DD
- **last-checked:** YYYY-MM-DD — unchanged _(required for unpinned live URLs; omit or write `pinned` for commit/version pins)_
- **excerpt:**
  - "Exact quote from the source." _(One line of context if needed; note if translated.)_
```

## Rules

1. **Quote verbatim, and quote minimally:** Copy only the exact sentence(s) or snippet needed to support the claim in the heading. Pin repository or package code to a commit SHA or exact version with line numbers.
2. **State applicability explicitly:** Note browser, OS, major version, or FAPI patch scope when the claim is not universal.
3. **Track freshness on live URLs:** Before relying on an unpinned live URL whose `last-checked` (or `added`) date is older than **6 months**, re-verify it and update `last-checked`. Commit-pinned or version-pinned code excerpts do not expire unless the repo upgrades that dependency.
4. **Resolve conflicts in favor of live reality:** If a catalogued excerpt contradicts verified local code/runtime behavior or a fresher primary source, trust verified reality—keep the old quote marked `*(Superseded YYYY-MM-DD)*`, append the new verbatim quote below it, update `last-checked`, and flag the discrepancy to the user.
5. **Record negative findings:** When an official source does _not_ document a behavior, record that explicitly (e.g., `"No current MDN or WICG spec section defines this behavior as of YYYY-MM-DD"`).
6. **Prefer primary sources:** Prefer official docs, specs, and pinned library source code over blogs or forum posts. When citing a blog, issue, or community wiki, tag it clearly and include its publication/edit date.
