import { birthdayConfig } from '../data/birthdayConfig';
import { soundEngine } from './soundEngine';

export interface PreloadProgress {
  percent: number;
  completedCount: number;
  totalCount: number;
  loadedBytes: number;
  totalBytes: number;
  failedUrls: string[];
  done: boolean;
}

interface AssetItem {
  url: string;
  kind: 'image' | 'audio';
}

const blobUrlCache = new Map<string, string>();
const completedUrls = new Set<string>();

/** Returns the in-memory blob URL for a preloaded asset (works completely offline). */
export function getAssetSrc(originalSrc: string): string {
  return blobUrlCache.get(originalSrc) ?? originalSrc;
}

function concatChunks(chunks: Uint8Array[], totalLen: number): Uint8Array {
  const result = new Uint8Array(totalLen);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return result;
}

async function fetchWithProgress(
  url: string,
  onChunk: (receivedBytes: number, contentLength: number | null) => void
): Promise<{ bytes: Uint8Array; contentType: string; ok: boolean }> {
  const res = await fetch(url, { cache: 'force-cache' });
  const contentType = (res.headers.get('content-type') || '').toLowerCase();

  if (!res.ok || contentType.includes('text/html')) {
    return { bytes: new Uint8Array(0), contentType, ok: false };
  }

  const lenHeader = res.headers.get('content-length');
  const contentLength = lenHeader ? Number(lenHeader) : null;

  if (!res.body) {
    const buf = await res.arrayBuffer();
    const bytes = new Uint8Array(buf);
    onChunk(bytes.byteLength, contentLength ?? bytes.byteLength);
    return { bytes, contentType, ok: true };
  }

  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      received += value.byteLength;
      onChunk(received, contentLength);
    }
  }

  return {
    bytes: concatChunks(chunks, received),
    contentType,
    ok: true,
  };
}

function decodeJsonAudio(bytes: Uint8Array): ArrayBuffer {
  const text = new TextDecoder().decode(bytes);
  const parsed = JSON.parse(text) as { b64: string };
  const binary = window.atob(parsed.b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out.buffer;
}

async function downloadAsset(
  item: AssetItem,
  onByteUpdate: (received: number, expected: number | null) => void
): Promise<boolean> {
  if (completedUrls.has(item.url)) return true;

  const maxAttempts = 3;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const { bytes, contentType, ok } = await fetchWithProgress(item.url, onByteUpdate);

      if (!ok) {
        // Optional audio (e.g. Track 1 without MP3 file) shouldn't block completion
        if (item.kind === 'audio') {
          soundEngine.seedRawAudio(item.url, null);
          completedUrls.add(item.url);
          return true;
        }
        throw new Error(`Asset unavailable: ${item.url}`);
      }

      if (item.kind === 'image') {
        const mime = contentType || (item.url.endsWith('.png') ? 'image/png' : 'image/jpeg');
        const blob = new Blob([bytes.buffer as ArrayBuffer], { type: mime });
        const objectUrl = URL.createObjectURL(blob);
        blobUrlCache.set(item.url, objectUrl);

        // Warm decode so images paint instantaneously when revealed
        const img = new Image();
        img.src = objectUrl;
        if (typeof img.decode === 'function') {
          await img.decode().catch(() => {});
        }
      } else {
        const isJson = contentType.includes('json') || item.url.endsWith('.json');
        const audioBuf = isJson
          ? decodeJsonAudio(bytes)
          : (bytes.buffer as ArrayBuffer);
        soundEngine.seedRawAudio(item.url, audioBuf);
      }

      completedUrls.add(item.url);
      return true;
    } catch {
      if (attempt < maxAttempts) {
        await new Promise((r) => window.setTimeout(r, 700 * attempt));
      }
    }
  }

  return false;
}

