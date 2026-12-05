import { z } from 'zod';
import { ApiError } from './errors';

const DEFAULT_TIMEOUT_MS = 15000;
const MAX_RETRIES = 3;
const BASE_BACKOFF_MS = 800;

export interface RequestOptions {
  timeoutMs?: number;
  maxRetries?: number;
  signal?: AbortSignal;
}

export function computeBackoffDelay(attempt: number, retryAfterMs?: number): number {
  if (retryAfterMs !== undefined && retryAfterMs >= 0) {
    return retryAfterMs;
  }
  const exponential = BASE_BACKOFF_MS * Math.pow(2, attempt);
  const jitter = Math.random() * exponential * 0.25;
  return Math.round(exponential + jitter);
}

function waitWithAbort(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new ApiError('cancelled', 'Request cancelled'));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new ApiError('cancelled', 'Request cancelled'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

async function parseErrorDetail(response: Response): Promise<string | undefined> {
  try {
    const raw = await response.text();
    if (!raw || raw.trim().length === 0) return undefined;
    const parsed = JSON.parse(raw) as { errors?: { detail?: string; title?: string }[] };
    return parsed.errors?.[0]?.detail ?? parsed.errors?.[0]?.title;
  } catch {
    return undefined;
  }
}

export async function fetchJson<TSchema extends z.ZodTypeAny>(
  url: string,
  schema: TSchema,
  options?: RequestOptions,
): Promise<z.infer<TSchema>> {
  const timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const maxRetries = options?.maxRetries ?? MAX_RETRIES;

  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    if (options?.signal?.aborted) {
      throw new ApiError('cancelled', 'Request cancelled');
    }

    const controller = new AbortController();
    let timedOut = false;
    const timeout = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);
    const onOuterAbort = () => controller.abort();
    options?.signal?.addEventListener('abort', onOuterAbort, { once: true });

    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: { Accept: 'application/vnd.api+json' },
      });

      if (!response.ok) {
        const detail = await parseErrorDetail(response);
        if (response.status === 429) {
          const retryAfterHeader = response.headers.get('retry-after');
          const retryAfterSeconds = retryAfterHeader ? Number(retryAfterHeader) : NaN;
          throw new ApiError('rate_limited', detail ?? 'API rate limit reached', {
            status: 429,
            retryAfterMs: Number.isFinite(retryAfterSeconds) ? retryAfterSeconds * 1000 : undefined,
          });
        }
        if (response.status >= 500) {
          throw new ApiError('server', detail ?? `Server error ${response.status}`, {
            status: response.status,
          });
        }
        throw new ApiError('http', detail ?? `HTTP error ${response.status}`, {
          status: response.status,
          retryable: false,
        });
      }

      const rawText = await response.text();
      if (!rawText || rawText.trim().length === 0) {
        throw new ApiError('invalid_json', 'Response body was empty', { retryable: false });
      }

      let bodyJson: unknown;
      try {
        bodyJson = JSON.parse(rawText) as unknown;
      } catch {
        throw new ApiError('invalid_json', 'Response was not valid JSON', { retryable: false });
      }

      const parsed = schema.safeParse(bodyJson);
      if (!parsed.success) {
        throw new ApiError('invalid_schema', 'Response failed schema validation', {
          retryable: false,
        });
      }
      return parsed.data;
    } catch (error) {
      if (options?.signal?.aborted) {
        throw new ApiError('cancelled', 'Request cancelled');
      }
      if (timedOut || (error instanceof DOMException && error.name === 'AbortError')) {
        lastError = new ApiError('timeout', 'Request timed out');
      } else {
        lastError = error;
      }

      if (lastError instanceof ApiError && lastError.kind === 'cancelled') {
        throw lastError;
      }

      const retryable = lastError instanceof ApiError ? lastError.retryable : true;
      if (!retryable || attempt === maxRetries) {
        break;
      }

      const retryAfter = lastError instanceof ApiError ? lastError.retryAfterMs : undefined;
      await waitWithAbort(computeBackoffDelay(attempt, retryAfter), options?.signal);
    } finally {
      clearTimeout(timeout);
      options?.signal?.removeEventListener('abort', onOuterAbort);
    }
  }

  if (lastError instanceof ApiError) {
    throw lastError;
  }
  throw new ApiError('network', 'Network request failed');
}
