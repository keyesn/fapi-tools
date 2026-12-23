import { RefreshCw, Upload } from 'lucide-react';
import { useSaveStore } from '../../stores/saveStore';
import { useToastStore } from '../../stores/toastStore';
import { useFrySplitterStore } from '../../tools/fry-splitter/store/frySplitterStore';
import { Button } from '../ui/Button';

export function SaveStatusPill() {
  const activeSave = useSaveStore((s) => s.activeSave);
  const pinnedHandle = useSaveStore((s) => s.pinnedHandle);
  const pinnedFileName = useSaveStore((s) => s.pinnedFileName);
  const isRefreshing = useSaveStore((s) => s.isRefreshing);
  const openImportModal = useSaveStore((s) => s.openImportModal);
  const refreshPinnedSave = useSaveStore((s) => s.refreshPinnedSave);
  const showToast = useToastStore((s) => s.showToast);
  const savedFieldMapping = useFrySplitterStore((s) => s.savedFieldMapping);

  const handleQuickRefresh = async () => {
    try {
      const session = await refreshPinnedSave(savedFieldMapping);
      if (session) {
        showToast(`Refreshed ${session.sourceLabel} from disk!`, '🔄');
      }
    } catch (err) {
      showToast(
        `Refresh failed: ${err instanceof Error ? err.message : 'Could not read pinned file'}`,
        '⚠️',
      );
    }
  };

  return (
    <div className="flex items-center gap-2">
      {pinnedHandle && (
        <Button
          variant="emerald"
          onClick={handleQuickRefresh}
          disabled={isRefreshing}
          title={`Re-read pinned ${pinnedFileName ?? 'fapi-save.txt'} directly from disk`}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>Refresh Save</span>
        </Button>
      )}

      <Button variant="primary" onClick={openImportModal}>
        <Upload className="w-3.5 h-3.5" />
        <span>{activeSave ? 'Save Synced' : 'Import Save'}</span>
      </Button>
    </div>
  );
}
