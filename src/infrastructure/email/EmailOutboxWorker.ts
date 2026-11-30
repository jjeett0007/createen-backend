import { IEmailOutboxRepository } from '@domain/repositories/IEmailOutboxRepository';
import { IEmailSender } from '@application/interfaces/IEmailService';
import { logger } from '@shared/utils/logger';

export class EmailOutboxWorker {
  private timer: NodeJS.Timeout | null = null;
  private isRunning = false;

  constructor(
    private readonly outboxRepo: IEmailOutboxRepository,
    private readonly emailSender: IEmailSender,
    private readonly pollIntervalMs = 5000,
    private readonly batchSize = 10,
  ) {}

  start(): void {
    if (this.timer) return;

    if (!this.emailSender.isConfigured()) {
      logger.warn(
        'Email worker started, but mail transport credentials are not configured; pending emails remain safely queued in DB.',
      );
    } else {
      logger.info(`Email outbox worker started (poll=${this.pollIntervalMs}ms, batch=${this.batchSize})`);
    }

    this.timer = setInterval(() => {
      void this.runOnce();
    }, this.pollIntervalMs);
    void this.runOnce();
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
      logger.info('Email outbox worker stopped');
    }
  }

  async runOnce(): Promise<number> {
    if (this.isRunning) return 0;
    if (!this.emailSender.isConfigured()) {
      return 0;
    }

    this.isRunning = true;
    let processed = 0;

    try {
      const batch = await this.outboxRepo.findPendingBatch(this.batchSize);
      for (const entry of batch) {
        entry.markProcessing();
        await this.outboxRepo.update(entry);

        try {
          await this.emailSender.sendMail({
            from: {
              name: entry.fromName ?? undefined,
              address: entry.fromAddress,
            },
            to: entry.toAddress,
            subject: entry.subject,
            html: entry.htmlBody,
            text: entry.textBody,
            attachments: entry.attachments,
          });
          entry.markSent();
          await this.outboxRepo.update(entry);
          processed += 1;
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Unknown email error';
          entry.markFailed(message);
          await this.outboxRepo.update(entry);
          logger.error('Failed to send queued email', { id: entry.id, error: message });
        }
      }
    } finally {
      this.isRunning = false;
    }

    return processed;
  }
}
