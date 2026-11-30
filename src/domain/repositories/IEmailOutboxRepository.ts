import { EmailOutbox } from '@domain/entities/EmailOutbox.entity';

export interface IEmailOutboxRepository {
  create(entry: EmailOutbox): Promise<EmailOutbox>;
  findPendingBatch(limit: number, now?: Date): Promise<EmailOutbox[]>;
  update(entry: EmailOutbox): Promise<EmailOutbox>;
  countPending(): Promise<number>;
}
