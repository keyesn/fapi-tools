---
id: ADR-0003
status: Accepted
date: 2026-12-23
---

# ADR-0003: Custom Arbitrary-Exponent `BigNum` and IL-Extracted Game Data

## Context

FAPI currencies and upgrade costs routinely exceed IEEE-754 double precision (`~1.8e308`): repeatable Fry upgrades scale past `5.89e1869` (Lv 2000) and `FarmingShopUniqueMainGame` cards reach `1e3125` (`SkullPowderReduction #10`). Additionally, early Fry Splitter prototypes approximated upgrade costs using `baseCost * costMult^L` from community heuristics, which drifted sharply from actual in-game costs at mid/late-game levels because FAPI uses a super-exponential formula and discrete 250-tier tables that are not published on public wikis (see `docs/sources/fapi-mechanics.md`).

## Decision

1. **Zero-Dependency `BigNum` (`src/core/bignum/bigNum.ts`):** Represent large FAPI values as normalized `{ m, e }` (`m * 10^e`) objects rather than plain JS `number` or an external big-number library. Compute high-exponent powers (`powScale`, `fapiPolyPow`) in `log10` space, and drop negligible addends in `add()` when `|e1 - e2| > 15`.
2. **Static IL-Extracted Game Data (`src/data/`):** Source exact upgrade cost formulas (`(c0 + c1*L) * (r0 + r1*L)^L`), max levels, discrete `AutoPlot` / `KeepPlot` tables, Unique Farm multiplier tables, and all 133 `FarmingShopUniqueMainGame` index-to-cost/effect mappings directly from read-only inspection of `Assembly-CSharp.dll`, version-tagged in `src/data/version.ts` (`GAME_DATA_VERSION`). Keep manual `Next Cost` overrides and custom watchlists only as secondary fallbacks.

## Alternatives Considered / Rejected

- **Plain JS `number`:** Rejected because values above `1e308` overflow to `Infinity`.
- **External libraries (`break_infinity.js` / `Decimal.js`):** Rejected because `fapi-tools` only needs basic arithmetic, comparisons, suffix parsing/formatting, and `log10` polynomial powers; a ~200-line pure-TS module avoids dependency churn, handles Unity `BigDouble` `{ mantissa, exponent }` serialization natively, and is trivially unit-tested.
- **Calibrated `baseCost * costMult^L` approximations & manual watchlists:** Rejected because exponential approximations diverge from FAPI's `(c0 + c1*L) * (r0 + r1*L)^L` curve and force players to manually enter dozens of Unique Main Game costs.

## Consequences

- **Positive:** Zero external math dependencies, exact cost predictions across the full game progression (up to `1e3125+`), and deterministic patch updates via `src/data/version.ts` and `tests/data/data.test.ts`.
- **Trade-offs / Negative:** `BigNum.add()` intentionally truncates terms more than 15 orders of magnitude apart (matching IEEE-754 mantissa precision, sufficient for idle-game optimizers); new FAPI patches that alter `FarmingShop` tables require re-extracting updated constants from `Assembly-CSharp.dll`.
