---
name: manage-sources
description: >-
  Workflow for consulting, updating, and auditing the external sources catalogue
  in docs/sources/ when researching external docs, library code, web APIs,
  GitHub issues, or FAPI game mechanics.
---

# External Sources Catalogue (`docs/sources/`)

Use this workflow whenever a task requires external research (official docs, pinned library source code, MDN/specs, GitHub issues/PRs, or FAPI game/community data) that informs a design decision, workaround, or non-obvious behavior.

## 1. Query: Check Existing Sources First

1. Read `docs/sources/README.md` to see existing topic files.
2. If a matching `docs/sources/<topic>.md` exists, read it before running web searches.
3. For any **unpinned live URL** entry whose `last-checked` (or `added`) date is older than 6 months and on which your decision depends:
   - Re-check the live page.
   - If unchanged, update `last-checked: YYYY-MM-DD — unchanged`.
   - If changed, keep the previous excerpt marked `*(Superseded YYYY-MM-DD)*`, append the updated verbatim quote, and note the change in `last-checked`.
4. **Conflict resolution:** If a catalogued excerpt contradicts verified local code/runtime behavior or a fresher primary source, trust verified reality—mark the old excerpt `*(Superseded YYYY-MM-DD)*`, append the updated quote, and flag the conflict to the user.

## 2. Ingest: Record Load-Bearing Findings

- **Record** only load-bearing, non-obvious findings: FAPI game formulas or save-format details, browser API quirks, library edge cases/workarounds, GitHub issue threads, version gotchas, or confirmed documentation gaps.
- **Skip** routine framework syntax/API lookups or facts already obvious from local TypeScript types.
- Pick an existing topic file in `docs/sources/` (or create a new kebab-case file following the suggested buckets in `docs/sources/README.md`).
- Follow the entry format and rules in `docs/sources/README.md`:
  - Heading states the claim; `excerpt` holds verbatim quote(s) + optional one-line context.
  - Pin code/config to a commit SHA or exact `package@version` with line numbers.
  - Include `last-checked` for unpinned live URLs; omit (or write `pinned`) for commit/version pins.
  - Do not add `used-by` backlinks; cite `docs/sources/<topic>.md` one-way from ADRs, specs, or code comments.
- Update the **Topic Index** table in `docs/sources/README.md` whenever you add a topic file or change its `Last Updated` date.

## 3. Audit / Lint (On-Demand Only)

Run only when the user explicitly asks to audit or lint `docs/sources/` (never automatically during unrelated tasks):

1. Verify every `.md` file in `docs/sources/` (except `README.md`) is listed in the **Topic Index** with an accurate `Last Updated` date.
2. Identify unpinned live URL entries whose `last-checked` (or `added`) date is older than 6 months and report them (or re-verify if requested).
3. Flag overlapping/fragmented topic files or duplicate entries that should be consolidated, and confirm changes with the user before merging.
