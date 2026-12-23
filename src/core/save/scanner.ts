import { BigNum, type BigNumValue } from '../bignum/bigNum';
import { DEFAULT_UPGRADES } from '../../data/upgrades';
import type {
  FryCandidate,
  RawSaveObject,
  SaveFieldMapping,
  SaveScanResult,
  UpgradeSource,
  UpgradeSourceEntry,
} from './types';

export function tryParseBigNumValue(val: unknown): BigNumValue | null {
  if (val === null || val === undefined) return null;
  if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
    return BigNum.fromNumber(val);
  }
  if (typeof val === 'string') {
    const s = val.trim();
    if (/^[+-]?\d*\.?\d+(?:e[+-]?\d+)?$/i.test(s)) {
      return BigNum.parse(s);
    }
  }
  if (typeof val === 'object' && !Array.isArray(val)) {
    const rec = val as Record<string, unknown>;
    if ('m' in rec && 'e' in rec) return BigNum.normalize(Number(rec.m), Number(rec.e));
    if ('mantissa' in rec && 'exponent' in rec) {
      return BigNum.normalize(Number(rec.mantissa), Number(rec.exponent));
    }
    if ('Mantissa' in rec && 'Exponent' in rec) {
      return BigNum.normalize(Number(rec.Mantissa), Number(rec.Exponent));
    }
  }
  return null;
}

export function scanSaveObject(rootObj: RawSaveObject): SaveScanResult {
  const fryCandidates: FryCandidate[] = [];
  const upgradeSources: UpgradeSource[] = [];
  const visited = new Set<object>();

  // Native FAPI top-level detector (GameVersion 10562+)
  const fapiRegEntries: UpgradeSourceEntry[] = [];
  const fapiUniqEntries: UpgradeSourceEntry[] = [];

  for (const [k, v] of Object.entries(rootObj)) {
    if (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < 1_000_000) {
      if (
        /^FarmingShop(Fries|AutoPlot|KeepPlot|PlantHealthyPotatoEarning|PlantManualHarvestFormula)/i.test(
          k,
        )
      ) {
        fapiRegEntries.push({ key: k, label: `${k} = ${v}`, level: v });
      }
    } else if (Array.isArray(v) && /^FarmingShopUnique/i.test(k)) {
      const boughtCount = v.filter((x) => typeof x === 'number' && x > 0).length;
      fapiUniqEntries.push({
        key: k,
        label: `${k} = ${boughtCount}/${v.length}`,
        level: boughtCount,
      });
    }
  }

  if (fapiRegEntries.length > 0) {
    upgradeSources.push({
      path: 'FAPI.FrenchFryCorner (Top-Level Keys)',
      kind: 'fapi_regular',
      entries: fapiRegEntries,
    });
  }
  if (fapiUniqEntries.length > 0) {
    upgradeSources.push({
      path: 'FAPI.UniqueFryCorner (Tier Counts)',
      kind: 'fapi_unique',
      entries: fapiUniqEntries,
    });
  }

  function walk(node: unknown, path: string, depth: number): void {
    if (!node || typeof node !== 'object' || depth > 7 || visited.has(node)) return;
    visited.add(node);

    if (Array.isArray(node)) {
      if (node.length >= 3 && node.length <= 150) {
        const entries: UpgradeSourceEntry[] = [];
        let validNums = 0;
        node.forEach((item, idx) => {
          let lvl: number | null = null;
          if (typeof item === 'number' && Number.isFinite(item) && item >= 0 && item < 1_000_000) {
            lvl = Math.floor(item);
          } else if (item && typeof item === 'object') {
            const rec = item as Record<string, unknown>;
            const rawLvl = rec.level ?? rec.Level ?? rec.lvl ?? rec.Lvl ?? rec.rank ?? rec.count;
            if (typeof rawLvl === 'number' && Number.isFinite(rawLvl)) {
              lvl = Math.floor(rawLvl);
            }
          }
          if (lvl !== null) {
            validNums++;
            entries.push({ key: String(idx), label: `[${idx}] = ${lvl}`, level: lvl });
          }
        });
        if (validNums >= 3) {
          upgradeSources.push({ path: path || 'root[]', kind: 'array', entries });
        }
      }
      node.forEach((item, idx) => {
        if (item && typeof item === 'object') walk(item, `${path}[${idx}]`, depth + 1);
      });
      return;
    }

    const objEntries: UpgradeSourceEntry[] = [];
    for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
      const childPath = path ? `${path}.${k}` : k;
      const lowKey = k.toLowerCase();

      const bn = tryParseBigNumValue(v);
      if (bn !== null) {
        if (lowKey.includes('fry') || lowKey.includes('fries') || lowKey.includes('farm')) {
          fryCandidates.push({ path: childPath, key: k, bn });
        }
        if (typeof v === 'number' && v >= 0 && v < 1_000_000 && Number.isInteger(v)) {
          objEntries.push({ key: k, label: `${k} = ${v}`, level: v });
        }
      }

      if (v && typeof v === 'object') {
        walk(v, childPath, depth + 1);
      } else if (
        typeof v === 'string' &&
        v.length > 2 &&
        (v.trim().startsWith('{') || v.trim().startsWith('['))
      ) {
        try {
          const subParsed: unknown = JSON.parse(v);
          walk(subParsed, childPath, depth + 1);
        } catch {
          // ignore non-JSON string
        }
      }
    }

    if (
      objEntries.length >= 3 &&
      (path.toLowerCase().includes('fry') ||
        path.toLowerCase().includes('fries') ||
        path.toLowerCase().includes('farm'))
    ) {
      upgradeSources.push({ path: path || 'root', kind: 'object', entries: objEntries });
    }
  }

  walk(rootObj, '', 0);

  fryCandidates.sort((a, b) => {
    const score = (c: FryCandidate): number => {
      const p = c.path.toLowerCase();
      if (p === 'frenchfriescurrent') return 100;
      if (p === 'frenchfriestotal') return 95;
      let s = 0;
      if (p.includes('frenchfries')) s += 20;
      if (p.includes('fries') || p.includes('fry')) s += 10;
      if (p.includes('current') || p.includes('cur')) s += 8;
      if (p.includes('total')) s += 5;
      if (p.includes('shop') || p.includes('bonus') || p.includes('unlock') || p.includes('lb')) {
        s -= 15;
      }
      return s;
    };
    return score(b) - score(a);
  });

  return { fryCandidates, upgradeSources };
}

