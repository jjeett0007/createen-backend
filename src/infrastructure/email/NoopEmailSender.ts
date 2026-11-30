import { IEmailSender, RawEmailPayload } from '@application/interfaces/IEmailService';
import { logger } from '@shared/utils/logger';

export class NoopEmailSender implements IEmailSender {
  isConfigured(): boolean {
    return true;
  }

  async sendMail(payload: RawEmailPayload): Promise<void> {
    logger.info(`[email:noop] ${payload.from.address} -> ${payload.to} | ${payload.subject}`);
  }
}
