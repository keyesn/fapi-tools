import type { RawSaveObject } from '../../../core/save/types';
import {
  FAPI_CLASSES,
  TALENT_NODE_BY_ID,
  type FapiClassId,
  type TalentNodeId,
  type TalentSector,
} from '../../../data/talentTree';
import type { T2SectorUnlocks, TalentLoadoutSummary, TalentSaveSnapshot } from '../types';

function readInt(obj: RawSaveObject, key: string, fallback = 0): number {
  const val = obj[key];
  if (typeof val === 'number' && Number.isFinite(val)) return Math.max(0, Math.floor(val));
  return fallback;
}

function readNumArray(obj: RawSaveObject, key: string): readonly number[] {
  const val = obj[key];
  if (!Array.isArray(val)) return [];
  return val.map((v) => (typeof v === 'number' && Number.isFinite(v) ? v : 0));
}

function readStrArray(obj: RawSaveObject, key: string): readonly string[] {
  const val = obj[key];
  if (!Array.isArray(val)) return [];
  return val.map((v) => (typeof v === 'string' ? v : ''));
}

function toValidClassId(raw: number): FapiClassId {
  if (raw >= 1 && raw <= 6) return raw as FapiClassId;
  return 1;
}

function countNonZeroAfterSentinel(arr: readonly number[]): number {
  let count = 0;
  for (let i = 1; i < arr.length; i++) {
    if ((arr[i] ?? 0) > 0) count++;
  }
  return count;
}

export function createDefaultT2Unlocks(unlocked = true): T2SectorUnlocks {
  return {
    farmer: unlocked,
    smasher: unlocked,
    hoer: unlocked,
    harvester: unlocked,
    rancher: unlocked,
    freeloader: unlocked,
  };
}

/**
 * Extracts Main Class Talent Tree state from a decoded FAPI save object.
 */
export function extractTalentSaveData(
  rootObj: RawSaveObject,
  importedAt = Date.now(),
): TalentSaveSnapshot {
  const currentClass = toValidClassId(readInt(rootObj, 'CurrentClass', 1));
  const totalTalentPoints = readInt(rootObj, 'TotalTalentPoints', 0);
  const permaTalentPoints = readInt(rootObj, 'PermaTalentPoints', 0);
  const normalTalentPoints = readInt(rootObj, 'NormalTalentPoints', 0);
  const rewardTalentPoints = readInt(rootObj, 'RewardTalentPoints', 0);
  const talentPointsInvested = readInt(rootObj, 'TalentPointsInvested', 0);
  const currentTalentPoints = readInt(rootObj, 'CurrentTalentPoints', 0);

  const allT2 = readInt(rootObj, 'AllNodeT2Unlocked', 0) > 0;
  const t2Unlocks: T2SectorUnlocks = {
    farmer: allT2 || readInt(rootObj, 'FarmerNodeT2Unlocked', 0) > 0,
    smasher: allT2 || readInt(rootObj, 'SmasherNodeT2Unlocked', 0) > 0,
    hoer: allT2 || readInt(rootObj, 'HoerNodeT2Unlocked', 0) > 0,
    harvester: allT2 || readInt(rootObj, 'HarvesterNodeT2Unlocked', 0) > 0,
    rancher: allT2 || readInt(rootObj, 'RancherNodeT2Unlocked', 0) > 0,
    freeloader: allT2 || readInt(rootObj, 'FreeloaderNodeT2Unlocked', 0) > 0,
  };

  const smallLevels = readNumArray(rootObj, 'Node');
  const bigLevels = readNumArray(rootObj, 'BigNode');
  const giantLevels = readNumArray(rootObj, 'GiantNode');
  const smallOrders = readNumArray(rootObj, 'NodeOrder');
  const bigOrders = readNumArray(rootObj, 'BigNodeOrder');
  const giantOrders = readNumArray(rootObj, 'GiantNodeOrder');

  const ownedEntries: Array<{ id: TalentNodeId; order: number; cost: number }> = [];

  for (let i = 1; i <= 342; i++) {
    if ((smallLevels[i] ?? 0) > 0) {
      const id = `S${i}` as TalentNodeId;
      const node = TALENT_NODE_BY_ID.get(id);
      if (node) {
        ownedEntries.push({ id, order: smallOrders[i] ?? 9999, cost: node.cost });
      }
    }
  }
  for (let i = 1; i <= 84; i++) {
    if ((bigLevels[i] ?? 0) > 0) {
      const id = `B${i}` as TalentNodeId;
      const node = TALENT_NODE_BY_ID.get(id);
      if (node) {
        ownedEntries.push({ id, order: bigOrders[i] ?? 9999, cost: node.cost });
      }
    }
  }
  for (let i = 1; i <= 36; i++) {
    if ((giantLevels[i] ?? 0) > 0) {
      const id = `G${i}` as TalentNodeId;
      const node = TALENT_NODE_BY_ID.get(id);
      if (node) {
        ownedEntries.push({ id, order: giantOrders[i] ?? 9999, cost: node.cost });
      }
    }
  }

  // Sort owned nodes by their in-game Auto-Talent purchase order
  ownedEntries.sort((a, b) => a.order - b.order);
  const ownedNodeIds = ownedEntries.map((e) => e.id);
  const ownedPoints = ownedEntries.reduce((sum, e) => sum + e.cost, 0);

  const loadoutsByClass = {} as Record<FapiClassId, readonly TalentLoadoutSummary[]>;
  for (const cls of FAPI_CLASSES) {
    const names = readStrArray(rootObj, `${cls.savePrefix}LoadoutName`);
    const points = readNumArray(rootObj, `${cls.savePrefix}LoadoutPointUsed`);
    const slots: TalentLoadoutSummary[] = [];
    for (const slot of [1, 2] as const) {
      const sCount = countNonZeroAfterSentinel(
        readNumArray(rootObj, `${cls.savePrefix}L${slot}Node`),
      );
      const bCount = countNonZeroAfterSentinel(
        readNumArray(rootObj, `${cls.savePrefix}L${slot}BigNode`),
      );
      const gCount = countNonZeroAfterSentinel(
        readNumArray(rootObj, `${cls.savePrefix}L${slot}GiantNode`),
      );
      slots.push({
        slot,
        name: names[slot - 1] || `Loadout ${slot}`,
        pointsUsed: points[slot - 1] ?? 0,
        nodeCount: sCount + bCount + gCount,
      });
    }
    loadoutsByClass[cls.id] = slots;
  }

  return {
    currentClass,
    totalTalentPoints,
    permaTalentPoints,
    normalTalentPoints,
    rewardTalentPoints,
    talentPointsInvested,
    currentTalentPoints,
    t2Unlocks: t2Unlocks as Record<TalentSector, boolean>,
    ownedNodeIds,
    ownedPoints,
    loadoutsByClass,
    importedAt,
  };
}
