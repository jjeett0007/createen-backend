import { Prisma, PrismaClient, EmailOutbox as PrismaEmailOutbox } from '@prisma/client';
import { EmailAttachment, EmailOutbox } from '@domain/entities/EmailOutbox.entity';
import { IEmailOutboxRepository } from '@domain/repositories/IEmailOutboxRepository';

export class PrismaEmailOutboxRepository implements IEmailOutboxRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(entry: EmailOutbox): Promise<EmailOutbox> {
    const row = await this.prisma.emailOutbox.create({
      data: {
        id: entry.id,
        fromName: entry.fromName,
        fromAddress: entry.fromAddress,
        toAddress: entry.toAddress,
        subject: entry.subject,
        template: entry.template,
        payloadJson: entry.payloadJson as Prisma.InputJsonValue,
        htmlBody: entry.htmlBody,
        textBody: entry.textBody,
        attachmentsJson:
          entry.attachments.length > 0
            ? (entry.attachments as unknown as Prisma.InputJsonValue)
            : Prisma.JsonNull,
        status: entry.status,
        attempts: entry.attempts,
        maxAttempts: entry.maxAttempts,
        lastError: entry.lastError,
        nextAttemptAt: entry.nextAttemptAt,
        sentAt: entry.sentAt,
      },
    });
    return this.toDomain(row);
  }

  async findPendingBatch(limit: number, now: Date = new Date()): Promise<EmailOutbox[]> {
    const rows = await this.prisma.emailOutbox.findMany({
      where: {
        status: 'pending',
        nextAttemptAt: { lte: now },
      },
      orderBy: { createdAt: 'asc' },
      take: limit,
    });
    return rows.map((r) => this.toDomain(r));
  }

  async update(entry: EmailOutbox): Promise<EmailOutbox> {
    const row = await this.prisma.emailOutbox.update({
      where: { id: entry.id },
      data: {
        status: entry.status,
        attempts: entry.attempts,
        lastError: entry.lastError,
        nextAttemptAt: entry.nextAttemptAt,
        sentAt: entry.sentAt,
      },
    });
    return this.toDomain(row);
  }

  async countPending(): Promise<number> {
    return this.prisma.emailOutbox.count({ where: { status: 'pending' } });
  }

  private toDomain(row: PrismaEmailOutbox): EmailOutbox {
    return EmailOutbox.fromPersistence({
      id: row.id,
      fromName: row.fromName,
      fromAddress: row.fromAddress,
      toAddress: row.toAddress,
      subject: row.subject,
      template: row.template,
      payloadJson: (row.payloadJson ?? {}) as Record<string, unknown>,
      htmlBody: row.htmlBody,
      textBody: row.textBody,
      attachments: Array.isArray(row.attachmentsJson)
        ? (row.attachmentsJson as unknown as EmailAttachment[])
        : [],
      status: row.status,
      attempts: row.attempts,
      maxAttempts: row.maxAttempts,
      lastError: row.lastError,
      nextAttemptAt: row.nextAttemptAt,
      sentAt: row.sentAt,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }
}
