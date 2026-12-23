import { useEffect, useState } from 'react';
import { Copy } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { useToastStore } from '../../../stores/toastStore';
import { selectPersistedFrySplitterState, useFrySplitterStore } from '../store/frySplitterStore';
import type { FrySplitterState } from '../types';

interface ProfileModalProps {
  mode: 'export' | 'import' | null;
  onClose: () => void;
}

export function ProfileModal({ mode, onClose }: ProfileModalProps) {
  const importProfileJson = useFrySplitterStore((s) => s.importProfileJson);
  const showToast = useToastStore((s) => s.showToast);
  const [text, setText] = useState('');

  useEffect(() => {
    if (mode === 'export') {
      const snapshot = selectPersistedFrySplitterState(useFrySplitterStore.getState());
      setText(JSON.stringify(snapshot, null, 2));
    } else if (mode === 'import') {
      setText('');
    }
  }, [mode]);

  const handleImport = () => {
    try {
      const parsed = JSON.parse(text) as Partial<FrySplitterState>;
      importProfileJson(parsed);
      showToast('Profile imported successfully!', '✅');
      onClose();
    } catch {
      showToast('Invalid JSON format', '⚠️');
    }
  };

  return (
    <Modal
      open={Boolean(mode)}
      onClose={onClose}
      title={
        mode === 'export' ? 'Export Calculator Profile (JSON)' : 'Import Calculator Profile (JSON)'
      }
      subtitle={
        mode === 'export'
          ? 'Copy this JSON backup of your levels, overrides, and strategy settings.'
          : 'Paste an exported calculator JSON backup below and click Load Profile.'
      }
      footer={
        <>
          <Button
            variant="secondary"
            onClick={() => {
              navigator.clipboard?.writeText(text);
              showToast('Copied JSON to clipboard!', '📋');
            }}
          >
            <Copy className="w-3.5 h-3.5" /> Copy
          </Button>
          {mode === 'import' && (
            <Button variant="primary" onClick={handleImport}>
              Load Profile
            </Button>
          )}
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </>
      }
    >
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        readOnly={mode === 'export'}
        rows={12}
        className="w-full rounded-xl bg-slate-950 border border-slate-700 p-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-amber-500"
      />
    </Modal>
  );
}
