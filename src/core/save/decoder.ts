import type { DecodedSaveResult, RawSaveObject } from './types';

export function formatBytesDiagnostic(
  bytes: Uint8Array,
  maxBytes = 64,
): { hex: string; ascii: string } {
  const slice = bytes.slice(0, maxBytes);
  const hex = Array.from(slice)
    .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
    .join(' ');
  const ascii = Array.from(slice)
    .map((b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : '.'))
    .join('');
  return { hex, ascii };
}

export async function decompressStreamBytes(
  uint8Arr: Uint8Array,
  format: 'gzip' | 'deflate' | 'deflate-raw',
): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error(`Environment does not support native ${format} DecompressionStream.`);
  }
  const ds = new DecompressionStream(format);
  const writer = ds.writable.getWriter();
  const copy = new Uint8Array(uint8Arr.byteLength);
  copy.set(uint8Arr);
  const [buf] = await Promise.all([
    new Response(ds.readable).arrayBuffer(),
    writer.write(copy).then(() => writer.close()),
  ]);
  return new Uint8Array(buf);
}

export function base64ToUint8Array(b64Str: string): Uint8Array {
  let cleaned = b64Str.trim().replace(/\s+/g, '');
  cleaned = cleaned.replace(/-/g, '+').replace(/_/g, '/');
  while (cleaned.length % 4 !== 0) cleaned += '=';
  const binStr = atob(cleaned);
  const out = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i++) {
    out[i] = binStr.charCodeAt(i);
  }
  return out;
}

export function decodeTextFromBytes(uint8Arr: Uint8Array): string {
  if (uint8Arr.length >= 2 && uint8Arr[0] === 0xff && uint8Arr[1] === 0xfe) {
    return new TextDecoder('utf-16le').decode(uint8Arr.subarray(2));
  }
  if (uint8Arr.length >= 2 && uint8Arr[0] === 0xfe && uint8Arr[1] === 0xff) {
    return new TextDecoder('utf-16be').decode(uint8Arr.subarray(2));
  }
  if (
    uint8Arr.length >= 3 &&
    uint8Arr[0] === 0xef &&
    uint8Arr[1] === 0xbb &&
    uint8Arr[2] === 0xbf
  ) {
    return new TextDecoder('utf-8').decode(uint8Arr.subarray(3));
  }
  if (uint8Arr.length >= 8 && uint8Arr[1] === 0x00 && uint8Arr[3] === 0x00) {
    return new TextDecoder('utf-16le').decode(uint8Arr);
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(uint8Arr);
}

export function extractBalancedJsonSubstring(str: string): string | null {
  const firstBrace = str.indexOf('{');
  const lastBrace = str.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return str.slice(firstBrace, lastBrace + 1);
  }
  return null;
}

function asRawSaveObject(parsed: unknown): RawSaveObject {
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    return parsed as RawSaveObject;
  }
  throw new Error('Decoded JSON payload is not an object.');
}

