import { EmailOutbox } from '@domain/entities/EmailOutbox.entity';
import { IEmailSender, RawEmailPayload } from '@application/interfaces/IEmailService';
import { InMemoryEmailOutboxRepository } from '@infrastructure/database/in-memory/InMemoryEmailOutboxRepository';
import { EmailOutboxWorker } from '@infrastructure/email/EmailOutboxWorker';

class ControllableSender implements IEmailSender {
  public configured = false;
  public sent: RawEmailPayload[] = [];

  isConfigured(): boolean {
    return this.configured;
  }

  async sendMail(payload: RawEmailPayload): Promise<void> {
    this.sent.push(payload);
  }
}

describe('EmailOutboxWorker', () => {
  it('keeps emails queued in DB when SMTP credentials are not configured, then sends once configured', async () => {
    const repo = new InMemoryEmailOutboxRepository();
    const sender = new ControllableSender();
    const worker = new EmailOutboxWorker(repo, sender, 5000, 10);

    await repo.create(
      EmailOutbox.create({
        id: 'email-1',
        fromName: 'Billing',
        fromAddress: 'billing@createen.local',
        toAddress: 'learner@example.com',
        subject: 'Receipt',
        template: 'purchase_receipt',
        payloadJson: {},
        htmlBody: '<p>Hi</p>',
        textBody: 'Hi',
        attachments: [],
        maxAttempts: 5,
      }),
    );

    // Credentials missing: safely skips without failing or sending
    expect(await worker.runOnce()).toBe(0);
    expect(await repo.countPending()).toBe(1);

    // Credentials configured: dispatches & marks sent
    sender.configured = true;
    expect(await worker.runOnce()).toBe(1);
    expect(await repo.countPending()).toBe(0);
    expect(sender.sent).toHaveLength(1);
    expect(sender.sent[0].from.address).toBe('billing@createen.local');
  });
});
