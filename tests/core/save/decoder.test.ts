import { describe, expect, it } from 'vitest';
import { decodeSaveBytesPipeline } from '../../../src/core/save/decoder';
import { autoSelectSaveMappings, scanSaveObject } from '../../../src/core/save/scanner';

describe('Save decoder & scanner pipeline', () => {
  it('decodes plain JSON with trailing FAPI checksum', async () => {
    const payload = JSON.stringify({
      FrenchFriesCurrent: '2.17e19',
      FrenchFriesTotal: '2.75e19',
      FarmingShopFriesEarning: 97,
      FarmingShopUniqueFries: [1, 1, 1, 1, 1, 1, 0, 0],
    });
    const withChecksum = `${payload}A1B2C3D4E5F6G7H8I9J0K1L2M3N4O5P6Q7R8S9T0U1V2`;
    const bytes = new TextEncoder().encode(withChecksum);

    const decoded = await decodeSaveBytesPipeline(bytes);
    expect(decoded.rootObj.FrenchFriesCurrent).toBe('2.17e19');
    expect(decoded.formatSummary).toContain('checksum');

    const scan = scanSaveObject(decoded.rootObj);
    const mapping = autoSelectSaveMappings(scan);
    expect(mapping.availFryPath).toBe('FrenchFriesCurrent');
    expect(mapping.totalFryPath).toBe('FrenchFriesTotal');
    expect(mapping.upgradeKeyMap.reg_fries_mult).toBe('FarmingShopFriesEarning');
    expect(mapping.upgradeKeyMap.uniq_global_fries).toBe('FarmingShopUniqueFries');
  });

  it('decodes Base64-encoded JSON save strings', async () => {
    const json = JSON.stringify({ FrenchFriesCurrent: '1e25', FarmingShopFriesEarning: 120 });
    const b64 = btoa(json);
    const bytes = new TextEncoder().encode(b64);

    const decoded = await decodeSaveBytesPipeline(bytes);
    expect(decoded.rootObj.FarmingShopFriesEarning).toBe(120);
    expect(decoded.formatSummary).toContain('Base64');
  });

  it('rejects unrecognized binary payloads with a clear error', async () => {
    const garbage = new Uint8Array([0x00, 0x01, 0x00, 0x00, 0x00, 0xff, 0xff, 0xff, 0xff]);
    await expect(decodeSaveBytesPipeline(garbage)).rejects.toThrow(/BinaryFormatter/i);
  });
});
