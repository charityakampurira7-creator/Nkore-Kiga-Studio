export interface CachedTtsEntry {
  key: string;
  text: string;
  dialect: 'runyankore' | 'rukiga';
  voiceProfile: string;
  voice: string;
  model: string;
  speedBucket: number;
  blob: Blob;
  sizeBytes: number;
  createdAt: number;
}

const DB_NAME = 'nkore_kiga_tts_cache_db';
const DB_VERSION = 1;
const STORE_NAME = 'entries';

let dbPromise: Promise<IDBDatabase> | null = null;

function openCacheDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      dbPromise = null;
      reject(req.error || new Error('Failed to open TTS cache'));
    };
  });
  return dbPromise;
}

export function bucketSpeed(speed: number): number {
  const clamped = Math.min(1.5, Math.max(0.55, Number.isFinite(speed) ? speed : 0.95));
  return Math.round(clamped * 10) / 10;
}

export function makeTtsCacheKey(
  text: string,
  dialect: 'runyankore' | 'rukiga',
  voiceProfile: string,
  speed: number,
): string {
  const norm = text.replace(/\s+/g, ' ').trim().toLowerCase();
  const s = bucketSpeed(speed).toFixed(1);
  return `${dialect}|${voiceProfile}|${s}|${norm}`;
}

export async function getCachedTtsAudio(key: string): Promise<CachedTtsEntry | null> {
  try {
    const db = await openCacheDb();
    return await new Promise<CachedTtsEntry | null>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => resolve((req.result as CachedTtsEntry) || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function getCachedTtsAudioAnySpeed(
  text: string,
  dialect: 'runyankore' | 'rukiga',
  voiceProfile: string,
): Promise<CachedTtsEntry | null> {
  try {
    const db = await openCacheDb();
    const norm = text.replace(/\s+/g, ' ').trim().toLowerCase();
    const prefix = `${dialect}|${voiceProfile}|`;
    return await new Promise<CachedTtsEntry | null>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = (req.result as CachedTtsEntry[]) || [];
        const match = items.find(
          (item) => item.key.startsWith(prefix) && item.text.replace(/\s+/g, ' ').trim().toLowerCase() === norm,
        );
        resolve(match || null);
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function saveCachedTtsAudio(entry: Omit<CachedTtsEntry, 'sizeBytes' | 'createdAt'>): Promise<void> {
  try {
    const db = await openCacheDb();
    const record: CachedTtsEntry = {
      ...entry,
      sizeBytes: entry.blob.size,
      createdAt: Date.now(),
    };
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Cache write failed'));
    });
  } catch {
    // Gracefully skip caching if storage quota is full or unavailable.
  }
}

export async function getTtsCacheStats(): Promise<{ count: number; totalBytes: number }> {
  try {
    const db = await openCacheDb();
    return await new Promise<{ count: number; totalBytes: number }>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = (req.result as CachedTtsEntry[]) || [];
        const totalBytes = items.reduce((sum, item) => sum + (item.sizeBytes || item.blob?.size || 0), 0);
        resolve({ count: items.length, totalBytes });
      };
      req.onerror = () => resolve({ count: 0, totalBytes: 0 });
    });
  } catch {
    return { count: 0, totalBytes: 0 };
  }
}

export async function clearCachedTtsAudio(): Promise<void> {
  try {
    const db = await openCacheDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Cache clear failed'));
    });
  } catch {
    // Ignore clear errors.
  }
}