export async function decodeSaveBytesPipeline(rawBytes: Uint8Array): Promise<DecodedSaveResult> {
  const stages: string[] = [];
  let currentBytes = rawBytes;

  // Stage 1: Raw GZip magic header (0x1F 0x8B)
  if (currentBytes.length >= 2 && currentBytes[0] === 0x1f && currentBytes[1] === 0x8b) {
    currentBytes = await decompressStreamBytes(currentBytes, 'gzip');
    stages.push('Raw GZip (0x1F 0x8B)');
  }
  // Stage 2: Raw Zlib/Deflate magic header (0x78 ...)
  else if (
    currentBytes.length >= 2 &&
    currentBytes[0] === 0x78 &&
    (currentBytes[1] === 0x01 || currentBytes[1] === 0x9c || currentBytes[1] === 0xda)
  ) {
    try {
      currentBytes = await decompressStreamBytes(currentBytes, 'deflate');
      stages.push('Raw Zlib/Deflate (0x78)');
    } catch {
      currentBytes = await decompressStreamBytes(currentBytes, 'deflate-raw');
      stages.push('Raw Deflate-Raw');
    }
  }

  const text = decodeTextFromBytes(currentBytes).trim();
  if (!text) {
    throw new Error('File decoded to empty content.');
  }

  // Direct JSON check (including FAPI's trailing 44-char SHA-256 checksum after closing '}')
  if (text.startsWith('{') || text.startsWith('[')) {
    try {
      const obj = asRawSaveObject(JSON.parse(text));
      stages.push('UTF-8/16 JSON');
      return { rootObj: obj, formatSummary: stages.join(' → ') };
    } catch {
      const balanced = extractBalancedJsonSubstring(text);
      if (balanced) {
        const obj = asRawSaveObject(JSON.parse(balanced));
        const trailingLen = text.length - (text.lastIndexOf('}') + 1);
        stages.push(
          trailingLen > 0
            ? `FAPI JSON (stripped ${trailingLen}-char checksum)`
            : 'Trimmed JSON Payload',
        );
        return { rootObj: obj, formatSummary: stages.join(' → ') };
      }
    }
  }

  // Stage 3: Strip optional prefix wrappers before Base64
  let b64Candidate = text;
  const prefixColon = text.indexOf(':');
  if (prefixColon > 0 && prefixColon < 32 && !text.startsWith('eyJ') && !text.startsWith('H4sI')) {
    b64Candidate = text.slice(prefixColon + 1).trim();
    stages.push(`Stripped prefix "${text.slice(0, prefixColon + 1)}"`);
  }

  // Stage 4: Base64 decode -> optional GZip/Zlib -> JSON
  if (/^[A-Za-z0-9+/=_\-\r\n]+$/.test(b64Candidate) && b64Candidate.length >= 16) {
    try {
      let decodedBytes = base64ToUint8Array(b64Candidate);
      stages.push('Base64 Decoded');

      if (decodedBytes.length >= 2 && decodedBytes[0] === 0x1f && decodedBytes[1] === 0x8b) {
        decodedBytes = await decompressStreamBytes(decodedBytes, 'gzip');
        stages.push('GZip Decompressed');
      } else if (
        decodedBytes.length >= 2 &&
        decodedBytes[0] === 0x78 &&
        (decodedBytes[1] === 0x01 || decodedBytes[1] === 0x9c || decodedBytes[1] === 0xda)
      ) {
        try {
          decodedBytes = await decompressStreamBytes(decodedBytes, 'deflate');
          stages.push('Zlib Decompressed');
        } catch {
          decodedBytes = await decompressStreamBytes(decodedBytes, 'deflate-raw');
          stages.push('Deflate-Raw Decompressed');
        }
      }

      const innerText = decodeTextFromBytes(decodedBytes).trim();
      if (innerText.startsWith('{') || innerText.startsWith('[')) {
        const obj = asRawSaveObject(JSON.parse(innerText));
        stages.push('JSON Parsed');
        return { rootObj: obj, formatSummary: stages.join(' → ') };
      }
      const balancedInner = extractBalancedJsonSubstring(innerText);
      if (balancedInner) {
        const obj = asRawSaveObject(JSON.parse(balancedInner));
        stages.push('Extracted JSON');
        return { rootObj: obj, formatSummary: stages.join(' → ') };
      }
    } catch {
      // Fall through to embedded JSON extraction
    }
  }

  // Stage 5: Last-resort balanced JSON extraction
  const embeddedJson = extractBalancedJsonSubstring(text);
  if (embeddedJson) {
    try {
      const obj = asRawSaveObject(JSON.parse(embeddedJson));
      stages.push('Extracted Embedded JSON');
      return { rootObj: obj, formatSummary: stages.join(' → ') };
    } catch {
      // Fall through to error
    }
  }

  // Unity NRBF BinaryFormatter header check
  if (
    rawBytes.length >= 9 &&
    rawBytes[0] === 0x00 &&
    rawBytes[1] === 0x01 &&
    rawBytes[5] === 0xff &&
    rawBytes[6] === 0xff
  ) {
    throw new Error(
      'Detected Unity BinaryFormatter (.NET NRBF) binary save format. Use the in-game "Export Save" button to copy the text string, or paste the exported string into the text box.',
    );
  }

  throw new Error(
    'Unrecognized save container format (not plain JSON, Base64 JSON, GZip, or Zlib).',
  );
}
