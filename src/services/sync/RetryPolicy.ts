export interface PoolOptions {
  concurrency: number;
  minIntervalMs?: number;
  signal?: AbortSignal;
}

export async function runBoundedPool<TItem, TResult>(
  items: readonly TItem[],
  worker: (item: TItem, index: number) => Promise<TResult>,
  options: PoolOptions,
): Promise<{ item: TItem; result?: TResult; error?: unknown }[]> {
  const concurrency = Math.max(1, options.concurrency);
  const minIntervalMs = options.minIntervalMs ?? 0;
  const results: { item: TItem; result?: TResult; error?: unknown }[] = new Array(items.length);

  let nextIndex = 0;
  let lastStartAt = 0;

  async function pace(): Promise<void> {
    if (minIntervalMs <= 0) return;
    const now = Date.now();
    const wait = lastStartAt + minIntervalMs - now;
    lastStartAt = Math.max(now, lastStartAt + minIntervalMs);
    if (wait > 0) {
      await new Promise<void>((resolve) => setTimeout(resolve, wait));
    }
  }

  async function runWorker(): Promise<void> {
    while (true) {
      if (options.signal?.aborted) {
        return;
      }
      const idx = nextIndex;
      nextIndex += 1;
      if (idx >= items.length) {
        return;
      }
      const item = items[idx];
      if (item === undefined) continue;
      await pace();
      if (options.signal?.aborted) {
        return;
      }
      try {
        const result = await worker(item, idx);
        results[idx] = { item, result };
      } catch (error) {
        results[idx] = { item, error };
      }
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => runWorker());
  await Promise.all(workers);
  return results;
}