export function autoSelectSaveMappings(
  scan: SaveScanResult,
  preferredMapping: SaveFieldMapping | null = null,
): SaveFieldMapping {
  if (preferredMapping) {
    const hasAvail =
      !preferredMapping.availFryPath ||
      scan.fryCandidates.some((c) => c.path === preferredMapping.availFryPath);
    const hasReg =
      !preferredMapping.regSourcePath ||
      scan.upgradeSources.some((s) => s.path === preferredMapping.regSourcePath);
    const hasUniq =
      !preferredMapping.uniqSourcePath ||
      scan.upgradeSources.some((s) => s.path === preferredMapping.uniqSourcePath);
    if (hasAvail && (hasReg || hasUniq)) {
      const cloned = structuredClone(preferredMapping);
      for (const upg of DEFAULT_UPGRADES) {
        if (cloned.upgradeKeyMap[upg.id]) continue;
        const srcPath = upg.shop === 'unique' ? cloned.uniqSourcePath : cloned.regSourcePath;
        const src = scan.upgradeSources.find((s) => s.path === srcPath);
        if (!src) continue;
        let matched = upg.saveKey ? src.entries.find((e) => e.key === upg.saveKey) : undefined;
        if (!matched && upg.saveKeys.length > 0) {
          matched = src.entries.find((e) => {
            const lk = e.key.toLowerCase().replace(/[^a-z0-9]/g, '');
            return upg.saveKeys.some((sk) => lk.includes(sk));
          });
        }
        if (matched) {
          cloned.upgradeKeyMap[upg.id] = matched.key;
        }
      }
      return cloned;
    }
  }

  let availFryPath = '';
  let totalFryPath = '';

  if (scan.fryCandidates.some((c) => c.path === 'FrenchFriesCurrent')) {
    availFryPath = 'FrenchFriesCurrent';
  }
  if (scan.fryCandidates.some((c) => c.path === 'FrenchFriesTotal')) {
    totalFryPath = 'FrenchFriesTotal';
  }

  for (const c of scan.fryCandidates) {
    const lp = c.path.toLowerCase();
    if (!totalFryPath && lp.includes('total') && (lp.includes('fry') || lp.includes('fries'))) {
      totalFryPath = c.path;
    } else if (
      !availFryPath &&
      (lp.includes('fry') || lp.includes('fries')) &&
      !lp.includes('level') &&
      !lp.includes('upg') &&
      !lp.includes('shop') &&
      !lp.includes('bonus')
    ) {
      availFryPath = c.path;
    }
  }
  if (!availFryPath && scan.fryCandidates[0]) availFryPath = scan.fryCandidates[0].path;
  if (!totalFryPath && scan.fryCandidates[1]) totalFryPath = scan.fryCandidates[1].path;

  let regSourcePath = '';
  let uniqSourcePath = '';

  const fapiRegSrc = scan.upgradeSources.find((s) => s.kind === 'fapi_regular');
  const fapiUniqSrc = scan.upgradeSources.find((s) => s.kind === 'fapi_unique');
  if (fapiRegSrc) regSourcePath = fapiRegSrc.path;
  if (fapiUniqSrc) uniqSourcePath = fapiUniqSrc.path;

  for (const s of scan.upgradeSources) {
    const lp = s.path.toLowerCase();
    if (!uniqSourcePath && lp.includes('unique') && (lp.includes('fry') || lp.includes('fries'))) {
      uniqSourcePath = s.path;
    } else if (
      !regSourcePath &&
      (lp.includes('fry') || lp.includes('fries') || lp.includes('farm'))
    ) {
      regSourcePath = s.path;
    }
  }
  if (!regSourcePath && scan.upgradeSources[0]) regSourcePath = scan.upgradeSources[0].path;
  if (!uniqSourcePath && scan.upgradeSources[1]) uniqSourcePath = scan.upgradeSources[1].path;

  const upgradeKeyMap: Record<string, string> = {};
  for (const upg of DEFAULT_UPGRADES) {
    const srcPath = upg.shop === 'unique' ? uniqSourcePath : regSourcePath;
    const src = scan.upgradeSources.find((s) => s.path === srcPath);
    if (!src) continue;

    let matched = upg.saveKey ? src.entries.find((e) => e.key === upg.saveKey) : undefined;
    if (!matched && upg.saveKeys.length > 0) {
      matched = src.entries.find((e) => {
        const lk = e.key.toLowerCase().replace(/[^a-z0-9]/g, '');
        return upg.saveKeys.some((sk) => lk.includes(sk));
      });
    }
    if (matched) {
      upgradeKeyMap[upg.id] = matched.key;
    }
  }

  return { availFryPath, totalFryPath, regSourcePath, uniqSourcePath, upgradeKeyMap };
}
