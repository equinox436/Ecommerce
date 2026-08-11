/**
 * Lightweight circuit breaker for AI microservice calls.
 *
 * States:
 *   CLOSED    → calls pass through normally.
 *   OPEN      → calls are short-circuited immediately; a fallback is returned.
 *   HALF_OPEN → after `resetAfterMs` one probe call is allowed through.
 *               Success → CLOSED; failure → OPEN again.
 */
import { logger } from '../../utils/logger';

type State = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

export interface CircuitBreakerOptions<T> {
  /** Value returned when the circuit is OPEN (service down). */
  fallback: T | (() => T | Promise<T>);
  /** Number of consecutive failures before opening the circuit. Default: 3. */
  failureThreshold?: number;
  /** Milliseconds before a probe call is attempted from OPEN state. Default: 30_000. */
  resetAfterMs?: number;
}

export class CircuitBreaker<T> {
  private state: State = 'CLOSED';
  private failures = 0;
  private lastFailureAt = 0;

  private readonly failureThreshold: number;
  private readonly resetAfterMs: number;

  constructor(
    private readonly name: string,
    private readonly options: CircuitBreakerOptions<T>
  ) {
    this.failureThreshold = options.failureThreshold ?? 3;
    this.resetAfterMs = options.resetAfterMs ?? 30_000;
  }

  async call(fn: () => Promise<T>): Promise<T> {
    if (this.state === 'OPEN') {
      if (Date.now() - this.lastFailureAt >= this.resetAfterMs) {
        this.state = 'HALF_OPEN';
        logger.info(`[circuit:${this.name}] OPEN → HALF_OPEN (probing)`);
      } else {
        return this.getFallback();
      }
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (err) {
      this.onFailure(err);
      return this.getFallback();
    }
  }

  private onSuccess(): void {
    if (this.state !== 'CLOSED') {
      logger.info(`[circuit:${this.name}] ${this.state} → CLOSED (recovered)`);
    }
    this.state = 'CLOSED';
    this.failures = 0;
  }

  private onFailure(err: unknown): void {
    this.failures += 1;
    this.lastFailureAt = Date.now();
    logger.warn(
      `[circuit:${this.name}] failure ${this.failures}/${this.failureThreshold}: ${(err as Error).message}`
    );
    if (this.failures >= this.failureThreshold || this.state === 'HALF_OPEN') {
      if (this.state !== 'OPEN') {
        logger.warn(`[circuit:${this.name}] ${this.state} → OPEN (tripping breaker)`);
      }
      this.state = 'OPEN';
    }
  }

  private async getFallback(): Promise<T> {
    logger.warn(`[circuit:${this.name}] returning fallback (circuit ${this.state})`);
    const { fallback } = this.options;
    return typeof fallback === 'function'
      ? (fallback as () => T | Promise<T>)()
      : fallback;
  }

  getState(): State {
    return this.state;
  }

  reset(): void {
    this.state = 'CLOSED';
    this.failures = 0;
  }
}

// ── Singleton breakers — one per AI service ───────────────────────────────────
export const recommendationBreaker = new CircuitBreaker<unknown>(
  'recommendation',
  { fallback: () => ({ recommendations: [], strategy: 'circuit_open', stale: true }) }
);

export const forecastBreaker = new CircuitBreaker<unknown>(
  'forecasting',
  { fallback: () => ({ forecast: [], model: 'circuit_open', stale: true }) }
);

export const ragBreaker = new CircuitBreaker<unknown>(
  'rag',
  { fallback: () => ({ results: [], stale: true }) }
);

export const chatBreaker = new CircuitBreaker<unknown>(
  'chatbot',
  {
    fallback: () => ({
      response: "I'm temporarily unavailable. Please try again in a moment.",
      session_id: '',
      stale: true,
    }),
  }
);

export const imageSearchBreaker = new CircuitBreaker<unknown>(
  'image-search',
  { fallback: () => ({ results: [], stale: true }) }
);

export const contentBreaker = new CircuitBreaker<unknown>(
  'content',
  { fallback: () => ({ content: '', stale: true }) }
);
