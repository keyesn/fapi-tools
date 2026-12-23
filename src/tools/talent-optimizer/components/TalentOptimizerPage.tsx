import { useEffect, useMemo, useRef, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { FAPI_CLASS_BY_ID, type TalentNodeId } from '../../../data/talentTree';
import { useSaveStore } from '../../../stores/saveStore';
import { useToastStore } from '../../../stores/toastStore';
import { optimizeTalentTree } from '../engine/optimizer';
import { extractTalentSaveData } from '../engine/saveExtractor';
import { useTalentOptimizerStore } from '../store/talentOptimizerStore';
import { BuyOrderList } from './BuyOrderList';
import { OptimizerControls } from './OptimizerControls';
import { PlanSummaryCard } from './PlanSummaryCard';
import { TreeMiniLocator } from './TreeMiniLocator';

export function TalentOptimizerPage() {
  const activeSave = useSaveStore((s) => s.activeSave);
  const showToast = useToastStore((s) => s.showToast);
  const lastImportedRef = useRef<number>(0);
  const [hoveredNodeId, setHoveredNodeId] = useState<TalentNodeId | null>(null);

  const {
    classId,
    totalBudget,
    permaPoints,
    t2Unlocks,
    buildMode,
    priorityMode,
    preset,
    weights,
    pinnedNodeIds,
    excludedNodeIds,
    saveSnapshot,
    applySaveSnapshot,
  } = useTalentOptimizerStore(
    useShallow((s) => ({
      classId: s.classId,
      totalBudget: s.totalBudget,
      permaPoints: s.permaPoints,
      t2Unlocks: s.t2Unlocks,
      buildMode: s.buildMode,
      priorityMode: s.priorityMode,
      preset: s.preset,
      weights: s.weights,
      pinnedNodeIds: s.pinnedNodeIds,
      excludedNodeIds: s.excludedNodeIds,
      saveSnapshot: s.saveSnapshot,
      applySaveSnapshot: s.applySaveSnapshot,
    })),
  );

  // React to global save imports & 1-click refreshes
  useEffect(() => {
    if (!activeSave || activeSave.importedAt === lastImportedRef.current) return;
    lastImportedRef.current = activeSave.importedAt;
    const snapshot = extractTalentSaveData(activeSave.rootObj, activeSave.importedAt);
    applySaveSnapshot(snapshot);
    const clsName = FAPI_CLASS_BY_ID[snapshot.currentClass].name;
    showToast(
      `Synced ${clsName} talents (${snapshot.totalTalentPoints.toLocaleString()} pts, ${snapshot.ownedNodeIds.length} nodes)`,
      'success',
    );
  }, [activeSave, applySaveSnapshot, showToast]);

  const plan = useMemo(
    () =>
      optimizeTalentTree({
        classId,
        totalBudget,
        permaPoints,
        t2Unlocks,
        buildMode,
        priorityMode,
        preset,
        weights,
        pinnedNodeIds,
        excludedNodeIds,
        saveOwnedNodeIds: saveSnapshot?.ownedNodeIds ?? [],
      }),
    [
      classId,
      totalBudget,
      permaPoints,
      t2Unlocks,
      buildMode,
      priorityMode,
      preset,
      weights,
      pinnedNodeIds,
      excludedNodeIds,
      saveSnapshot,
    ],
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-ink tracking-tight">Talent Tree Optimizer</h1>
          <p className="text-xs text-ink-muted mt-0.5">
            Goal-driven Main Class talent planner &amp; legal Auto-Talent buy-order generator (462
            nodes, exact T2 gate rules).
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left column: Controls + Summary + Mini Locator */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-4">
          <OptimizerControls />
          <PlanSummaryCard plan={plan} hasSave={saveSnapshot !== null} />
          <TreeMiniLocator
            classId={classId}
            plannedNodeIds={plan.plannedNodeIds}
            highlightedNodeId={hoveredNodeId}
          />
        </div>

        {/* Right column: Ordered Step-by-Step Buy List */}
        <div className="lg:col-span-7 xl:col-span-8">
          <BuyOrderList
            plan={plan}
            permaPoints={permaPoints}
            hasSave={saveSnapshot !== null}
            onHoverNode={setHoveredNodeId}
          />
        </div>
      </div>
    </div>
  );
}
