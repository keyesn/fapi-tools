import { describe, expect, it } from 'vitest';
import {
  createDefaultFrySplitterState,
  parseLegacyFrySplitterPayload,
} from '../../../../src/tools/fry-splitter/store/migrateLegacy';

describe('Legacy localStorage migration', () => {
  it('migrates v2_0 state including levels, customFormulas, and costOverrides', () => {
    const raw = JSON.stringify({
      availableFriesStr: '5.5e22',
      strategy: 'farm',
      uniqueCapPct: 15,
      levels: { reg_fries_mult: 120 },
      customFormulas: { reg_fries_mult: { weightOverride: 3.0 } },
      costOverrides: { reg_fries_mult: '1e21' },
    });

    const migrated = parseLegacyFrySplitterPayload(raw, true);
    expect(migrated.availableFriesStr).toBe('5.5e22');
    expect(migrated.strategy).toBe('farm');
    expect(migrated.uniqueCapPct).toBe(15);
    expect(migrated.levels.reg_fries_mult).toBe(120);
    expect(migrated.customFormulas.reg_fries_mult?.weightOverride).toBe(3.0);
    expect(migrated.costOverrides.reg_fries_mult).toBe('1e21');
  });

  it('drops stale v1_8 customFormulas and costOverrides while preserving levels', () => {
    const raw = JSON.stringify({
      availableFriesStr: '1e15',
      levels: { reg_fries_mult: 80 },
      costOverrides: { reg_fries_mult: '1e12' },
    });

    const migrated = parseLegacyFrySplitterPayload(raw, false);
    expect(migrated.levels.reg_fries_mult).toBe(80);
    expect(migrated.costOverrides).toEqual({});
  });

  it('falls back to defaults on invalid JSON', () => {
    const migrated = parseLegacyFrySplitterPayload('{broken', true);
    expect(migrated.availableFriesStr).toBe(createDefaultFrySplitterState().availableFriesStr);
  });
});
