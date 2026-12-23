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

  const parsedFries = BigNum.parse(availableFriesStr);

  return (
    <div className="lg:col-span-5 rounded-2xl border border-border bg-surface p-5 shadow-xs space-y-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-ink">Inputs &amp; Strategy</h2>
        <span className="text-xs font-mono tabular-nums text-ink-muted">
          Lifetime: {saveMeta.totalFries} • P{saveMeta.farmingPrestiges}
        </span>
      </div>

      {/* Available Fries Input */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="friesInput" className="text-[13px] font-medium text-ink-secondary">
            Available Fries Budget
          </label>
          <span className="text-xs font-mono tabular-nums text-accent-text font-medium">
            Parsed: {BigNum.format(parsedFries)}
          </span>
        </div>
        <input
          id="friesInput"
          type="text"
          value={availableFriesStr}
          onChange={(e) => setAvailableFriesStr(e.target.value)}
          placeholder="e.g. 2.17e19, 500b, 1e130"
          className="w-full rounded-xl bg-surface-subtle border border-border-strong focus:border-accent focus:outline-none px-3.5 py-2.5 text-base font-mono tabular-nums font-semibold text-accent-text placeholder:text-ink-muted"
        />
      </div>

      {/* Playstyle Toggle */}
      <div className="space-y-2">
        <div className="text-[13px] font-medium text-ink-secondary">Playstyle / Goal</div>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setStrategy('balanced')}
            className={`px-3.5 py-2.5 rounded-xl text-left border transition cursor-pointer ${
              strategy === 'balanced'
                ? 'bg-accent-soft border-accent-border text-accent-text'
                : 'bg-surface-subtle border-border text-ink-secondary hover:border-border-strong hover:text-ink'
            }`}
          >
            <div className="text-[13px] font-semibold">⚖️ Balanced</div>
            <div className="text-xs opacity-85 mt-0.5">Main Game milestones + Farm growth</div>
          </button>

          <button
            type="button"
            onClick={() => setStrategy('farm')}
            className={`px-3.5 py-2.5 rounded-xl text-left border transition cursor-pointer ${
              strategy === 'farm'
                ? 'bg-positive-soft border-positive-border text-positive-text'
                : 'bg-surface-subtle border-border text-ink-secondary hover:border-border-strong hover:text-ink'
            }`}
          >
            <div className="text-[13px] font-semibold">🌾 Pure Farm</div>
            <div className="text-xs opacity-85 mt-0.5">Maximize Fries/hr &amp; Farming loop</div>
          </button>
        </div>
      </div>

      {/* Unique Corner Budget Cap Slider */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[13px]">
          <span className="font-medium text-ink-secondary">Unique Corner Soft Cap</span>
          <span className="font-mono tabular-nums font-semibold text-unique-text">
            {uniqueCapPct}%
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={50}
          step={1}
          value={uniqueCapPct}
          onChange={(e) => setUniqueCapPct(Number(e.target.value))}
          className="w-full accent-unique-bar cursor-pointer"
        />
        <p className="text-xs text-ink-muted leading-relaxed">
          Community 10% rule: cap Unique shop spending to {uniqueCapPct}% of available Fries unless
          a Milestone exception applies.
        </p>
      </div>

      {/* Priority Toggles */}
      <div className="space-y-3 pt-3 border-t border-border">
        <label className="flex items-start gap-2.5 text-[13px] text-ink-secondary cursor-pointer">
          <input
            type="checkbox"
            checked={saveForAscension}
            onChange={(e) => setSaveForAscension(e.target.checked)}
            className="mt-1 accent-accent"
          />
          <span>
            <strong className="font-semibold text-ink">Save for Extra Ascension Point</strong>
            <span className="block text-xs text-ink-muted mt-0.5">
              Hold Fries when within 75% of an unbought Ascension Point milestone.
            </span>
          </span>
        </label>

        <label className="flex items-start gap-2.5 text-[13px] text-ink-secondary cursor-pointer">
          <input
            type="checkbox"
            checked={prioritizeAutoPlot}
            onChange={(e) => setPrioritizeAutoPlot(e.target.checked)}
            className="mt-1 accent-accent"
          />
          <span>
            <strong className="font-semibold text-ink">Prioritize Auto Plot</strong>
            <span className="block text-xs text-ink-muted mt-0.5">
              Buy affordable Auto Plot tiers first for full farm automation.
            </span>
          </span>
        </label>
      </div>
    </div>
  );
}
