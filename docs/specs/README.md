# Feature & Tool Specifications

Lightweight design specs for planned tools and major features in `fapi-tools`. Keep each spec concise (1–2 pages) and name files using kebab-case (e.g., `docs/specs/expedition-planner.md`).

## Spec Template

```markdown
# <Feature / Tool Name>

- **Status:** Draft | Approved | Implemented
- **Target Path:** `src/tools/<tool-id>/` (or affected modules)

## 1. Problem & Goal

What FAPI player problem or calculation does this solve?

## 2. Scope & Non-Goals

- **In scope (v1):** ...
- **Out of scope / deferred:** ...

## 3. Save & Data Contract

- Fields read from `fapi-save.txt` (via `useSaveStore`)
- Tables/formulas from `src/data/`
- `BigNum` precision requirements

## 4. Architecture & Files

- Planned files under `src/tools/<tool-id>/` (`types.ts`, `engine/`, `store/`, `components/`)
- Storage key (`fapi_tools:<tool_name>:v1`)
- Registry entry in `src/tools/registry.ts`

## 5. Verification Criteria

- Unit tests (`tests/tools/<tool-id>/`)
- Edge cases & manual UI checks
```
