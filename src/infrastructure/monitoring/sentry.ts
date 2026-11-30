/**
 * Sentry integration (T-055 — monitoring & error tracking).
 *
 * Uses the official @sentry/node SDK when SENTRY_DSN is set.
 * Gracefully no-ops when the DSN is absent (dev / test environments).
 *
 * Usage:
 *   call initSentry() once at process startup (before createApp())
 *   call shutdownSentry() on graceful shutdown
 */

import { env } from '@infrastructure/config/env';
import { logger } from '@shared/utils/logger';

type SentryModule = typeof import('@sentry/node');

let _sentry: SentryModule | null = null;

export function initSentry(): void {
  if (!env.monitoring.sentryDsn) {
    logger.info('Sentry DSN not configured — error monitoring disabled');
    return;
  }

  try {
    // Dynamic require so the package is optional at runtime
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Sentry = require('@sentry/node') as SentryModule;
    _sentry = Sentry;

    Sentry.init({
      dsn: env.monitoring.sentryDsn,
      environment: env.nodeEnv,
      tracesSampleRate: env.isProduction ? 0.1 : 1.0,
      // Attach request info, user context, etc.
      integrations: [],
    });

    logger.info('Sentry initialised', { environment: env.nodeEnv });
  } catch {
    logger.warn('Sentry SDK (@sentry/node) not installed — skipping init');
  }
}

/** Flush and drain pending events before process exit. */
export async function shutdownSentry(timeoutMs = 2000): Promise<void> {
  if (!_sentry) return;
  try {
    await _sentry.close(timeoutMs);
  } catch {
    // best-effort
  }
}

/** Capture an error manually from infrastructure code. */
export function captureException(error: unknown, context?: Record<string, unknown>): void {
  if (!_sentry) return;
  _sentry.withScope((scope) => {
    if (context) scope.setExtras(context);
    _sentry!.captureException(error);
  });
}
