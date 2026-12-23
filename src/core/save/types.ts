import type { BigNumValue } from '../bignum/bigNum';

export type RawSaveObject = Record<string, unknown>;

export interface DecodedSaveResult {
  readonly rootObj: RawSaveObject;
  readonly formatSummary: string;
}

export interface FryCandidate {
  readonly path: string;
  readonly key: string;
  readonly bn: BigNumValue;
}

export interface UpgradeSourceEntry {
  readonly key: string;
  readonly label: string;
  readonly level: number;
}

export type UpgradeSourceKind = 'fapi_regular' | 'fapi_unique' | 'array' | 'object';

export interface UpgradeSource {
  readonly path: string;
  readonly kind: UpgradeSourceKind;
  readonly entries: readonly UpgradeSourceEntry[];
}

export interface SaveScanResult {
  readonly fryCandidates: readonly FryCandidate[];
  readonly upgradeSources: readonly UpgradeSource[];
}

export interface SaveFieldMapping {
  availFryPath: string;
  totalFryPath: string;
  regSourcePath: string;
  uniqSourcePath: string;
  upgradeKeyMap: Record<string, string>;
}

export interface SaveImportSession {
  readonly rootObj: RawSaveObject;
  readonly scan: SaveScanResult;
  readonly mapping: SaveFieldMapping;
  readonly formatSummary: string;
  readonly sourceLabel: string;
  readonly byteLength: number;
  readonly importedAt: number;
}
