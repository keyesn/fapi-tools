---
name: update-game-data
description: >-
  Playbook for updating FAPI game tables, formulas, upgrades, and the 133-card
  Unique Main Game catalog when a new FAPI game patch is released.
---

# Update FAPI Game Data

Follow this procedure whenever updating `src/data/` for a new Farmers Against Potatoes Idle patch.

## 1. Update Version Metadata

- Edit `src/data/version.ts`:
  - Bump `GAME_DATA_VERSION` (e.g., `'v10563'`).
  - Update `GAME_DATA_SOURCE` with the exact patch/source reference.

## 2. Update Game Tables & Formulas

- **`src/data/formulas.ts`**: Update exact super-exponential formula parameters, default bought arrays, or constants.
- **`src/data/upgrades.ts`**: Update upgrade definitions, max levels, discrete cost tables (`costTable`), and tier bonuses (`tierBonuses`).
  - Ensure every upgrade `id` is unique.
  - Ensure `costTable.length === maxLevel` (when present) and `tierBonuses.length === costTable.length`.
  - Keep all large cost strings parseable by `BigNum.parse()`.
- **`src/data/mainGameCards.ts`**: Update the Unique Main Game card catalog (`UNIQUE_MAIN_GAME_CATALOG`) and `MAIN_GAME_TYPES`.
  - Maintain sequential 0-based `index` values.
  - Ensure every card references a defined `MAIN_GAME_TYPES` entry and has a positive `costBn`.
  - Keep `FAPI_EXACT_DATA.mainGameDefaultBought.length` in sync with `UNIQUE_MAIN_GAME_CATALOG.length`.

## 3. Check Downstream Impacts

- Review `src/tools/fry-splitter/engine/` (and any other tool engines referencing `src/data/`) for hardcoded card counts or upgrade IDs.
- Update `tests/data/data.test.ts` only if the total card count intentionally changed in the FAPI patch.

## 4. Verify

Run the full verification suite:

```bash
npm run verify
```

Confirm `tests/data/data.test.ts`, optimizer tests, and architectural boundary tests all pass.