export async function preloadAllAssets(
  onProgress: (progress: PreloadProgress) => void,
  onlyRetryUrls?: string[]
): Promise<PreloadProgress> {
  const allItems: AssetItem[] = [
    ...birthdayConfig.soundtrack.tracks
      .filter((t): t is typeof t & { src: string } => Boolean(t.src))
      .map((t) => ({
        url: t.src,
        kind: 'audio' as const,
      })),
    ...birthdayConfig.photos.map((p) => ({
      url: p.src,
      kind: 'image' as const,
    })),
  ];

  // Deduplicate by URL
  const uniqueMap = new Map<string, AssetItem>();
  for (const item of allItems) {
    if (!uniqueMap.has(item.url)) uniqueMap.set(item.url, item);
  }

  const fullList = Array.from(uniqueMap.values());
  const queue = onlyRetryUrls
    ? fullList.filter((i) => onlyRetryUrls.includes(i.url))
    : fullList;

  const totalCount = fullList.length;
  const loadedPerUrl = new Map<string, number>();
  const expectedPerUrl = new Map<string, number>();
  const failedUrls: string[] = [];

  // Estimate fallback size per image (~2.5 MB) until Content-Length headers arrive
  for (const item of fullList) {
    if (completedUrls.has(item.url)) {
      loadedPerUrl.set(item.url, 1);
      expectedPerUrl.set(item.url, 1);
    } else {
      loadedPerUrl.set(item.url, 0);
      expectedPerUrl.set(item.url, item.kind === 'image' ? 2_500_000 : 450_000);
    }
  }

  let maxPercent = 0;

  const emit = (done = false) => {
    let loadedBytes = 0;
    let totalBytes = 0;
    for (const item of fullList) {
      loadedBytes += loadedPerUrl.get(item.url) ?? 0;
      totalBytes += Math.max(
        expectedPerUrl.get(item.url) ?? 0,
        loadedPerUrl.get(item.url) ?? 0
      );
    }

    const completedCount = completedUrls.size;
    const byteRatio = totalBytes > 0 ? loadedBytes / totalBytes : 0;
    const itemRatio = totalCount > 0 ? completedCount / totalCount : 1;
    // Blend byte progress & file completion so the horizontal strand moves smoothly
    const rawPercent = done && failedUrls.length === 0
      ? 100
      : Math.min(99, Math.round((byteRatio * 0.72 + itemRatio * 0.28) * 100));

    maxPercent = Math.max(maxPercent, rawPercent);

    onProgress({
      percent: done && failedUrls.length === 0 ? 100 : maxPercent,
      completedCount,
      totalCount,
      loadedBytes,
      totalBytes,
      failedUrls: [...failedUrls],
      done,
    });
  };

  emit(false);

  // Bounded 4-connection concurrency so mobile data stays smooth without choking
  const CONCURRENCY = 4;
  let cursor = 0;

  const worker = async () => {
    while (cursor < queue.length) {
      const idx = cursor++;
      const item = queue[idx];
      const ok = await downloadAsset(item, (received, expected) => {
        loadedPerUrl.set(item.url, received);
        if (expected && expected > 0) {
          expectedPerUrl.set(item.url, expected);
        }
        emit(false);
      });

      if (ok) {
        const finalBytes = loadedPerUrl.get(item.url) ?? 0;
        expectedPerUrl.set(item.url, Math.max(1, finalBytes));
      } else {
        failedUrls.push(item.url);
      }
      emit(false);
    }
  };

  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, Math.max(1, queue.length)) }, () => worker())
  );

  const finalState: PreloadProgress = {
    percent: failedUrls.length === 0 ? 100 : maxPercent,
    completedCount: completedUrls.size,
    totalCount,
    loadedBytes: Array.from(loadedPerUrl.values()).reduce((a, b) => a + b, 0),
    totalBytes: Array.from(expectedPerUrl.values()).reduce((a, b) => a + b, 0),
    failedUrls,
    done: true,
  };
  onProgress(finalState);
  return finalState;
}
