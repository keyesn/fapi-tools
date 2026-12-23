import { FAPI_EXACT_DATA } from '../../../data/formulas';
import { DEFAULT_UPGRADES } from '../../../data/upgrades';
import type { FrySplitterState } from '../types';

export const LEGACY_V2_KEY = 'fapi_fry_splitter_v2_0';
export const LEGACY_V1_8_KEY = 'fapi_fry_splitter_v1_8';

export function createDefaultFrySplitterState(): FrySplitterState {
  const levels: Record<string, number> = {};
  const liveBonuses: Record<string, string> = {};
  for (const u of DEFAULT_UPGRADES) {
    levels[u.id] = u.defaultLevel;
    if (u.defaultBonus) liveBonuses[u.id] = u.defaultBonus;
  }

  return {
    availableFriesStr: '2.17e19',
    strategy: 'balanced',
    uniqueCapPct: 10,
    saveForAscension: true,
    prioritizeAutoPlot: true,
    levels,
    liveBonuses,
    saveMeta: { totalFries: '2.75e19', farmingPrestiges: 16 },
    mainGameBought: [...FAPI_EXACT_DATA.mainGameDefaultBought],
    mainGamePriorities: {},
    mainGameFilter: 'near',
    mainGameSearch: '',
    uniqueWatchlist: [],
    customFormulas: {},
    costOverrides: {},
    savedFieldMapping: null,
  };
}

/**
 * Pure migration helper: parses a legacy v2.0 or v1.8 localStorage JSON payload
 * into the typed FrySplitterState schema.
 */
export function parseLegacyFrySplitterPayload(rawJson: string, isV2: boolean): FrySplitterState {
  const base = createDefaultFrySplitterState();
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object') return base;
    const p = parsed as Record<string, unknown>;

    const levels = {
      ...base.levels,
      ...(p.levels && typeof p.levels === 'object' ? (p.levels as Record<string, number>) : {}),
    };
    const liveBonuses = {
      ...base.liveBonuses,
      ...(p.liveBonuses && typeof p.liveBonuses === 'object'
        ? (p.liveBonuses as Record<string, string>)
        : {}),
    };
    const saveMeta = {
      ...base.saveMeta,
      ...(p.saveMeta && typeof p.saveMeta === 'object'
        ? (p.saveMeta as FrySplitterState['saveMeta'])
        : {}),
    };

    const mainGameBought: (0 | 1)[] =
      Array.isArray(p.mainGameBought) && p.mainGameBought.length === 133
        ? p.mainGameBought.map((v) => (v ? 1 : 0))
        : base.mainGameBought;

    return {
      ...base,
      availableFriesStr:
        typeof p.availableFriesStr === 'string' && p.availableFriesStr
          ? p.availableFriesStr
          : base.availableFriesStr,
      strategy: p.strategy === 'farm' ? 'farm' : 'balanced',
      uniqueCapPct: typeof p.uniqueCapPct === 'number' ? p.uniqueCapPct : base.uniqueCapPct,
      saveForAscension:
        typeof p.saveForAscension === 'boolean' ? p.saveForAscension : base.saveForAscension,
      prioritizeAutoPlot:
        typeof p.prioritizeAutoPlot === 'boolean' ? p.prioritizeAutoPlot : base.prioritizeAutoPlot,
      levels,
      liveBonuses,
      saveMeta,
      mainGameBought,
      mainGamePriorities:
        p.mainGamePriorities && typeof p.mainGamePriorities === 'object'
          ? (p.mainGamePriorities as FrySplitterState['mainGamePriorities'])
          : {},
      mainGameFilter:
        p.mainGameFilter === 'unbought' || p.mainGameFilter === 'all' ? p.mainGameFilter : 'near',
      uniqueWatchlist: Array.isArray(p.uniqueWatchlist)
        ? (p.uniqueWatchlist as FrySplitterState['uniqueWatchlist'])
        : [],
      customFormulas:
        isV2 && p.customFormulas && typeof p.customFormulas === 'object'
          ? (p.customFormulas as FrySplitterState['customFormulas'])
          : {},
      costOverrides:
        isV2 && p.costOverrides && typeof p.costOverrides === 'object'
          ? (p.costOverrides as Record<string, string>)
          : {},
      savedFieldMapping:
        p.savedFieldMapping && typeof p.savedFieldMapping === 'object'
          ? (p.savedFieldMapping as FrySplitterState['savedFieldMapping'])
          : null,
    };
  } catch {
    return base;
  }
}

export function loadLegacyStateFromStorage(): FrySplitterState | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const rawV2 = window.localStorage.getItem(LEGACY_V2_KEY);
    if (rawV2) return parseLegacyFrySplitterPayload(rawV2, true);
    const rawV18 = window.localStorage.getItem(LEGACY_V1_8_KEY);
    if (rawV18) return parseLegacyFrySplitterPayload(rawV18, false);
  } catch {
    // ignore storage errors
  }
  return null;
}
