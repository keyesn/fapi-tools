import { describe, expect, it } from 'vitest';
import { BigNum } from '../../src/core/bignum/bigNum';
import { FAPI_EXACT_DATA } from '../../src/data/formulas';
import { MAIN_GAME_TYPES, UNIQUE_MAIN_GAME_CATALOG } from '../../src/data/mainGameCards';
import {
  FAPI_CLASSES,
  MAX_TALENT_POINTS_PER_CLASS,
  TALENT_NODES,
  TALENT_NODE_BY_ID,
} from '../../src/data/talentTree';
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

  it('has 462 Main Class Talent Tree nodes with valid tiers, prereqs, and class totals', () => {
    expect(TALENT_NODES).toHaveLength(462);
    expect(TALENT_NODE_BY_ID.size).toBe(462);

    const small = TALENT_NODES.filter((n) => n.tier === 'small');
    const big = TALENT_NODES.filter((n) => n.tier === 'big');
    const giant = TALENT_NODES.filter((n) => n.tier === 'giant');
    expect(small).toHaveLength(342);
    expect(big).toHaveLength(84);
    expect(giant).toHaveLength(36);

    for (const node of TALENT_NODES) {
      expect(node.cost).toBeGreaterThan(0);
      expect(node.bonuses.length).toBeGreaterThan(0);
      for (const p of node.prereqs) {
        expect(TALENT_NODE_BY_ID.has(p)).toBe(true);
      }
    }

    // Each class has 452 eligible nodes totaling exactly 3,720 points
    for (const cls of FAPI_CLASSES) {
      expect(cls.startNodeIds).toHaveLength(2);
      for (const s of cls.startNodeIds) {
        expect(TALENT_NODE_BY_ID.has(s)).toBe(true);
      }
      const eligible = TALENT_NODES.filter(
        (n) => n.classExclusive === null || n.classExclusive === cls.id,
      );
      expect(eligible).toHaveLength(452);
      expect(eligible.reduce((sum, n) => sum + n.cost, 0)).toBe(MAX_TALENT_POINTS_PER_CLASS);
    }
  });
});
