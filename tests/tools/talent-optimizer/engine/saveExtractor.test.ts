import { describe, expect, it } from 'vitest';
import { extractTalentSaveData } from '../../../../src/tools/talent-optimizer/engine/saveExtractor';

describe('talent-optimizer saveExtractor', () => {
  it('extracts class, points, T2 unlocks, ordered owned nodes, and loadouts', () => {
    const small = Array<number>(343).fill(0);
    const smallOrder = Array<number>(343).fill(0);
    small[0] = 100;
    small[229] = 5;
    smallOrder[229] = 1;
    small[233] = 5;
    smallOrder[233] = 2;

    const big = Array<number>(85).fill(0);
    const bigOrder = Array<number>(85).fill(0);
    big[0] = 100;
    big[60] = 3;
    bigOrder[60] = 3;

    const giant = Array<number>(37).fill(0);
    const giantOrder = Array<number>(37).fill(0);
    giant[0] = 100;
    giant[25] = 1;
    giantOrder[25] = 4;

    const snap = extractTalentSaveData(
      {
        CurrentClass: 5,
        TotalTalentPoints: 2007,
        PermaTalentPoints: 806,
        NormalTalentPoints: 1201,
        RewardTalentPoints: 80,
        TalentPointsInvested: 50,
        CurrentTalentPoints: 1957,
        RancherNodeT2Unlocked: 1,
        Node: small,
        NodeOrder: smallOrder,
        BigNode: big,
        BigNodeOrder: bigOrder,
        GiantNode: giant,
        GiantNodeOrder: giantOrder,
        RancherLoadoutName: ['Main', 'Challenge'],
        RancherLoadoutPointUsed: [2000, 0],
      },
      12345,
    );

    expect(snap.currentClass).toBe(5);
    expect(snap.totalTalentPoints).toBe(2007);
    expect(snap.permaTalentPoints).toBe(806);
    expect(snap.t2Unlocks.rancher).toBe(true);
    expect(snap.t2Unlocks.farmer).toBe(false);
    expect(snap.ownedNodeIds).toEqual(['S229', 'S233', 'B60', 'G25']);
    expect(snap.ownedPoints).toBe(5 + 5 + 15 + 25);
    expect(snap.loadoutsByClass[5]?.[0]?.name).toBe('Main');
    expect(snap.loadoutsByClass[5]?.[0]?.pointsUsed).toBe(2000);
  });

  it('gracefully handles empty or partial save objects', () => {
    const snap = extractTalentSaveData({});
    expect(snap.currentClass).toBe(1);
    expect(snap.totalTalentPoints).toBe(0);
    expect(snap.ownedNodeIds).toEqual([]);
    expect(snap.t2Unlocks.farmer).toBe(false);
  });
});
