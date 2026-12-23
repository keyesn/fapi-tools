import { CheckCircle2 } from 'lucide-react';
import { BigNum } from '../../../core/bignum/bigNum';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { useToastStore } from '../../../stores/toastStore';
import { useFrySplitterStore } from '../store/frySplitterStore';
import type { AllocationPlan } from '../types';

interface SplitSummaryCardProps {
  plan: AllocationPlan;
}

export function SplitSummaryCard({ plan }: SplitSummaryCardProps) {
  const applyAllocationPlan = useFrySplitterStore((s) => s.applyAllocationPlan);
  const showToast = useToastStore((s) => s.showToast);

  const regPct = BigNum.ratioPercent(plan.spentRegular, plan.totalFries);
  const uniqPct = BigNum.ratioPercent(plan.spentUnique, plan.totalFries);
  const remPct = Math.max(0, 100 - regPct - uniqPct);

  const handleApply = () => {
    if (plan.steps.length === 0) return;
    applyAllocationPlan(plan);
    showToast(`Applied ${plan.steps.length} recommended purchase(s)!`, '✅');
  };

  return (
    <div className="lg:col-span-7 rounded-2xl border border-border bg-surface shadow-xs flex flex-col overflow-hidden">
      <div className="p-5 space-y-4 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-ink">Recommended Split &amp; Buy Queue</h2>
          <span className="text-xs font-mono tabular-nums text-ink-muted">
            {plan.steps.length} action{plan.steps.length === 1 ? '' : 's'}
          </span>
        </div>

        {/* Visual Split Ratio Bar */}
        <div className="h-3 w-full rounded-full bg-surface-subtle border border-border overflow-hidden flex">
          <div
            style={{ width: `${regPct}%` }}
            className="bg-accent-bar transition-all duration-300"
            title={`French Fry Corner: ${regPct.toFixed(1)}%`}
          />
          <div
            style={{ width: `${uniqPct}%` }}
            className="bg-unique-bar transition-all duration-300"
            title={`Unique Corner: ${uniqPct.toFixed(1)}%`}
          />
          <div
            style={{ width: `${remPct}%` }}
            className="bg-border-strong/70 transition-all duration-300"
            title={`Saved: ${remPct.toFixed(1)}%`}
          />
        </div>

        {/* 3 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl bg-surface-subtle border border-accent-border">
            <div className="text-xs font-semibold text-accent-text">French Fry Corner</div>
            <div className="text-lg font-mono tabular-nums font-bold text-ink mt-1">
              {BigNum.format(plan.spentRegular)}
            </div>
            <div className="text-xs text-ink-muted font-mono tabular-nums">
              {regPct.toFixed(1)}%
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-surface-subtle border border-unique-border">
            <div className="text-xs font-semibold text-unique-text">Unique Corner</div>
            <div className="text-lg font-mono tabular-nums font-bold text-ink mt-1">
              {BigNum.format(plan.spentUnique)}
            </div>
            <div className="text-xs text-ink-muted font-mono tabular-nums">
              {uniqPct.toFixed(1)}%
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-surface-subtle border border-border">
            <div className="text-xs font-semibold text-ink-secondary">Saved / Unspent</div>
            <div className="text-lg font-mono tabular-nums font-bold text-ink mt-1">
              {BigNum.format(plan.remaining)}
            </div>
            <div className="text-xs text-ink-muted truncate" title={plan.savedReason}>
              {plan.savedReason}
            </div>
          </div>
        </div>

        {/* Ordered Shopping Queue */}
        <div className="space-y-2">
          <div className="text-[13px] font-semibold text-ink-secondary">Ordered Shopping Queue</div>
          {plan.steps.length === 0 ? (
            <div className="p-6 rounded-xl bg-surface-subtle border border-border text-center text-[13px] text-ink-muted">
              {plan.savedReason || 'No affordable upgrades for the current Fry budget.'}
            </div>
          ) : (
            <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
              {plan.steps.map((step, idx) => (
                <div
                  key={`${step.id}_${idx}`}
                  className="p-3 rounded-xl bg-surface-subtle/75 border border-border flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono tabular-nums text-ink-muted">
                        #{idx + 1}
                      </span>
                      <Badge color={step.shop === 'unique' ? 'purple' : 'amber'}>
                        {step.shop === 'unique' ? 'Unique' : 'Regular'}
                      </Badge>
                      <span className="text-[13px] font-semibold text-ink">{step.name}</span>
                      {!step.isMainGame && !step.isWatchlist && (
                        <span className="text-xs font-mono tabular-nums font-medium text-positive-text">
                          Lv {step.fromLevel} → {step.toLevel} (+{step.count})
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-ink-muted">{step.reason}</div>
                  </div>
                  <div className="font-mono tabular-nums text-[13px] font-semibold text-accent-text shrink-0">
                    {BigNum.format(step.cost)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="px-5 py-3.5 border-t border-border bg-surface-subtle flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-ink-muted">
          Updates your local levels &amp; remaining Fries to match the simulated plan.
        </span>
        <Button variant="primary" disabled={plan.steps.length === 0} onClick={handleApply}>
          <CheckCircle2 className="w-4 h-4" />
          Apply Recommended Buys
        </Button>
      </div>
    </div>
  );
}
