import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { DEFAULT_UPGRADES } from '../../../data/upgrades';
import { useToastStore } from '../../../stores/toastStore';
import { useFrySplitterStore } from '../store/frySplitterStore';

interface CostOverrideModalProps {
  upgradeId: string | null;
  onClose: () => void;
}

export function CostOverrideModal({ upgradeId, onClose }: CostOverrideModalProps) {
  const costOverrides = useFrySplitterStore((s) => s.costOverrides);
  const setCostOverride = useFrySplitterStore((s) => s.setCostOverride);
  const showToast = useToastStore((s) => s.showToast);

  const upg = DEFAULT_UPGRADES.find((u) => u.id === upgradeId) ?? null;
  const [value, setValue] = useState('');

  useEffect(() => {
    if (upgradeId) {
      setValue(costOverrides[upgradeId] ?? '');
    }
  }, [upgradeId, costOverrides]);

  const handleSave = () => {
    if (!upgradeId) return;
    setCostOverride(upgradeId, value.trim() || null);
    showToast(value.trim() ? 'Cost override saved' : 'Cost override cleared', '🎯');
    onClose();
  };

  return (
    <Modal
      open={Boolean(upg)}
      onClose={onClose}
      title={upg ? `Override Next Cost — ${upg.name}` : 'Override Next Cost'}
      subtitle="Enter the exact next-level cost shown in-game, or leave blank to use the built-in exact formula."
      footer={
        <>
          <Button
            variant="danger"
            onClick={() => {
              if (upgradeId) setCostOverride(upgradeId, null);
              showToast('Cost override cleared', '🔄');
              onClose();
            }}
          >
            Clear Override
          </Button>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave}>
            Save Override
          </Button>
        </>
      }
    >
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-300">Exact Next Cost</label>
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="e.g. 4.25e17"
          autoFocus
          className="w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-500 focus:outline-none px-3 py-2 text-sm font-mono text-amber-300"
        />
      </div>
    </Modal>
  );
}
