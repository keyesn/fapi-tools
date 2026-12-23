# Web Platform APIs

## `DecompressionStream` deadlocks if `writable` is awaited before consuming `readable`

- **source:** [Streams API concepts — Backpressure (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Concepts#backpressure)
- **tags:** `web standard / MDN`
- **scope:** WHATWG Compression Streams / Streams API (Node 22 & Chromium)
- **added:** 2026-12-23
- **last-checked:** 2026-12-23 — unchanged
- **excerpt:**
  - "When a stream later in the chain is still busy and isn't yet ready to accept more chunks, it sends a signal backwards through the chain to tell earlier transform streams (or the original source) to slow down delivery so that you don't end up with a bottleneck anywhere." _(Verified empirically on `fapi-save.txt` in Node 22: sequentially awaiting `writer.write(chunk)` / `writer.close()` before reading `ds.readable` hangs once the readable queue hits its high water mark; consuming `new Response(ds.readable).arrayBuffer()` concurrently via `Promise.all` resolves the deadlock.)_
