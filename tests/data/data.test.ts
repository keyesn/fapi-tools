import { describe, expect, it } from 'vitest';
import { BigNum } from '../../src/core/bignum/bigNum';
import { FAPI_EXACT_DATA } from '../../src/data/formulas';
import { MAIN_GAME_TYPES, UNIQUE_MAIN_GAME_CATALOG } from '../../src/data/mainGameCards';
import { DEFAULT_UPGRADES } from '../../src/data/upgrades';

describe('FAPI game data integrity', () => {
  it('has 133 sequential Unique Main Game cards with valid costs and known types', () => {
    expect(UNIQUE_MAIN_GAME_CATALOG).toHaveLength(133);
    expect(FAPI_EXACT_DATA.mainGameDefaultBought).toHaveLength(133);

    UNIQUE_MAIN_GAME_CATALOG.forEach((card, idx) => {
      expect(card.index).toBe(idx);
      expect(MAIN_GAME_TYPES[card.type]).toBeDefined();
      expect(BigNum.gt(card.costBn, BigNum.ZERO)).toBe(true);
    });
  });

  it('has unique upgrade IDs and consistent cost/bonus table lengths', () => {
    expect(DEFAULT_UPGRADES.filter((u) => u.shop === 'regular')).toHaveLength(10);
    const ids = new Set<string>();
    for (const upg of DEFAULT_UPGRADES) {
      expect(ids.has(upg.id)).toBe(false);
      ids.add(upg.id);

      if (upg.costTable) {
        expect(upg.costTable.length).toBe(upg.maxLevel);
        for (const c of upg.costTable) {
          const parsed = BigNum.parse(c);
          expect(Number.isFinite(parsed.m)).toBe(true);
          expect(Number.isFinite(parsed.e)).toBe(true);
        }
      }
      if (upg.tierBonuses && upg.costTable) {
        expect(upg.tierBonuses.length).toBe(upg.costTable.length);
      }
    }
  });
});
