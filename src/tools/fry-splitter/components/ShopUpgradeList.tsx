import { Minus, Plus, SlidersHorizontal } from 'lucide-react';
import { BigNum } from '../../../core/bignum/bigNum';
import { Badge } from '../../../components/ui/Badge';
import { DEFAULT_UPGRADES, type ShopKind } from '../../../data/upgrades';
import { getUpgradeNextCost, getUpgradeTierBonus } from '../engine/costFormula';
import { useFrySplitterStore } from '../store/frySplitterStore';
import type { AllocationPlan } from '../types';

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
    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 shadow-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-800 bg-slate-925/80">
        <h2 className="text-sm font-bold text-white">{title}</h2>
        <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
      </div>

      <div className="divide-y divide-slate-800/80">
        {upgrades.map((upg) => {
          const curLevel = levels[upg.id] ?? 0;
          const nextCost = getUpgradeNextCost(upg, curLevel, formulaCtx);
          const nextTierBonus = getUpgradeTierBonus(upg, curLevel);
          const planStep = plan.steps.find((s) => s.id === upg.id);
          const hasOverride = Boolean(costOverrides[upg.id]);
          const liveBonus = liveBonuses[upg.id];

          return (
            <div
              key={upg.id}
              className={`px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 transition ${
                planStep ? 'bg-amber-500/5' : ''
              }`}
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-white">{upg.name}</span>
                  <Badge color={upg.tagColor}>{upg.tag}</Badge>
                  {liveBonus && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-emerald-300 border border-slate-700">
                      ×{liveBonus}
                    </span>
                  )}
                  {planStep && (
                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                      Buy +{planStep.count}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400">{upg.desc}</p>
                <div className="flex items-center gap-3 text-[11px] font-mono">
                  <span className="text-slate-400">
                    Next:{' '}
                    <strong className={hasOverride ? 'text-cyan-300' : 'text-amber-300'}>
                      {nextCost ? BigNum.format(nextCost) : 'MAX / Catalog'}
                    </strong>
                    {nextTierBonus && (
                      <span className="text-emerald-300 ml-1">
                        ({nextTierBonus === 'POW' ? 'POW' : `×${nextTierBonus}`})
                      </span>
                    )}
                  </span>
                  {upg.id !== 'uniq_main_game' && (
                    <button
                      type="button"
                      onClick={() => onOpenCostOverride(upg.id)}
                      className="text-[10px] text-slate-400 hover:text-amber-300 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <SlidersHorizontal className="w-3 h-3" />
                      {hasOverride ? 'Override Active' : 'Set Cost'}
                    </button>
                  )}
                </div>
              </div>

              {/* Level Stepper */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  aria-label={`Decrease ${upg.name} level`}
                  disabled={upg.id === 'uniq_main_game' || curLevel <= 0}
                  onClick={() => setUpgradeLevel(upg.id, curLevel - 1)}
                  className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center justify-center disabled:opacity-30 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <input
                  type="number"
                  aria-label={`${upg.name} level`}
                  value={curLevel}
                  disabled={upg.id === 'uniq_main_game'}
                  onChange={(e) => setUpgradeLevel(upg.id, Number(e.target.value) || 0)}
                  className="w-16 text-center rounded-lg bg-slate-950 border border-slate-700 focus:border-amber-500 focus:outline-none py-1 text-xs font-mono font-bold text-white disabled:opacity-60"
                />
                <button
                  type="button"
                  aria-label={`Increase ${upg.name} level`}
                  disabled={
                    upg.id === 'uniq_main_game' ||
                    (upg.maxLevel !== null && curLevel >= upg.maxLevel)
                  }
                  onClick={() => setUpgradeLevel(upg.id, curLevel + 1)}
                  className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center justify-center disabled:opacity-30 cursor-pointer"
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
