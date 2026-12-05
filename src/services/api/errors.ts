export class ApiError extends Error {
  readonly kind:
    | 'network'
    | 'timeout'
    | 'http'
    | 'invalid_json'
    | 'invalid_schema'
    | 'rate_limited'
    | 'server'
    | 'cancelled';

  readonly status?: number;
  readonly retryAfterMs?: number;
  readonly retryable: boolean;

  constructor(
    kind: ApiError['kind'],
    message: string,
    options?: { status?: number; retryAfterMs?: number; retryable?: boolean },
  ) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = options?.status;
    this.retryAfterMs = options?.retryAfterMs;
    this.retryable =
      options?.retryable ??
      (kind === 'network' || kind === 'timeout' || kind === 'server' || kind === 'rate_limited');
  }
}

export function isRetryableError(error: unknown): boolean {
  return error instanceof ApiError && error.retryable;
}
