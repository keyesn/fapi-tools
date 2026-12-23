import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BigNum } from '../../../../src/core/bignum/bigNum';
import { decodeSaveBytesPipeline } from '../../../../src/core/save/decoder';
import { autoSelectSaveMappings, scanSaveObject } from '../../../../src/core/save/scanner';
import { computeAllocationPlan } from '../../../../src/tools/fry-splitter/engine/optimizer';
import { extractFrySplitterFromSave } from '../../../../src/tools/fry-splitter/engine/saveExtractor';
import { createDefaultFrySplitterState } from '../../../../src/tools/fry-splitter/store/migrateLegacy';

describe('Save extractor & real save parity', () => {
  it('extracts levels, available fries, and scales existing cost overrides when level increases', async () => {
    const raw = JSON.stringify({
      FrenchFriesCurrent: '5e20',
      FrenchFriesTotal: '9e20',
      FarmingPrestigeDone: 20,
      FarmingShopFriesEarning: 100,
      FarmingShopPlantHealthyPotatoEarning: 213,
      FarmingShopPlantManualHarvestFormula: 166,
      PlantManualHarvestBonus: { mantissa: 1.4, exponent: 0 },
      FarmingShopUniqueFries: [1, 1, 1, 1, 1, 1, 1, 0],
    });
    const decoded = await decodeSaveBytesPipeline(new TextEncoder().encode(raw));
    const scan = scanSaveObject(decoded.rootObj);
    const mapping = autoSelectSaveMappings(scan);

    const base = createDefaultFrySplitterState();
    base.levels.reg_fries_mult = 97;
    base.costOverrides.reg_fries_mult = '1e18';

    const res = extractFrySplitterFromSave(
      {
        ...decoded,
        scan,
        mapping,
        sourceLabel: 'synthetic',
        byteLength: raw.length,
        importedAt: Date.now(),
      },
      base,
    );

    expect(res.availableFriesStr).toBe('5.00e20');
    expect(res.patch.levels?.reg_fries_mult).toBe(100);
    expect(res.patch.levels?.reg_plant_healthy_potato).toBe(213);
    expect(res.patch.levels?.reg_manual_harvest_formula).toBe(166);
    expect(res.patch.liveBonuses?.reg_manual_harvest_formula).toBe('1.40');
    expect(res.patch.levels?.uniq_global_fries).toBe(7);
    expect(res.patch.saveMeta?.farmingPrestiges).toBe(20);
    expect(res.scaledOverrides).toBe(1);
    expect(res.patch.costOverrides?.reg_fries_mult).toBeDefined();
  });

  it('decodes and plans cleanly against local fapi-save.txt when present', async () => {
    const savePath = resolve(process.cwd(), 'fapi-save.txt');
    if (!existsSync(savePath)) return;

    const bytes = new Uint8Array(readFileSync(savePath));
    const decoded = await decodeSaveBytesPipeline(bytes);
    const scan = scanSaveObject(decoded.rootObj);
    const mapping = autoSelectSaveMappings(scan);

    const base = createDefaultFrySplitterState();
    const res = extractFrySplitterFromSave(
      {
        ...decoded,
        scan,
        mapping,
        sourceLabel: 'fapi-save.txt',
        byteLength: bytes.length,
        importedAt: Date.now(),
      },
      base,
    );

    expect(res.updatedCount).toBeGreaterThan(5);
    const merged = { ...base, ...res.patch };
    const plan = computeAllocationPlan(merged);
    expect(BigNum.gte(plan.remaining, BigNum.ZERO)).toBe(true);
    expect(BigNum.lte(BigNum.add(plan.spentRegular, plan.spentUnique), plan.totalFries)).toBe(true);
  });
});
