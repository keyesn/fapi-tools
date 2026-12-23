---
name: new-feature-spec
description: >-
  Workflow and template for writing a concise feature or tool specification in
  docs/specs/<slug>.md before implementing a new tool or major feature in
  fapi-tools.
---

# Create a Feature Spec (`docs/specs/`)

Use this workflow before implementing a new tool or non-trivial feature in `fapi-tools`.

## 1. Check Existing Specs

- Read `docs/specs/README.md` and check existing files in `docs/specs/` to avoid duplicating planned work.

## 2. Create `docs/specs/<kebab-case-slug>.md`

Keep the spec concise (1–2 pages max) and cover:

1. **Problem & Goal:** What FAPI player pain point or calculation this solves.
2. **Scope & Non-Goals:** Explicit boundaries of what is in v1 vs. deferred.
3. **Save / Data Contract:** Which fields from `fapi-save.txt` (via `useSaveStore`) or `src/data/` are needed, and any `BigNum` precision considerations.
4. **Architecture & Files:** Planned vertical slice under `src/tools/<id>/` (or changes to `src/core/`, `src/data/`, `src/components/`).
5. **Verification Criteria:** Concrete unit tests, edge cases, and UI checks that define "done".

## 3. Review Before Coding

- Present the spec to the user and resolve any open questions before writing implementation code.
- Once implemented, update the spec's status header (`Draft` -> `Implemented`) or archive/remove superseded notes.
