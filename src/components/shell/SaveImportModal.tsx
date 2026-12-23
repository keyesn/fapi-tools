import { useRef, useState } from 'react';
import { Clipboard, Copy, FileUp, Pin } from 'lucide-react';
import { BigNum } from '../../core/bignum/bigNum';
import { formatBytesDiagnostic } from '../../core/save/decoder';
import { supportsFileSystemPicker } from '../../core/save/fileHandle';
import { DEFAULT_UPGRADES } from '../../data/upgrades';
import { useSaveStore } from '../../stores/saveStore';
import { useToastStore } from '../../stores/toastStore';
import { useFrySplitterStore } from '../../tools/fry-splitter/store/frySplitterStore';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

const WINDOWS_SAVE_PATH = '%APPDATA%\\..\\LocalLow\\Oni Gaming\\Farmer Against Potatoes Idle';

export function SaveImportModal() {
  const open = useSaveStore((s) => s.isImportModalOpen);
  const closeImportModal = useSaveStore((s) => s.closeImportModal);
  const draftSession = useSaveStore((s) => s.draftSession);
  const lastError = useSaveStore((s) => s.lastError);
  const pinnedFileName = useSaveStore((s) => s.pinnedFileName);
  const decodeIntoDraft = useSaveStore((s) => s.decodeIntoDraft);
  const updateDraftMapping = useSaveStore((s) => s.updateDraftMapping);
  const commitDraftAsActive = useSaveStore((s) => s.commitDraftAsActive);
  const pinSaveFile = useSaveStore((s) => s.pinSaveFile);
  const showToast = useToastStore((s) => s.showToast);
  const savedFieldMapping = useFrySplitterStore((s) => s.savedFieldMapping);

  const [pasteText, setPasteText] = useState('');
  const [selectedLabel, setSelectedLabel] = useState('');
  const [showInspector, setShowInspector] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    setSelectedLabel(`Selected: ${file.name} (${file.size.toLocaleString()} bytes)`);
    const reader = new FileReader();
    reader.onload = async () => {
      if (reader.result instanceof ArrayBuffer) {
        await decodeIntoDraft(new Uint8Array(reader.result), file.name, savedFieldMapping);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handlePinFile = async () => {
    try {
      const session = await pinSaveFile(savedFieldMapping);
      if (session) {
        setSelectedLabel(
          `Pinned: ${session.sourceLabel} (${session.byteLength.toLocaleString()} bytes)`,
        );
        showToast(
          `Pinned ${session.sourceLabel} — use "Refresh Save" in the header anytime!`,
          '📌',
        );
      }
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        showToast(`Could not pin file: ${err.message}`, '⚠️');
      }
    }
  };

  const handlePasteClipboard = async () => {
    try {
      const clip = (await navigator.clipboard.readText()).trim();
      if (!clip) {
        showToast('Clipboard is empty — type "copysave" in FAPI first', 'ℹ️');
        return;
      }
      setPasteText(clip);
      await decodeIntoDraft(clip, 'clipboard (copysave)', savedFieldMapping);
    } catch {
      showToast('Clipboard permission denied — paste manually with Ctrl+V', '⚠️');
    }
  };

  const handleApply = () => {
    const committed = commitDraftAsActive();
    if (committed) {
      showToast(`Broadcasted ${committed.sourceLabel} to all tools!`, '✅');
    }
  };

  const availCandidate = draftSession?.scan.fryCandidates.find(
    (c) => c.path === draftSession.mapping.availFryPath,
  );

  return (
    <Modal
      open={open}
      onClose={closeImportModal}
      title="Import FAPI Game Save (Global Sync)"
      subtitle="Decoded once in the shell and broadcast to Fry Splitter and all future FAPI tools."
      maxWidthClass="max-w-3xl"
      footer={
        <>
          <Button variant="secondary" onClick={closeImportModal}>
            Cancel
          </Button>
          <Button variant="primary" disabled={!draftSession} onClick={handleApply}>
            Apply Save to Tools
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {/* Windows Save Path Box */}
        <div className="p-3.5 rounded-xl bg-surface-subtle border border-border flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="space-y-0.5">
            <div className="text-ink-muted font-semibold">Default Windows Save Folder</div>
            <code className="font-mono text-xs text-accent-text break-all">
              {WINDOWS_SAVE_PATH}
            </code>
          </div>
          <Button
            size="xs"
            onClick={() => {
              navigator.clipboard?.writeText(WINDOWS_SAVE_PATH);
              showToast('Windows save path copied!', '📋');
            }}
          >
            <Copy className="w-3.5 h-3.5" /> Copy Path
          </Button>
        </div>

        {/* Two Input Methods */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2.5">
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFile(e.dataTransfer.files?.[0]);
              }}
              className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition ${
                isDragging
                  ? 'border-accent bg-accent-soft'
                  : 'border-border-strong hover:border-accent bg-surface-subtle/70'
              }`}
            >
              <FileUp className="w-6 h-6 mx-auto text-accent-text mb-2" />
              <div className="text-[13px] font-semibold text-ink">
                Drop `fapi-save.txt` or click to browse
              </div>
              <div className="text-xs text-ink-muted mt-1">
                {selectedLabel || 'Reads raw ArrayBuffer (JSON, Base64, GZip, Zlib)'}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.json,.sav"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
            </div>

            {supportsFileSystemPicker() && (
              <Button variant="emerald" className="w-full" onClick={handlePinFile}>
                <Pin className="w-3.5 h-3.5" />
                <span>
                  {pinnedFileName
                    ? `Pinned: ${pinnedFileName} (1-Click Refresh active)`
                    : 'Pin fapi-save.txt for 1-Click Refresh'}
                </span>
              </Button>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[13px] font-medium text-ink-secondary">
                Or paste `copysave` string
              </label>
              <Button size="xs" onClick={handlePasteClipboard}>
                <Clipboard className="w-3.5 h-3.5" /> Paste Clipboard
              </Button>
            </div>
            <textarea
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              rows={4}
              placeholder="Paste exported FAPI save text here..."
              className="w-full rounded-xl bg-surface-subtle border border-border-strong focus:border-accent focus:outline-none p-2.5 text-xs font-mono text-ink placeholder:text-ink-muted"
            />
            <Button
              variant="secondary"
              size="xs"
              className="w-full"
              onClick={() => {
                if (!pasteText.trim()) {
                  showToast('Paste a save string first', 'ℹ️');
                  return;
                }
                void decodeIntoDraft(pasteText.trim(), 'pasted save string', savedFieldMapping);
              }}
            >
              Decode Pasted Save
            </Button>
          </div>
        </div>

        {/* Status / Diagnostics */}
        {lastError && (
          <div className="p-3.5 rounded-xl bg-danger-soft border border-danger-border text-danger-text text-xs space-y-1.5">
            <div className="font-semibold">
              ⚠ Could not decode {lastError.sourceLabel} ({lastError.byteLength.toLocaleString()}{' '}
              bytes)
            </div>
            <div>{lastError.message}</div>
            <details className="pt-1">
              <summary className="cursor-pointer font-semibold text-accent-text hover:underline">
                Diagnostic Byte Header (First 64 bytes Hex / ASCII)
              </summary>
              <div className="mt-1.5 p-2.5 rounded-lg bg-surface border border-danger-border font-mono text-xs text-ink-secondary space-y-1 overflow-x-auto">
                <div>
                  <span className="text-ink-muted">HEX:</span>{' '}
                  {formatBytesDiagnostic(lastError.rawBytes).hex || '(empty)'}
                </div>
                <div>
                  <span className="text-ink-muted">ASC:</span>{' '}
                  {formatBytesDiagnostic(lastError.rawBytes).ascii || '(empty)'}
                </div>
              </div>
            </details>
          </div>
        )}

        {draftSession && (
          <div className="space-y-3">
            <div className="p-3.5 rounded-xl bg-positive-soft border border-positive-border text-positive-text text-xs space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold">
                  ✓ Decoded {draftSession.sourceLabel} ({draftSession.byteLength.toLocaleString()}{' '}
                  bytes)
                </span>
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-surface/70 border border-positive-border">
                  {draftSession.formatSummary}
                </span>
              </div>
              <div className="text-ink-secondary">
                Available Fries:{' '}
                <strong className="font-mono text-accent-text">
                  {availCandidate ? BigNum.format(availCandidate.bn) : 'Not mapped'}
                </strong>{' '}
                • Found <strong>{draftSession.scan.fryCandidates.length}</strong> Fry fields and{' '}
                <strong>{draftSession.scan.upgradeSources.length}</strong> upgrade collections.
              </div>
            </div>

            <div className="rounded-xl border border-border bg-surface-subtle/60 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowInspector((v) => !v)}
                className="w-full px-3.5 py-2.5 text-left text-[13px] font-medium text-ink-secondary hover:bg-surface-hover flex items-center justify-between cursor-pointer"
              >
                <span>Raw Save Field Inspector &amp; Index Remapper</span>
                <span className="text-accent-text text-xs font-semibold">
                  {showInspector ? 'Hide ▲' : 'Show ▼'}
                </span>
              </button>

              {showInspector && (
                <div className="p-3.5 border-t border-border space-y-3 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="space-y-1">
                      <span className="text-xs text-ink-muted">Available Fries Field</span>
                      <select
                        value={draftSession.mapping.availFryPath}
                        onChange={(e) =>
                          updateDraftMapping((m) => ({ ...m, availFryPath: e.target.value }))
                        }
                        className="w-full rounded-lg bg-surface border border-border-strong px-2.5 py-1.5 text-xs font-mono text-ink"
                      >
                        {draftSession.scan.fryCandidates.map((c) => (
                          <option key={c.path} value={c.path}>
                            {c.path} ({BigNum.format(c.bn)})
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="space-y-1">
                      <span className="text-xs text-ink-muted">Regular Shop Source</span>
                      <select
                        value={draftSession.mapping.regSourcePath}
                        onChange={(e) =>
                          updateDraftMapping((m) => ({ ...m, regSourcePath: e.target.value }))
                        }
                        className="w-full rounded-lg bg-surface border border-border-strong px-2.5 py-1.5 text-xs font-mono text-ink"
                      >
                        {draftSession.scan.upgradeSources.map((s) => (
                          <option key={s.path} value={s.path}>
                            {s.path}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div className="max-h-48 overflow-y-auto divide-y divide-border border border-border rounded-lg">
                    {DEFAULT_UPGRADES.map((upg) => {
                      const srcPath =
                        upg.shop === 'unique'
                          ? draftSession.mapping.uniqSourcePath
                          : draftSession.mapping.regSourcePath;
                      const src = draftSession.scan.upgradeSources.find((s) => s.path === srcPath);
                      const chosen = draftSession.mapping.upgradeKeyMap[upg.id] ?? '';
                      return (
                        <div
                          key={upg.id}
                          className="px-2.5 py-1.5 flex items-center justify-between gap-2 bg-surface/60"
                        >
                          <span className="text-xs text-ink-secondary truncate">{upg.name}</span>
                          <select
                            value={chosen}
                            onChange={(e) =>
                              updateDraftMapping((m) => ({
                                ...m,
                                upgradeKeyMap: { ...m.upgradeKeyMap, [upg.id]: e.target.value },
                              }))
                            }
                            className="rounded bg-surface-subtle border border-border-strong px-2 py-1 text-xs font-mono text-ink max-w-[240px]"
                          >
                            <option value="">(Unmapped)</option>
                            {src?.entries.map((entry) => (
                              <option key={entry.key} value={entry.key}>
                                {entry.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
