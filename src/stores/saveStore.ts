import { create } from 'zustand';
import { decodeSaveBytesPipeline } from '../core/save/decoder';
import {
  loadPinnedFileHandle,
  savePinnedFileHandle,
  type FilePickerWindow,
} from '../core/save/fileHandle';
import { autoSelectSaveMappings, scanSaveObject } from '../core/save/scanner';
import type { SaveFieldMapping, SaveImportSession } from '../core/save/types';

interface SaveStore {
  /** Most recently applied save session broadcast to all tools */
  activeSave: SaveImportSession | null;
  /** Draft session currently being inspected in SaveImportModal */
  draftSession: SaveImportSession | null;
  /** File System Access API handle for 1-click refresh */
  pinnedHandle: FileSystemFileHandle | null;
  pinnedFileName: string | null;
  isImportModalOpen: boolean;
  isRefreshing: boolean;
  lastError: {
    message: string;
    sourceLabel: string;
    byteLength: number;
    rawBytes: Uint8Array;
  } | null;

  openImportModal: () => void;
  closeImportModal: () => void;
  hydratePinnedHandle: () => Promise<void>;
  decodeIntoDraft: (
    input: Uint8Array | string,
    sourceLabel: string,
    preferredMapping?: SaveFieldMapping | null,
  ) => Promise<SaveImportSession | null>;
  updateDraftMapping: (updater: (prev: SaveFieldMapping) => SaveFieldMapping) => void;
  commitDraftAsActive: () => SaveImportSession | null;
  pinSaveFile: (preferredMapping?: SaveFieldMapping | null) => Promise<SaveImportSession | null>;
  refreshPinnedSave: (
    preferredMapping?: SaveFieldMapping | null,
  ) => Promise<SaveImportSession | null>;
}

export const useSaveStore = create<SaveStore>((set, get) => ({
  activeSave: null,
  draftSession: null,
  pinnedHandle: null,
  pinnedFileName: null,
  isImportModalOpen: false,
  isRefreshing: false,
  lastError: null,

  openImportModal: () => set({ isImportModalOpen: true }),
  closeImportModal: () => set({ isImportModalOpen: false }),

  hydratePinnedHandle: async () => {
    const handle = await loadPinnedFileHandle();
    if (handle) {
      set({ pinnedHandle: handle, pinnedFileName: handle.name });
    }
  },

  decodeIntoDraft: async (input, sourceLabel, preferredMapping = null) => {
    const rawBytes =
      input instanceof Uint8Array ? input : new TextEncoder().encode(String(input || ''));
    try {
      const { rootObj, formatSummary } = await decodeSaveBytesPipeline(rawBytes);
      const scan = scanSaveObject(rootObj);
      const mapping = autoSelectSaveMappings(scan, preferredMapping);
      const session: SaveImportSession = {
        rootObj,
        scan,
        mapping,
        formatSummary,
        sourceLabel,
        byteLength: rawBytes.length,
        importedAt: Date.now(),
      };
      set({ draftSession: session, lastError: null });
      return session;
    } catch (err) {
      set({
        draftSession: null,
        lastError: {
          message: err instanceof Error ? err.message : String(err),
          sourceLabel,
          byteLength: rawBytes.length,
          rawBytes,
        },
      });
      return null;
    }
  },

  updateDraftMapping: (updater) =>
    set((s) => {
      if (!s.draftSession) return s;
      return {
        draftSession: {
          ...s.draftSession,
          mapping: updater(structuredClone(s.draftSession.mapping)),
        },
      };
    }),

  commitDraftAsActive: () => {
    const draft = get().draftSession;
    if (!draft) return null;
    const committed: SaveImportSession = { ...draft, importedAt: Date.now() };
    set({ activeSave: committed, isImportModalOpen: false });
    return committed;
  },

  pinSaveFile: async (preferredMapping = null) => {
    const picker = (window as FilePickerWindow).showOpenFilePicker;
    if (!picker) return null;
    const [handle] = await picker({
      multiple: false,
      types: [{ description: 'FAPI Save File', accept: { 'text/plain': ['.txt'] } }],
    });
    if (!handle) return null;
    await savePinnedFileHandle(handle);
    set({ pinnedHandle: handle, pinnedFileName: handle.name });
    const file = await handle.getFile();
    const buf = await file.arrayBuffer();
    return get().decodeIntoDraft(new Uint8Array(buf), file.name, preferredMapping);
  },

  refreshPinnedSave: async (preferredMapping = null) => {
    const handle = get().pinnedHandle;
    if (!handle) return null;
    set({ isRefreshing: true });
    try {
      const file = await handle.getFile();
      const buf = await file.arrayBuffer();
      const rawBytes = new Uint8Array(buf);
      const { rootObj, formatSummary } = await decodeSaveBytesPipeline(rawBytes);
      const scan = scanSaveObject(rootObj);
      const mapping = autoSelectSaveMappings(scan, preferredMapping);
      const session: SaveImportSession = {
        rootObj,
        scan,
        mapping,
        formatSummary,
        sourceLabel: file.name,
        byteLength: rawBytes.length,
        importedAt: Date.now(),
      };
      set({ activeSave: session, draftSession: session, lastError: null, isRefreshing: false });
      return session;
    } catch (err) {
      set({ isRefreshing: false });
      throw err;
    }
  },
}));
