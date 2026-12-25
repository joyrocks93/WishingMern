import { birthdayConfig } from '../data/birthdayConfig';

/**
 * Offline-first IndexedDB video queue + Google Apps Script Drive uploader.
 * Keeps recorded clips safely on the phone during train tunnels / dead zones
 * and automatically uploads them in the background once signal returns.
 */

export interface QueuedReaction {
  id: string;
  filename: string;
  mimeType: string;
  blob: Blob;
  createdAt: number;
}

export interface QueueStatus {
  pendingCount: number;
  uploading: boolean;
  uploadedCount: number;
  lastError: string | null;
}

type QueueListener = (status: QueueStatus) => void;

const DB_NAME = 'kolu-birthday-reactions';
const STORE_NAME = 'clips';
const DB_VERSION = 1;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function getAllClips(): Promise<QueuedReaction[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as QueuedReaction[]) ?? []);
    req.onerror = () => reject(req.error);
  });
}

async function putClip(clip: QueuedReaction): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(clip);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function deleteClip(id: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function blobToBase64(blob: Blob): Promise<string> {
  const buf = await blob.arrayBuffer();
  const bytes = new Uint8Array(buf);
  const chunkSize = 0x8000;
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i += chunkSize) {
    parts.push(String.fromCharCode(...bytes.subarray(i, i + chunkSize)));
  }
  return window.btoa(parts.join(''));
}

class ReactionUploadManager {
  private listeners = new Set<QueueListener>();
  private status: QueueStatus = {
    pendingCount: 0,
    uploading: false,
    uploadedCount: 0,
    lastError: null,
  };
  private isProcessing = false;
  private initialized = false;

  subscribe(fn: QueueListener) {
    this.listeners.add(fn);
    fn(this.status);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit() {
    const snap = { ...this.status };
    this.listeners.forEach((fn) => fn(snap));
  }

  init() {
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;

    window.addEventListener('online', () => {
      void this.processQueue();
    });

    void this.refreshPendingCount().then(() => {
      void this.processQueue();
    });
  }

  async refreshPendingCount() {
    try {
      const clips = await getAllClips();
      this.status.pendingCount = clips.length;
      this.emit();
    } catch {
      // ignore if IndexedDB unavailable
    }
  }

  async enqueueClip(blob: Blob, mimeType: string) {
    const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const clip: QueuedReaction = {
      id: `clip-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      filename: `kolu-reaction-${stamp}.${ext}`,
      mimeType: mimeType || `video/${ext}`,
      blob,
      createdAt: Date.now(),
    };

    await putClip(clip);
    await this.refreshPendingCount();
    void this.processQueue();
    return clip;
  }

  async getSavedClips(): Promise<QueuedReaction[]> {
    try {
      return await getAllClips();
    } catch {
      return [];
    }
  }

  clearError() {
    this.status.lastError = null;
    this.emit();
  }

  async processQueue() {
    if (this.isProcessing) return;
    const uploadUrl = birthdayConfig.reactionRecorder.driveUploadUrl.trim();
    if (!uploadUrl) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;

    this.isProcessing = true;
    this.status.uploading = true;
    this.status.lastError = null;
    this.emit();

    try {
      const clips = await getAllClips();
      clips.sort((a, b) => a.createdAt - b.createdAt);

      for (const clip of clips) {
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          break;
        }

        const base64 = await blobToBase64(clip.blob);
        const cleanMime = clip.mimeType.split(';')[0].trim() || 'video/webm';
        const payload = JSON.stringify({
          filename: clip.filename,
          mimeType: cleanMime,
          base64,
        });

        // Send as text/plain (CORS-simple request) so Google Apps Script doesn't reject OPTIONS preflight
        try {
          const res = await fetch(uploadUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: payload,
            redirect: 'follow',
          });
          const bodyText = await res.text();
          if (!res.ok) {
            throw new Error(`Upload returned ${res.status}`);
          }
          // Verify Apps Script actually returned { ok: true } instead of a Google login/error HTML page
          let parsed: { ok?: boolean; error?: string } | null = null;
          try {
            parsed = JSON.parse(bodyText) as { ok?: boolean; error?: string };
          } catch {
            throw new Error(
              'Drive script returned HTML instead of JSON — check "Who has access: Anyone" in Apps Script.'
            );
          }
          if (!parsed?.ok) {
            throw new Error(parsed?.error || 'Drive upload failed inside Apps Script.');
          }
        } catch (err) {
          // Only fallback to no-cors on an actual browser TypeError (opaque CORS redirect)
          if (err instanceof TypeError) {
            await fetch(uploadUrl, {
              method: 'POST',
              mode: 'no-cors',
              headers: { 'Content-Type': 'text/plain;charset=utf-8' },
              body: payload,
            });
          } else {
            throw err;
          }
        }

        await deleteClip(clip.id);
        this.status.uploadedCount += 1;
        this.status.pendingCount = Math.max(0, this.status.pendingCount - 1);
        this.emit();
      }
    } catch (err) {
      this.status.lastError =
        err instanceof Error
          ? err.message
          : 'Saved offline on phone — will retry automatically.';
    } finally {
      this.isProcessing = false;
      this.status.uploading = false;
      await this.refreshPendingCount();
    }
  }
}

export const reactionManager = new ReactionUploadManager();
