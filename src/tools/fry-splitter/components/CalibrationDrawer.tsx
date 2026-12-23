import { RotateCcw } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Drawer } from '../../../components/ui/Drawer';
import { DEFAULT_UPGRADES } from '../../../data/upgrades';
import { useToastStore } from '../../../stores/toastStore';
import { useFrySplitterStore } from '../store/frySplitterStore';

interface CalibrationDrawerProps {
  open: boolean;
  onToggle: () => void;
}

export function CalibrationDrawer({ open, onToggle }: CalibrationDrawerProps) {
  const customFormulas = useFrySplitterStore((s) => s.customFormulas);
  const strategy = useFrySplitterStore((s) => s.strategy);
  const setCustomFormula = useFrySplitterStore((s) => s.setCustomFormula);
  const resetCustomFormulas = useFrySplitterStore((s) => s.resetCustomFormulas);
  const showToast = useToastStore((s) => s.showToast);

  return (
    <Drawer
      open={open}
      onToggle={onToggle}
      title="Formula Calibration & Weight Overrides"
      subtitle="Override base cost, scaling multiplier, or ROI weight for any upgrade if a game patch shifts formulas."
      actions={
        <Button
          size="xs"
          variant="danger"
          onClick={() => {
            resetCustomFormulas();
            showToast('Cleared custom formulas & cost overrides', '🔄');
          }}
        >
          <RotateCcw className="w-3 h-3" /> Reset All
        </Button>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 text-[11px] text-slate-400">
              <th className="py-2 pr-3">Upgrade</th>
              <th className="py-2 px-2">Base Cost Override</th>
              <th className="py-2 px-2">Mult Override</th>
              <th className="py-2 pl-2">Weight ({strategy})</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {DEFAULT_UPGRADES.filter((u) => u.id !== 'uniq_main_game').map((upg) => {
              const custom = customFormulas[upg.id] ?? {};
              return (
                <tr key={upg.id}>
                  <td className="py-2 pr-3 font-medium text-slate-200">{upg.name}</td>
                  <td className="py-2 px-2">
                    <input
                      type="text"
                      value={custom.baseCost ?? ''}
                      placeholder={upg.baseCost || 'exact'}
                      onChange={(e) => setCustomFormula(upg.id, { baseCost: e.target.value })}
                      className="w-28 rounded bg-slate-950 border border-slate-700 px-2 py-1 font-mono text-[11px] text-amber-300"
                    />
                  </td>
                  <td className="py-2 px-2">
                    <input
                      type="number"
                      step="0.01"
                      value={custom.costMult ?? ''}
                      placeholder={String(upg.costMult)}
                      onChange={(e) =>
                        setCustomFormula(upg.id, {
                          costMult: e.target.value ? Number(e.target.value) : undefined,
                        })
                      }
                      className="w-24 rounded bg-slate-950 border border-slate-700 px-2 py-1 font-mono text-[11px] text-slate-200"
                    />
                  </td>
                  <td className="py-2 pl-2">
                    <input
                      type="number"
                      step="0.05"
                      value={custom.weightOverride ?? ''}
                      placeholder={String(upg.weights[strategy])}
                      onChange={(e) =>
                        setCustomFormula(upg.id, {
                          weightOverride: e.target.value ? Number(e.target.value) : undefined,
                        })
                      }
                      className="w-24 rounded bg-slate-950 border border-slate-700 px-2 py-1 font-mono text-[11px] text-emerald-300"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Drawer>
  );
}
