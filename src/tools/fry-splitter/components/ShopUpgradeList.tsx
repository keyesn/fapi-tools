import { Minus, Plus, SlidersHorizontal } from 'lucide-react';
import { BigNum } from '../../../core/bignum/bigNum';
import { Badge } from '../../../components/ui/Badge';
import { DEFAULT_UPGRADES, type ShopKind } from '../../../data/upgrades';
import { getUpgradeNextCost, getUpgradeTierBonus } from '../engine/costFormula';
import { useFrySplitterStore } from '../store/frySplitterStore';
import type { AllocationPlan } from '../types';
import { getUpgradeIcon } from './upgradeIcons';

interface ShopUpgradeListProps {
  shop: ShopKind;
  title: string;
  subtitle: string;
  plan: AllocationPlan;
  onOpenCostOverride: (upgradeId: string) => void;
}

export function ShopUpgradeList({
  shop,
  title,
  subtitle,
  plan,
  onOpenCostOverride,
}: ShopUpgradeListProps) {
  const strategy = useFrySplitterStore((s) => s.strategy);
  const levels = useFrySplitterStore((s) => s.levels);
  const liveBonuses = useFrySplitterStore((s) => s.liveBonuses);
  const customFormulas = useFrySplitterStore((s) => s.customFormulas);
  const costOverrides = useFrySplitterStore((s) => s.costOverrides);
  const setUpgradeLevel = useFrySplitterStore((s) => s.setUpgradeLevel);

  const upgrades = DEFAULT_UPGRADES.filter((u) => u.shop === shop);
  const formulaCtx = { strategy, levels, customFormulas, costOverrides };

  return (
    <div className="rounded-2xl border border-border bg-surface shadow-xs overflow-hidden">
      <div className="px-5 py-4 border-b border-border bg-surface-subtle">
        <h2 className="text-base font-semibold text-ink">{title}</h2>
        <p className="text-xs text-ink-muted mt-0.5">{subtitle}</p>
      </div>

      <div className="divide-y divide-border">
        {upgrades.map((upg) => {
          const curLevel = levels[upg.id] ?? 0;
          const nextCost = getUpgradeNextCost(upg, curLevel, formulaCtx);
          const nextTierBonus = getUpgradeTierBonus(upg, curLevel);
          const planStep = plan.steps.find((s) => s.id === upg.id);
          const hasOverride = Boolean(costOverrides[upg.id]);
          const liveBonus = liveBonuses[upg.id];
          const Icon = getUpgradeIcon(upg.id);

          return (
            <div
              key={upg.id}
              className={`px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 transition ${
                planStep ? 'bg-accent-soft/45' : ''
              }`}
            >
              <div className="min-w-0 flex-1 flex items-start gap-3">
                <span
                  className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${
                    shop === 'unique'
                      ? 'bg-unique-soft border-unique-border text-unique-text'
                      : 'bg-accent-soft border-accent-border text-accent-text'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-ink">{upg.name}</span>
                    <Badge color={upg.tagColor}>{upg.tag}</Badge>
                    {liveBonus && (
                      <span className="text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded-md bg-surface-subtle text-positive-text border border-border font-medium">
                        ×{liveBonus}
                      </span>
                    )}
                    {planStep && (
                      <span className="text-[11px] font-mono tabular-nums font-semibold px-1.5 py-0.5 rounded-md bg-accent-soft text-accent-text border border-accent-border">
                        Buy +{planStep.count}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-ink-muted leading-relaxed">{upg.desc}</p>
                  <div className="flex items-center gap-3 text-xs font-mono tabular-nums pt-0.5">
                    <span className="text-ink-muted">
                      Next:{' '}
                      <strong className={hasOverride ? 'text-info-text' : 'text-accent-text'}>
                        {nextCost ? BigNum.format(nextCost) : 'MAX / Catalog'}
                      </strong>
                      {nextTierBonus && (
                        <span className="text-positive-text ml-1 font-medium">
                          ({nextTierBonus === 'POW' ? 'POW' : `×${nextTierBonus}`})
                        </span>
                      )}
                    </span>
                    {upg.id !== 'uniq_main_game' && (
                      <button
                        type="button"
                        onClick={() => onOpenCostOverride(upg.id)}
                        className="text-xs font-sans text-ink-muted hover:text-accent-text inline-flex items-center gap-1 cursor-pointer transition"
                      >
                        <SlidersHorizontal className="w-3 h-3" />
                        {hasOverride ? 'Override Active' : 'Set Cost'}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Level Stepper */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  aria-label={`Decrease ${upg.name} level`}
                  disabled={upg.id === 'uniq_main_game' || curLevel <= 0}
                  onClick={() => setUpgradeLevel(upg.id, curLevel - 1)}
                  className="w-8 h-8 rounded-lg bg-surface-subtle hover:bg-surface-hover text-ink-secondary hover:text-ink border border-border-strong flex items-center justify-center disabled:opacity-35 cursor-pointer transition"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <input
                  type="number"
                  aria-label={`${upg.name} level`}
                  value={curLevel}
                  disabled={upg.id === 'uniq_main_game'}
                  onChange={(e) => setUpgradeLevel(upg.id, Number(e.target.value) || 0)}
                  className="w-16 text-center rounded-lg bg-surface-subtle border border-border-strong focus:border-accent focus:outline-none py-1.5 text-[13px] font-mono tabular-nums font-semibold text-ink disabled:opacity-60"
                />
                <button
                  type="button"
                  aria-label={`Increase ${upg.name} level`}
                  disabled={
                    upg.id === 'uniq_main_game' ||
                    (upg.maxLevel !== null && curLevel >= upg.maxLevel)
                  }
                  onClick={() => setUpgradeLevel(upg.id, curLevel + 1)}
                  className="w-8 h-8 rounded-lg bg-surface-subtle hover:bg-surface-hover text-ink-secondary hover:text-ink border border-border-strong flex items-center justify-center disabled:opacity-35 cursor-pointer transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
