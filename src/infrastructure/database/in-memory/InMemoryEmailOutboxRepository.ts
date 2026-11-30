import { EmailOutbox } from '@domain/entities/EmailOutbox.entity';
import { IEmailOutboxRepository } from '@domain/repositories/IEmailOutboxRepository';

export class InMemoryEmailOutboxRepository implements IEmailOutboxRepository {
  private readonly entries = new Map<string, EmailOutbox>();

  async create(entry: EmailOutbox): Promise<EmailOutbox> {
    this.entries.set(entry.id, entry);
    return entry;
  }

  async findPendingBatch(limit: number, now: Date = new Date()): Promise<EmailOutbox[]> {
    const due = Array.from(this.entries.values())
      .filter((e) => e.status === 'pending' && e.nextAttemptAt <= now)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    return due.slice(0, limit);
  }

  async update(entry: EmailOutbox): Promise<EmailOutbox> {
    this.entries.set(entry.id, entry);
    return entry;
  }

  async countPending(): Promise<number> {
    return Array.from(this.entries.values()).filter((e) => e.status === 'pending').length;
  }
}
