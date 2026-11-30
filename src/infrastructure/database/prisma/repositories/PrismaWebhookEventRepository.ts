import { Prisma, PrismaClient, WebhookEvent as PrismaWebhookEvent } from '@prisma/client';
import { WebhookEvent } from '@domain/entities/WebhookEvent.entity';
import { IWebhookEventRepository } from '@domain/repositories/IWebhookEventRepository';

export class PrismaWebhookEventRepository implements IWebhookEventRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByEventId(eventId: string): Promise<WebhookEvent | null> {
    const row = await this.prisma.webhookEvent.findUnique({ where: { eventId } });
    return row ? this.toDomain(row) : null;
  }

  async create(event: WebhookEvent): Promise<WebhookEvent> {
    const row = await this.prisma.webhookEvent.create({
      data: {
        id: event.id,
        provider: event.provider,
        eventId: event.eventId,
        eventType: event.eventType,
        payloadJson: event.payloadJson as Prisma.InputJsonValue,
        processedAt: event.processedAt,
      },
    });
    return this.toDomain(row);
  }

  private toDomain(row: PrismaWebhookEvent): WebhookEvent {
    return WebhookEvent.fromPersistence({
      id: row.id,
      provider: row.provider,
      eventId: row.eventId,
      eventType: row.eventType,
      payloadJson: (row.payloadJson ?? {}) as Record<string, unknown>,
      processedAt: row.processedAt,
      createdAt: row.createdAt,
    });
  }
}
