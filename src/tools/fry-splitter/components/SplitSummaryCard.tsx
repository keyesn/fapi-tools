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
    <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/80 shadow-xl flex flex-col overflow-hidden">
      <div className="p-5 space-y-4 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-white">Recommended Split &amp; Buy Queue</h2>
          <span className="text-[11px] font-mono text-slate-400">
            {plan.steps.length} action{plan.steps.length === 1 ? '' : 's'}
          </span>
        </div>

        {/* Visual Split Ratio Bar */}
        <div className="h-3 w-full rounded-full bg-slate-950 border border-slate-800 overflow-hidden flex">
          <div
            style={{ width: `${regPct}%` }}
            className="bg-amber-400 transition-all duration-300"
            title={`French Fry Corner: ${regPct.toFixed(1)}%`}
          />
          <div
            style={{ width: `${uniqPct}%` }}
            className="bg-purple-500 transition-all duration-300"
            title={`Unique Corner: ${uniqPct.toFixed(1)}%`}
          />
          <div
            style={{ width: `${remPct}%` }}
            className="bg-slate-700/60 transition-all duration-300"
            title={`Saved: ${remPct.toFixed(1)}%`}
          />
        </div>

        {/* 3 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3 rounded-xl bg-slate-950 border border-amber-500/25">
            <div className="text-[11px] font-semibold text-amber-400">French Fry Corner</div>
            <div className="text-base font-mono font-extrabold text-white mt-0.5">
              {BigNum.format(plan.spentRegular)}
            </div>
            <div className="text-[11px] text-slate-400 font-mono">{regPct.toFixed(1)}%</div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-purple-500/25">
            <div className="text-[11px] font-semibold text-purple-300">Unique Corner</div>
            <div className="text-base font-mono font-extrabold text-white mt-0.5">
              {BigNum.format(plan.spentUnique)}
            </div>
            <div className="text-[11px] text-slate-400 font-mono">{uniqPct.toFixed(1)}%</div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <div className="text-[11px] font-semibold text-slate-400">Saved / Unspent</div>
            <div className="text-base font-mono font-extrabold text-slate-200 mt-0.5">
              {BigNum.format(plan.remaining)}
            </div>
            <div className="text-[10px] text-slate-400 truncate" title={plan.savedReason}>
              {plan.savedReason}
            </div>
          </div>
        </div>

        {/* Ordered Shopping Queue */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-300">Ordered Shopping Queue</div>
          {plan.steps.length === 0 ? (
            <div className="p-6 rounded-xl bg-slate-950/70 border border-slate-800 text-center text-xs text-slate-400">
              {plan.savedReason || 'No affordable upgrades for the current Fry budget.'}
            </div>
          ) : (
            <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
              {plan.steps.map((step, idx) => (
                <div
                  key={`${step.id}_${idx}`}
                  className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-mono text-slate-500">#{idx + 1}</span>
                      <Badge color={step.shop === 'unique' ? 'purple' : 'amber'}>
                        {step.shop === 'unique' ? 'Unique' : 'Regular'}
                      </Badge>
                      <span className="text-xs font-bold text-white">{step.name}</span>
                      {!step.isMainGame && !step.isWatchlist && (
                        <span className="text-[11px] font-mono text-emerald-300">
                          Lv {step.fromLevel} → {step.toLevel} (+{step.count})
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400">{step.reason}</div>
                  </div>
                  <div className="font-mono text-xs font-bold text-amber-300 shrink-0">
                    {BigNum.format(step.cost)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="px-5 py-3.5 border-t border-slate-800 bg-slate-925/80 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] text-slate-400">
          Updates your local levels &amp; remaining Fries to match the simulated plan.
        </span>
        <Button variant="primary" disabled={plan.steps.length === 0} onClick={handleApply}>
          <CheckCircle2 className="w-3.5 h-3.5" />
          Apply Recommended Buys
        </Button>
      </div>
    </div>
  );
}
