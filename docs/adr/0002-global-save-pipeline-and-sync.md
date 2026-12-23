---
id: ADR-0002
status: Accepted
date: 2026-12-23
---

# ADR-0002: Global Save Pipeline, Browser-Native Decompression, and Handle Persistence

## Context

In _Farmers Against Potatoes Idle_ (FAPI), players frequently re-import `fapi-save.txt` after every Fryscension. In a multi-tool suite, forcing users to re-upload their save in each tool tab—or re-navigate to `%APPDATA%\..\LocalLow\Oni Gaming\Farmer Against Potatoes Idle` on every run—creates heavy friction. Meanwhile, FAPI saves are raw GZip-compressed UTF-8 JSON with a trailing 44-character Base64 SHA-256 checksum (or Base64-encoded via in-game `copysave`), and existing Fry Splitter users had state saved under legacy `localStorage` keys.

## Decision

1. **Global Save Broadcast (`useSaveStore`):** Own save decoding, diagnostics, and file-handle pinning centrally in `src/stores/saveStore.ts` exposed via the persistent `SaveStatusPill` in `AppShell`. Tools subscribe to `useSaveStore((s) => s.activeSave)` and deduplicate imports via `activeSave.importedAt`.
2. **Browser-Native Decompression (`DecompressionStream`):** Decode raw GZip (`0x1F 0x8B`), Zlib/Deflate (`0x78`), Base64 `copysave`, and UTF-8/UTF-16 payloads in `src/core/save/decoder.ts` using browser-native `DecompressionStream` (consuming `readable` concurrently with `writable` to avoid backpressure deadlocks; see `docs/sources/web-apis.md`), followed by balanced `{...}` extraction to strip FAPI's trailing checksum (see `docs/sources/fapi-mechanics.md`).
3. **Zero-Friction Save Sync:** Support both 1-click clipboard paste (`copysave`) and Chromium File System Access API (`showOpenFilePicker`) handle persistence in IndexedDB (`fapi_tools_handles`) so users can refresh `fapi-save.txt` directly from disk in one click.
4. **Automatic Legacy `localStorage` Migration:** On first load, `src/tools/fry-splitter/store/migrateLegacy.ts` migrates prior `fapi_fry_splitter_v2_0` and `fapi_fry_splitter_v1_8` state into `fapi_tools:fry_splitter:v1`, preserving `customFormulas` and `costOverrides` from `v2_0` while dropping obsolete `v1_8` calibration overrides.

## Alternatives Considered / Rejected

- **Per-tool save importers:** Rejected because it duplicates upload UI/decoder state and forces repeated imports when switching tools.
- **Bundling `pako` or `fflate` for decompression:** Rejected because modern Chromium/Firefox/Safari and Node 22 natively support `DecompressionStream`, keeping the dependency graph lean.
- **Manual file-upload input only:** Rejected because re-browsing to the Windows `LocalLow` save directory after every prestige is tedious; `copysave` paste and IndexedDB-pinned file handles reduce refresh to one click while keeping standard file input as a universal fallback.
- **Start fresh without legacy `localStorage` migration:** Rejected to preserve existing player levels, priorities, and overrides across the single-file-to-SPA refactor.

## Consequences

- **Positive:** One import or refresh updates every FAPI tool consistently; zero third-party compression libraries; smooth upgrade path from legacy HTML versions.
- **Trade-offs / Negative:** 1-click disk refresh via `FileSystemFileHandle` + IndexedDB is Chromium-only (non-Chromium browsers fall back to file upload or `copysave` paste); `DecompressionStream` requires concurrent read/write consumption to avoid stream backpressure hangs.
