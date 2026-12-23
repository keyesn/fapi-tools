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
    <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl space-y-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-white">Inputs &amp; Strategy</h2>
        <span className="text-[11px] font-mono text-slate-400">
          Lifetime: {saveMeta.totalFries} • P{saveMeta.farmingPrestiges}
        </span>
      </div>

      {/* Available Fries Input */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="friesInput" className="text-xs font-semibold text-slate-300">
            Available Fries Budget
          </label>
          <span className="text-[11px] font-mono text-amber-400">
            Parsed: {BigNum.format(parsedFries)}
          </span>
        </div>
        <input
          id="friesInput"
          type="text"
          value={availableFriesStr}
          onChange={(e) => setAvailableFriesStr(e.target.value)}
          placeholder="e.g. 2.17e19, 500b, 1e130"
          className="w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-500 focus:outline-none px-3.5 py-2.5 text-sm font-mono font-bold text-amber-300"
        />
      </div>

      {/* Playstyle Toggle */}
      <div className="space-y-1.5">
        <div className="text-xs font-semibold text-slate-300">Playstyle / Goal</div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setStrategy('balanced')}
            className={`px-3 py-2.5 rounded-xl text-left border transition cursor-pointer ${
              strategy === 'balanced'
                ? 'bg-amber-500/15 border-amber-500/50 text-amber-200'
                : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
          >
            <div className="text-xs font-bold">⚖️ Balanced</div>
            <div className="text-[10px] opacity-80 mt-0.5">Main Game milestones + Farm growth</div>
          </button>

          <button
            type="button"
            onClick={() => setStrategy('farm')}
            className={`px-3 py-2.5 rounded-xl text-left border transition cursor-pointer ${
              strategy === 'farm'
                ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-200'
                : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
          >
            <div className="text-xs font-bold">🌾 Pure Farm</div>
            <div className="text-[10px] opacity-80 mt-0.5">
              Maximize Fries/hr &amp; Farming loop
            </div>
          </button>
        </div>
      </div>

      {/* Unique Corner Budget Cap Slider */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-300">Unique Corner Soft Cap</span>
          <span className="font-mono font-bold text-purple-300">{uniqueCapPct}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={50}
          step={1}
          value={uniqueCapPct}
          onChange={(e) => setUniqueCapPct(Number(e.target.value))}
          className="w-full accent-purple-400 cursor-pointer"
        />
        <p className="text-[11px] text-slate-400">
          Community 10% rule: cap Unique shop spending to {uniqueCapPct}% of available Fries unless
          a Milestone exception applies.
        </p>
      </div>

      {/* Priority Toggles */}
      <div className="space-y-2.5 pt-2 border-t border-slate-800">
        <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={saveForAscension}
            onChange={(e) => setSaveForAscension(e.target.checked)}
            className="mt-0.5 accent-amber-500"
          />
          <span>
            <strong className="text-white">Save for Extra Ascension Point</strong>
            <span className="block text-[11px] text-slate-400">
              Hold Fries when within 75% of an unbought Ascension Point milestone.
            </span>
          </span>
        </label>

        <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={prioritizeAutoPlot}
            onChange={(e) => setPrioritizeAutoPlot(e.target.checked)}
            className="mt-0.5 accent-amber-500"
          />
          <span>
            <strong className="text-white">Prioritize Auto Plot</strong>
            <span className="block text-[11px] text-slate-400">
              Buy affordable Auto Plot tiers first for full farm automation.
            </span>
          </span>
        </label>
      </div>
    </div>
  );
}
