/**
 * Minimal in-memory TTL cache. In a multi-instance deployment this should
 * be swapped for Redis/Upstash, but the interface stays the same — callers
 * just `await cache.get(key)` / `cache.set(key, value, ttlMs)`.
 */
class TTLCache<V> {
  private store = new Map<string, { value: V; expiresAt: number }>();

  get(key: string): V | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value;
  }

  set(key: string, value: V, ttlMs: number) {
    this.store.set(key, { value, expiresAt: Date.now() + ttlMs });
  }

  /** Wraps an async producer function so concurrent/duplicate lookups within the TTL window hit cache instead of re-fetching. */
  async wrap(key: string, ttlMs: number, produce: () => Promise<V>): Promise<V> {
    const cached = this.get(key);
    if (cached !== undefined) return cached;
    const value = await produce();
    this.set(key, value, ttlMs);
    return value;
  }
}

// Process-wide caches, one per concern so a full flush of one doesn't affect the other.
export const oEmbedCache = new TTLCache<any>();
export const platformMetadataCache = new TTLCache<any>();
