import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const ONE_HOUR_MS = 60 * 60 * 1000;
export const ONE_DAY_MS = 24 * ONE_HOUR_MS;

type CacheEntry<T> = {
  expiresAt: number;
  data: T;
};

const memoryCache = new Map<string, CacheEntry<unknown>>();

function cacheFilePath(key: string): string {
  const safeKey = key.replace(/[^a-zA-Z0-9_-]/g, "_");
  return path.join(os.tmpdir(), `prcpham-cache-${safeKey}.json`);
}

function readDisk<T>(key: string): CacheEntry<T> | null {
  try {
    const file = cacheFilePath(key);
    if (!fs.existsSync(file)) return null;
    const raw = JSON.parse(fs.readFileSync(file, "utf8")) as CacheEntry<T>;
    if (raw && typeof raw.expiresAt === "number" && raw.data != null) {
      return raw;
    }
  } catch {

  }
  return null;
}

function writeDisk<T>(key: string, entry: CacheEntry<T>) {
  try {
    fs.writeFileSync(cacheFilePath(key), JSON.stringify(entry), "utf8");
  } catch {

  }
}

export async function withCache<T>(
  key: string,
  ttlMs: number,
  fetcher: () => Promise<T | null>
): Promise<T | null> {
  const now = Date.now();
  const mem = memoryCache.get(key) as CacheEntry<T> | undefined;
  if (mem && mem.expiresAt > now) {
    return mem.data;
  }

  const disk = readDisk<T>(key);
  if (disk && disk.expiresAt > now) {
    memoryCache.set(key, disk);
    return disk.data;
  }

  const fresh = await fetcher();
  if (fresh != null) {
    const entry: CacheEntry<T> = { expiresAt: now + ttlMs, data: fresh };
    memoryCache.set(key, entry);
    writeDisk(key, entry);
    return fresh;
  }

  return mem?.data ?? disk?.data ?? null;
}
