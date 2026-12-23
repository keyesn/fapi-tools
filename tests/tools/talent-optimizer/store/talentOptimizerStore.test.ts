import { beforeEach, describe, expect, it } from 'vitest';
import {
  TALENT_OPTIMIZER_STORAGE_KEY,
  useTalentOptimizerStore,
} from '../../../../src/tools/talent-optimizer/store/talentOptimizerStore';
import { extractTalentSaveData } from '../../../../src/tools/talent-optimizer/engine/saveExtractor';

describe('talentOptimizerStore', () => {
  beforeEach(() => {
    useTalentOptimizerStore.setState({
      classId: 1,
      totalBudget: 500,
      permaPoints: 100,
      buildMode: 'fresh',
      priorityMode: 'adaptive',
      preset: 'reincarnation',
      pinnedNodeIds: [],
      excludedNodeIds: [],
      completedNodeIds: [],
      saveSnapshot: null,
    });
  });

  it('uses the namespaced fapi_tools v1 storage key', () => {
    expect(TALENT_OPTIMIZER_STORAGE_KEY).toBe('fapi_tools:talent_optimizer:v1');
  });

  it('syncs class, budget, and perma points when applying a save snapshot', () => {
    const snap = extractTalentSaveData({
      CurrentClass: 4,
      TotalTalentPoints: 1450,
      PermaTalentPoints: 600,
      AllNodeT2Unlocked: 1,
    });
    useTalentOptimizerStore.getState().applySaveSnapshot(snap);

    const state = useTalentOptimizerStore.getState();
    expect(state.classId).toBe(4);
    expect(state.totalBudget).toBe(1450);
    expect(state.permaPoints).toBe(600);
    expect(state.saveSnapshot).not.toBeNull();
  });

  it('keeps pinned and excluded node lists mutually exclusive', () => {
    const store = useTalentOptimizerStore.getState();
    store.togglePinNode('G1');
    expect(useTalentOptimizerStore.getState().pinnedNodeIds).toEqual(['G1']);

    store.toggleExcludeNode('G1');
    expect(useTalentOptimizerStore.getState().pinnedNodeIds).toEqual([]);
    expect(useTalentOptimizerStore.getState().excludedNodeIds).toEqual(['G1']);
  });

  it('switches preset to custom when a stat weight is manually adjusted', () => {
    useTalentOptimizerStore.getState().setStatWeight('potato', 18);
    const state = useTalentOptimizerStore.getState();
    expect(state.preset).toBe('custom');
    expect(state.weights.potato).toBe(18);
  });
});
