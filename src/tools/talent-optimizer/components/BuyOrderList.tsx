import { Ban, Check, Copy, Pin, RotateCcw, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { TALENT_NODE_BY_ID, type TalentNodeId } from '../../../data/talentTree';
import { useToastStore } from '../../../stores/toastStore';
import { useTalentOptimizerStore } from '../store/talentOptimizerStore';
import type { BuyOrderStep, TalentPlanResult } from '../types';

type StepFilter = 'all' | 'milestones' | 'new_only' | 'unchecked';

interface BuyOrderListProps {
  readonly plan: TalentPlanResult;
  readonly permaPoints: number;
  readonly hasSave: boolean;
  readonly onHoverNode: (nodeId: TalentNodeId | null) => void;
}

const SECTOR_LABEL: Record<string, string> = {
  farmer: 'Farmer',
  smasher: 'Smasher',
  hoer: 'Hoer',
  harvester: 'Harvester',
  rancher: 'Rancher',
  freeloader: 'Freeloader',
};

function formatStepText(step: BuyOrderStep): string {
  const node = TALENT_NODE_BY_ID.get(step.nodeId);
  if (!node) return `${step.stepNumber}. ${step.nodeId}`;
  const tTag = node.tierGate === 2 ? ' [T2]' : '';
  return `${step.stepNumber}. [${node.id}] ${node.name}${tTag} (${SECTOR_LABEL[node.sector] ?? node.sector}, +${step.cost}pt -> ${step.cumulativePoints})`;
}

export function BuyOrderList({ plan, permaPoints, hasSave, onHoverNode }: BuyOrderListProps) {
  const [filter, setFilter] = useState<StepFilter>('all');
  const [query, setQuery] = useState('');
  const showToast = useToastStore((s) => s.showToast);

  const {
    pinnedNodeIds,
    excludedNodeIds,
    completedNodeIds,
    togglePinNode,
    toggleExcludeNode,
    toggleStepCompleted,
    resetCompletedSteps,
  } = useTalentOptimizerStore(
    useShallow((s) => ({
      pinnedNodeIds: s.pinnedNodeIds,
      excludedNodeIds: s.excludedNodeIds,
      completedNodeIds: s.completedNodeIds,
      togglePinNode: s.togglePinNode,
      toggleExcludeNode: s.toggleExcludeNode,
      toggleStepCompleted: s.toggleStepCompleted,
      resetCompletedSteps: s.resetCompletedSteps,
    })),
  );

  const pinnedSet = useMemo(() => new Set(pinnedNodeIds), [pinnedNodeIds]);
  const excludedSet = useMemo(() => new Set(excludedNodeIds), [excludedNodeIds]);
  const completedSet = useMemo(() => new Set(completedNodeIds), [completedNodeIds]);

  const filteredSteps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return plan.steps.filter((step) => {
      const node = TALENT_NODE_BY_ID.get(step.nodeId);
      if (!node) return false;
      if (filter === 'milestones' && node.tier === 'small') return false;
      if (filter === 'new_only' && step.isAlreadyOwned) return false;
      if (filter === 'unchecked' && completedSet.has(step.nodeId)) return false;
      if (q) {
        const hay = `${node.id} ${node.name} ${node.sector} t${node.tierGate}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [plan.steps, filter, query, completedSet]);

  const handleCopyOrder = async () => {
    const text = plan.steps.map(formatStepText).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      showToast(`Copied ${plan.steps.length} steps to clipboard`, 'success');
    } catch {
      showToast('Clipboard copy failed in this browser context', 'error');
    }
  };

  return (
    <section className="rounded-2xl border border-border bg-surface p-4 flex flex-col gap-3">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-ink">
            Auto-Talent Buy Order ({plan.steps.length} steps)
          </h2>
          <p className="text-xs text-ink-muted">
            Legally ordered connected path respecting T2 point gates. Check off steps as you click
            them in-game.
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {completedNodeIds.length > 0 && (
            <Button size="xs" variant="ghost" onClick={resetCompletedSteps}>
              <RotateCcw className="w-3.5 h-3.5" />
              Uncheck All
            </Button>
          )}
          <Button
            size="xs"
            variant="secondary"
            onClick={handleCopyOrder}
            disabled={plan.steps.length === 0}
          >
            <Copy className="w-3.5 h-3.5" />
            Copy List
          </Button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 rounded-xl bg-surface-subtle p-1 border border-border">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'milestones', label: 'Big & Giant' },
              ...(hasSave ? [{ id: 'new_only' as const, label: 'New vs. Save' }] : []),
              { id: 'unchecked', label: 'Remaining' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                filter === tab.id ? 'bg-accent text-accent-fg' : 'text-ink-secondary hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative flex-1 min-w-[180px]">
          <Search className="w-3.5 h-3.5 text-ink-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by stat, sector, or ID (e.g. G1, Reincarnation)..."
            className="w-full rounded-xl border border-border-strong bg-surface-subtle pl-8 pr-3 py-1.5 text-xs text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent-border"
          />
        </div>
      </div>

      {/* Steps List */}
      {filteredSteps.length === 0 ? (
        <div className="rounded-xl border border-border bg-surface-subtle p-8 text-center text-xs text-ink-muted">
          No steps match the current filter or budget.
        </div>
      ) : (
        <div className="max-h-[680px] overflow-y-auto divide-y divide-border rounded-xl border border-border bg-surface-subtle">
          {filteredSteps.map((step, idx) => {
            const node = TALENT_NODE_BY_ID.get(step.nodeId);
            if (!node) return null;

            const prevStep = idx > 0 ? filteredSteps[idx - 1] : undefined;
            const showPermaDivider =
              filter === 'all' &&
              permaPoints > 0 &&
              prevStep !== undefined &&
              prevStep.isPermaCovered &&
              !step.isPermaCovered;

            const isChecked = completedSet.has(step.nodeId);
            const isPinned = pinnedSet.has(step.nodeId);
            const isExcluded = excludedSet.has(step.nodeId);

            const tierColor =
              node.tier === 'giant' ? 'amber' : node.tier === 'big' ? 'purple' : 'slate';

            return (
              <div key={step.nodeId}>
                {showPermaDivider && (
                  <div className="bg-info-soft border-y border-info-border px-3 py-1 text-[11px] font-semibold text-info-text flex items-center justify-between">
                    <span>↑ Covered by Perma Talent Points ({permaPoints} pts)</span>
                    <span>↓ Earned during Reincarnation</span>
                  </div>
                )}

                <div
                  onMouseEnter={() => onHoverNode(step.nodeId)}
                  onMouseLeave={() => onHoverNode(null)}
                  className={`flex items-center gap-2.5 px-3 py-2 text-xs transition hover:bg-surface-hover ${
                    isChecked ? 'opacity-50' : ''
                  }`}
                >
                  {/* Step check button */}
                  <button
                    type="button"
                    aria-label={
                      isChecked
                        ? `Uncheck step ${step.stepNumber}`
                        : `Check off step ${step.stepNumber}`
                    }
                    onClick={() => toggleStepCompleted(step.nodeId)}
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition cursor-pointer ${
                      isChecked
                        ? 'bg-positive-soft border-positive-border text-positive-text'
                        : 'border-border-strong bg-surface text-transparent hover:border-accent-border'
                    }`}
                  >
                    <Check className="w-3 h-3" />
                  </button>

                  {/* Step Number */}
                  <span className="w-7 text-right font-mono text-[11px] text-ink-muted shrink-0">
                    #{step.stepNumber}
                  </span>

                  {/* Node ID & Tier */}
                  <Badge color={tierColor} className="font-mono w-12 justify-center shrink-0">
                    {node.id}
                  </Badge>

                  {/* Node Name + Meta */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`font-medium text-ink truncate ${
                          isChecked ? 'line-through' : ''
                        }`}
                      >
                        {node.name}
                      </span>
                      {node.tierGate === 2 && <Badge color="cyan">T2</Badge>}
                      {step.reason === 'pinned' && <Badge color="emerald">Pinned</Badge>}
                      {step.reason === 'bridge' && (
                        <span className="text-[10px] text-ink-muted">path</span>
                      )}
                      {hasSave && !step.isAlreadyOwned && <Badge color="emerald">New</Badge>}
                    </div>
                    <div className="text-[11px] text-ink-muted">
                      {SECTOR_LABEL[node.sector] ?? node.sector} sector
                      {node.tier === 'giant'
                        ? ' · Giant'
                        : node.tier === 'big'
                          ? ' · Big'
                          : ' · Small'}
                    </div>
                  </div>

                  {/* Cost & Cumulative */}
                  <div className="text-right font-mono shrink-0">
                    <div className="text-ink font-medium">+{step.cost}</div>
                    <div className="text-[10px] text-ink-muted">{step.cumulativePoints} pt</div>
                  </div>

                  {/* Pin / Exclude actions */}
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      aria-label={isPinned ? `Unpin ${node.id}` : `Pin ${node.id}`}
                      title={isPinned ? 'Unpin node' : 'Pin node (must include)'}
                      onClick={() => togglePinNode(step.nodeId)}
                      className={`p-1 rounded-md transition cursor-pointer ${
                        isPinned
                          ? 'text-positive-text bg-positive-soft'
                          : 'text-ink-muted hover:text-ink hover:bg-surface'
                      }`}
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={isExcluded ? `Include ${node.id}` : `Exclude ${node.id}`}
                      title="Exclude node from plan"
                      onClick={() => toggleExcludeNode(step.nodeId)}
                      className={`p-1 rounded-md transition cursor-pointer ${
                        isExcluded
                          ? 'text-danger-text bg-danger-soft'
                          : 'text-ink-muted hover:text-danger-text hover:bg-surface'
                      }`}
                    >
                      <Ban className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
