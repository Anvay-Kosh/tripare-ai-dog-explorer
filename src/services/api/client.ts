import { z } from 'zod';
import { ApiError } from './errors';

const DEFAULT_TIMEOUT_MS = 15000;
const MAX_RETRIES = 3;
const BASE_BACKOFF_MS = 800;

interface RequestOptions {
  timeoutMs?: number;
  maxRetries?: number;
  signal?: AbortSignal;
}

function backoffDelay(attempt: number, retryAfterMs?: number): number {
  if (retryAfterMs !== undefined) {
    return retryAfterMs;
  }
  const exponential = BASE_BACKOFF_MS * Math.pow(2, attempt);
  const jitter = Math.random() * exponential * 0.3;
  return exponential + jitter;
}

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    if (signal) {
      const onAbort = () => {
        clearTimeout(timer);
        reject(new ApiError('cancelled', 'Request cancelled'));
      };
      if (signal.aborted) {
        clearTimeout(timer);
        reject(new ApiError('cancelled', 'Request cancelled'));
        return;
      }
      signal.addEventListener('abort', onAbort, { once: true });
    }
  });
}

async function parseErrorBody(response: Response): Promise<string | undefined> {
  try {
    const body = (await response.json()) as { errors?: Array<{ detail?: string }> };
    return body.errors?.[0]?.detail;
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
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    const onOuterAbort = () => controller.abort();
    options?.signal?.addEventListener('abort', onOuterAbort, { once: true });

    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: { Accept: 'application/vnd.api+json' },
      });

      if (!response.ok) {
        const detail = await parseErrorBody(response);
        if (response.status === 429) {
          const retryAfterHeader = response.headers.get('retry-after');
          const retryAfterSeconds = retryAfterHeader ? Number(retryAfterHeader) : NaN;
          throw new ApiError('rate_limited', 'API rate limit reached', {
            status: 429,
            retryAfterMs: Number.isFinite(retryAfterSeconds) ? retryAfterSeconds * 1000 : undefined,
          });
        }
        if (response.status >= 500) {
          throw new ApiError('server', `Server error ${response.status}`, { status: response.status });
        }
        throw new ApiError('http', detail ?? `HTTP error ${response.status}`, {
          status: response.status,
          retryable: false,
        });
      }

      let bodyJson: unknown;
      try {
        bodyJson = await response.json();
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
      lastError = error;
      if (error instanceof ApiError && error.kind === 'cancelled') {
        throw error;
      }
      if (error instanceof DOMException && error.name === 'AbortError') {
        lastError = new ApiError('timeout', 'Request timed out');
      }
      const retryable = error instanceof ApiError ? error.retryable : true;
      if (!retryable || attempt === maxRetries) {
        break;
      }
      const retryAfter =
        error instanceof ApiError ? error.retryAfterMs : undefined;
      await delay(backoffDelay(attempt, retryAfter), options?.signal);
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
