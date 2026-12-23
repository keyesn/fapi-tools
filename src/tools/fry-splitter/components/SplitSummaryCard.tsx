import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { BigNum } from '../../../core/bignum/bigNum';
import { Badge } from '../../../components/ui/Badge';
import { MAIN_GAME_TYPES, UNIQUE_MAIN_GAME_CATALOG } from '../../../data/mainGameCards';
import type { AllocationPlan, PlanStep } from '../types';
import { getUpgradeIcon } from './upgradeIcons';

interface SplitSummaryCardProps {
  plan: AllocationPlan;
}

function getStepKey(step: PlanStep, idx: number): string {
  return `${step.id}_${step.fromLevel}_${step.toLevel}_${idx}`;
}

export function SplitSummaryCard({ plan }: SplitSummaryCardProps) {
  const [checkedKeys, setCheckedKeys] = useState<ReadonlySet<string>>(() => new Set());

  const regPct = BigNum.ratioPercent(plan.spentRegular, plan.totalFries);
  const uniqPct = BigNum.ratioPercent(plan.spentUnique, plan.totalFries);
  const remPct = Math.max(0, 100 - regPct - uniqPct);

  const currentStepKeys = plan.steps.map((step, idx) => getStepKey(step, idx));
  const checkedCount = currentStepKeys.filter((k) => checkedKeys.has(k)).length;

  const toggleStepChecked = (key: string) => {
    setCheckedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const clearChecked = () => {
    setCheckedKeys(new Set());
  };

  return (
    <section className="rounded-2xl border border-border bg-surface shadow-xs overflow-hidden">
      {/* Hero Header */}
      <div className="px-5 py-4 border-b border-border flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-base sm:text-lg font-bold text-ink">
              Recommended Split &amp; Buy Queue
            </h2>
            <span className="text-xs font-mono tabular-nums px-2 py-0.5 rounded-full bg-surface-subtle text-ink-secondary border border-border">
              {plan.steps.length} action{plan.steps.length === 1 ? '' : 's'}
            </span>
          </div>
          <p className="text-xs text-ink-muted mt-0.5">
            Optimal purchase order for your current Fry budget. Click any row to check it off as you
            buy in-game.
          </p>
        </div>
      </div>

      <div className="p-5 space-y-5">
        {/* Visual Split Ratio Bar + 3 KPI Cards */}
        <div className="space-y-3">
          <div className="h-2.5 w-full rounded-full bg-surface-subtle border border-border overflow-hidden flex">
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="px-4 py-3.5 rounded-xl bg-surface-subtle border border-accent-border flex items-baseline justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-accent-text">French Fry Corner</div>
                <div className="text-xl font-mono tabular-nums font-bold text-ink mt-1">
                  {BigNum.format(plan.spentRegular)}
                </div>
              </div>
              <div className="text-sm font-mono tabular-nums font-semibold text-accent-text">
                {regPct.toFixed(1)}%
              </div>
            </div>

            <div className="px-4 py-3.5 rounded-xl bg-surface-subtle border border-unique-border flex items-baseline justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-unique-text">Unique Corner</div>
                <div className="text-xl font-mono tabular-nums font-bold text-ink mt-1">
                  {BigNum.format(plan.spentUnique)}
                </div>
              </div>
              <div className="text-sm font-mono tabular-nums font-semibold text-unique-text">
                {uniqPct.toFixed(1)}%
              </div>
            </div>

            <div className="px-4 py-3.5 rounded-xl bg-surface-subtle border border-border flex items-baseline justify-between gap-2 min-w-0">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-ink-secondary">Saved / Unspent</div>
                <div className="text-xl font-mono tabular-nums font-bold text-ink mt-1">
                  {BigNum.format(plan.remaining)}
                </div>
                <div className="text-xs text-ink-muted truncate mt-0.5" title={plan.savedReason}>
                  {plan.savedReason}
                </div>
              </div>
              <div className="text-sm font-mono tabular-nums font-semibold text-ink-muted shrink-0">
                {remPct.toFixed(1)}%
              </div>
            </div>
          </div>
        </div>

        {/* Ordered Shopping Queue */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="text-[13px] font-semibold text-ink-secondary">
              Ordered Shopping Queue
            </div>
            {checkedCount > 0 && (
              <div className="flex items-center gap-2.5 text-xs">
                <span className="font-mono tabular-nums text-positive-text font-medium">
                  {checkedCount}/{plan.steps.length} checked
                </span>
                <button
                  type="button"
                  onClick={clearChecked}
                  className="text-ink-muted hover:text-ink underline underline-offset-2 cursor-pointer transition"
                >
                  Clear checks
                </button>
              </div>
            )}
          </div>

          {plan.steps.length === 0 ? (
            <div className="p-8 rounded-xl bg-surface-subtle border border-border text-center text-sm text-ink-muted">
              {plan.savedReason || 'No affordable upgrades for the current Fry budget.'}
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-surface-subtle/40 overflow-hidden">
              {/* Desktop Column Header */}
              <div className="hidden md:grid md:grid-cols-[2.25rem_minmax(0,1fr)_6.5rem_5.5rem_8.5rem_7.5rem] items-center gap-4 px-4 py-2.5 border-b border-border bg-surface-subtle text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                <span className="text-center">#</span>
                <span>Upgrade</span>
                <span>Shop</span>
                <span className="text-right">Buy</span>
                <span className="text-right">Levels</span>
                <span className="text-right">Cost</span>
              </div>

              <div className="divide-y divide-border">
                {plan.steps.map((step, idx) => {
                  const key = currentStepKeys[idx] ?? getStepKey(step, idx);
                  const isChecked = checkedKeys.has(key);
                  const isOneTime = Boolean(step.isMainGame || step.isWatchlist);
                  const sharePct = BigNum.ratioPercent(step.cost, plan.totalFries);

                  const mgCard =
                    step.isMainGame && step.mgIndex !== undefined
                      ? UNIQUE_MAIN_GAME_CATALOG[step.mgIndex]
                      : undefined;
                  const displayName = mgCard
                    ? (MAIN_GAME_TYPES[mgCard.type]?.label ?? step.name)
                    : step.name;
                  const Icon = getUpgradeIcon(step.id, mgCard?.type);

                  return (
                    <button
                      key={key}
                      type="button"
                      role="checkbox"
                      aria-checked={isChecked}
                      onClick={() => toggleStepChecked(key)}
                      className={`w-full text-left px-4 py-3.5 transition cursor-pointer select-none grid grid-cols-[2rem_minmax(0,1fr)_auto] md:grid-cols-[2.25rem_minmax(0,1fr)_6.5rem_5.5rem_8.5rem_7.5rem] items-center gap-x-3 md:gap-x-4 gap-y-2 ${
                        isChecked
                          ? 'bg-surface-subtle/25 opacity-55 hover:opacity-75'
                          : 'hover:bg-surface-subtle'
                      }`}
                    >
                      {/* Step / Check Circle */}
                      <span
                        className={`w-7 h-7 rounded-full border text-xs font-mono tabular-nums font-semibold flex items-center justify-center justify-self-center transition ${
                          isChecked
                            ? 'bg-positive-soft border-positive-border text-positive-text'
                            : 'bg-surface border-border-strong text-ink-muted'
                        }`}
                      >
                        {isChecked ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : idx + 1}
                      </span>

                      {/* Upgrade Icon + Name + Reason */}
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${
                            step.shop === 'unique'
                              ? 'bg-unique-soft border-unique-border text-unique-text'
                              : 'bg-accent-soft border-accent-border text-accent-text'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>

                        <div className="min-w-0 space-y-0.5">
                          <div
                            className={`text-sm font-semibold text-ink truncate ${
                              isChecked ? 'line-through decoration-ink-muted' : ''
                            }`}
                          >
                            {displayName}
                          </div>
                          <div className="text-xs text-ink-muted leading-snug">{step.reason}</div>

                          {/* Mobile-only compact metadata row */}
                          <div className="flex flex-wrap items-center gap-2 pt-1.5 md:hidden">
                            <Badge color={step.shop === 'unique' ? 'purple' : 'amber'}>
                              {step.shop === 'unique' ? 'Unique' : 'French Fry'}
                            </Badge>
                            {mgCard ? (
                              <>
                                <span className="text-xs font-medium text-info-text">Unlock</span>
                                <span className="text-xs font-mono tabular-nums text-ink-secondary">
                                  {mgCard.tierNum}/{mgCard.tierTotal}
                                </span>
                              </>
                            ) : isOneTime ? (
                              <span className="text-xs font-medium text-info-text">Unlock</span>
                            ) : (
                              <>
                                <span className="text-xs font-mono tabular-nums font-semibold text-positive-text">
                                  +{step.count}
                                </span>
                                <span className="text-xs font-mono tabular-nums text-ink-secondary inline-flex items-center gap-1">
                                  Lv {step.fromLevel}
                                  <ArrowRight className="w-3 h-3 text-ink-muted" />
                                  {step.toLevel}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Shop Column (Desktop) */}
                      <div className="hidden md:flex items-center">
                        <Badge color={step.shop === 'unique' ? 'purple' : 'amber'}>
                          {step.shop === 'unique' ? 'Unique' : 'French Fry'}
                        </Badge>
                      </div>

                      {/* Buy Quantity Column (Desktop) */}
                      <div className="hidden md:flex justify-end">
                        {isOneTime ? (
                          <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-info-soft text-info-text border border-info-border">
                            Unlock
                          </span>
                        ) : (
                          <span className="text-sm font-mono tabular-nums font-bold px-2.5 py-0.5 rounded-md bg-positive-soft text-positive-text border border-positive-border">
                            +{step.count}
                          </span>
                        )}
                      </div>

                      {/* Level / Tier Ratio Column (Desktop) */}
                      <div className="hidden md:flex items-center justify-end gap-1.5 font-mono tabular-nums text-xs">
                        {mgCard ? (
                          <span>
                            <span className="font-semibold text-ink">{mgCard.tierNum}</span>
                            <span className="text-ink-muted">/{mgCard.tierTotal}</span>
                          </span>
                        ) : isOneTime ? (
                          <span className="text-ink-muted">Custom</span>
                        ) : (
                          <>
                            <span className="text-ink-muted">Lv {step.fromLevel}</span>
                            <ArrowRight className="w-3 h-3 text-ink-muted shrink-0" />
                            <span className="font-semibold text-ink">{step.toLevel}</span>
                          </>
                        )}
                      </div>

                      {/* Cost + Budget Share Column */}
                      <div className="text-right shrink-0">
                        <div
                          className={`font-mono tabular-nums text-sm font-bold ${
                            isChecked ? 'text-ink-muted line-through' : 'text-accent-text'
                          }`}
                        >
                          {BigNum.format(step.cost)}
                        </div>
                        <div className="text-[11px] font-mono tabular-nums text-ink-muted">
                          {sharePct >= 0.1 ? `${sharePct.toFixed(1)}%` : '<0.1%'}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
