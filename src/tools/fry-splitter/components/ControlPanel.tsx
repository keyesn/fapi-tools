import { useState } from 'react';
import { ChevronDown, ChevronUp, SlidersHorizontal } from 'lucide-react';
import { BigNum } from '../../../core/bignum/bigNum';
import { useFrySplitterStore } from '../store/frySplitterStore';

export function ControlPanel() {
  const availableFriesStr = useFrySplitterStore((s) => s.availableFriesStr);
  const strategy = useFrySplitterStore((s) => s.strategy);
  const uniqueCapPct = useFrySplitterStore((s) => s.uniqueCapPct);
  const saveForAscension = useFrySplitterStore((s) => s.saveForAscension);
  const prioritizeAutoPlot = useFrySplitterStore((s) => s.prioritizeAutoPlot);
  const saveMeta = useFrySplitterStore((s) => s.saveMeta);

  const setAvailableFriesStr = useFrySplitterStore((s) => s.setAvailableFriesStr);
  const setStrategy = useFrySplitterStore((s) => s.setStrategy);
  const setUniqueCapPct = useFrySplitterStore((s) => s.setUniqueCapPct);
  const setSaveForAscension = useFrySplitterStore((s) => s.setSaveForAscension);
  const setPrioritizeAutoPlot = useFrySplitterStore((s) => s.setPrioritizeAutoPlot);

  const [optionsOpen, setOptionsOpen] = useState(false);

  const parsedFries = BigNum.parse(availableFriesStr);
  const activeOptionsCount = (saveForAscension ? 1 : 0) + (prioritizeAutoPlot ? 1 : 0);

  return (
    <div className="rounded-2xl border border-border bg-surface shadow-xs overflow-hidden">
      {/* Primary Slim Control Row */}
      <div className="px-4 py-3 flex flex-wrap items-center gap-x-5 gap-y-3">
        {/* Available Fries Budget */}
        <div className="flex items-center gap-2.5 min-w-[230px] flex-1 sm:flex-initial">
          <label
            htmlFor="friesInput"
            className="text-xs font-medium text-ink-muted whitespace-nowrap"
          >
            Fries
          </label>
          <div className="relative flex-1 sm:w-44">
            <input
              id="friesInput"
              type="text"
              value={availableFriesStr}
              onChange={(e) => setAvailableFriesStr(e.target.value)}
              placeholder="e.g. 2.17e19"
              className="w-full rounded-lg bg-surface-subtle border border-border-strong focus:border-accent focus:outline-none px-3 py-1.5 text-sm font-mono tabular-nums font-semibold text-accent-text placeholder:text-ink-muted"
            />
          </div>
          <span
            className="text-xs font-mono tabular-nums text-ink-muted hidden md:inline"
            title="Parsed BigNum value"
          >
            ({BigNum.format(parsedFries)})
          </span>
        </div>

        <div className="hidden lg:block h-6 w-px bg-border" aria-hidden="true" />

        {/* Playstyle Segmented Control */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-ink-muted">Goal</span>
          <div
            role="group"
            aria-label="Playstyle goal"
            className="inline-flex rounded-lg bg-surface-subtle p-0.5 border border-border"
          >
            <button
              type="button"
              onClick={() => setStrategy('balanced')}
              title="Main Game milestones + Farm growth"
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                strategy === 'balanced'
                  ? 'bg-surface text-accent-text shadow-2xs border border-accent-border'
                  : 'text-ink-muted hover:text-ink border border-transparent'
              }`}
            >
              ⚖️ Balanced
            </button>
            <button
              type="button"
              onClick={() => setStrategy('farm')}
              title="Maximize Fries/hr & Farming loop"
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                strategy === 'farm'
                  ? 'bg-surface text-positive-text shadow-2xs border border-positive-border'
                  : 'text-ink-muted hover:text-ink border border-transparent'
              }`}
            >
              🌾 Pure Farm
            </button>
          </div>
        </div>

        <div className="hidden lg:block h-6 w-px bg-border" aria-hidden="true" />

        {/* Unique Corner Soft Cap */}
        <div className="flex items-center gap-2.5 min-w-[190px]">
          <label
            htmlFor="uniqueCapSlider"
            className="text-xs font-medium text-ink-muted whitespace-nowrap"
          >
            Unique Cap
          </label>
          <input
            id="uniqueCapSlider"
            type="range"
            min={0}
            max={50}
            step={1}
            value={uniqueCapPct}
            onChange={(e) => setUniqueCapPct(Number(e.target.value))}
            className="w-24 sm:w-28 accent-unique-bar cursor-pointer"
          />
          <span className="text-xs font-mono tabular-nums font-semibold text-unique-text w-8 text-right">
            {uniqueCapPct}%
          </span>
        </div>

        {/* Options Expand Toggle */}
        <div className="ml-auto flex items-center gap-3">
          <span className="text-xs font-mono tabular-nums text-ink-muted hidden xl:inline">
            Lifetime {saveMeta.totalFries} • P{saveMeta.farmingPrestiges}
          </span>
          <button
            type="button"
            onClick={() => setOptionsOpen((v) => !v)}
            aria-expanded={optionsOpen}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border inline-flex items-center gap-1.5 transition cursor-pointer ${
              optionsOpen
                ? 'bg-accent-soft text-accent-text border-accent-border'
                : 'bg-surface-subtle hover:bg-surface-hover text-ink-secondary hover:text-ink border-border'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Options</span>
            {activeOptionsCount > 0 && (
              <span className="text-[11px] font-mono tabular-nums px-1.5 py-0 rounded-full bg-surface text-ink-secondary border border-border">
                {activeOptionsCount}
              </span>
            )}
            {optionsOpen ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Secondary Options Row */}
      {optionsOpen && (
        <div className="px-4 py-3 border-t border-border bg-surface-subtle/60 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
            <label className="flex items-start gap-2 text-xs text-ink-secondary cursor-pointer">
              <input
                type="checkbox"
                checked={saveForAscension}
                onChange={(e) => setSaveForAscension(e.target.checked)}
                className="mt-0.5 accent-accent"
              />
              <span>
                <strong className="font-semibold text-ink">Save for Extra Ascension Point</strong>
                <span className="block text-ink-muted">
                  Hold Fries when within 75% of an unbought Ascension Point milestone.
                </span>
              </span>
            </label>

            <label className="flex items-start gap-2 text-xs text-ink-secondary cursor-pointer">
              <input
                type="checkbox"
                checked={prioritizeAutoPlot}
                onChange={(e) => setPrioritizeAutoPlot(e.target.checked)}
                className="mt-0.5 accent-accent"
              />
              <span>
                <strong className="font-semibold text-ink">Prioritize Auto Plot</strong>
                <span className="block text-ink-muted">
                  Buy affordable Auto Plot tiers first for full farm automation.
                </span>
              </span>
            </label>
          </div>

          <span className="text-xs font-mono tabular-nums text-ink-muted xl:hidden">
            Lifetime: {saveMeta.totalFries} • P{saveMeta.farmingPrestiges}
          </span>
        </div>
      )}
    </div>
  );
}
