import { Prisma, PrismaClient, AnalyticsEvent as PrismaAnalyticsEvent } from '@prisma/client';
import { AnalyticsEvent } from '@domain/entities/AnalyticsEvent.entity';
import { IAnalyticsEventRepository } from '@domain/repositories/IAnalyticsEventRepository';

export class PrismaAnalyticsEventRepository implements IAnalyticsEventRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(event: AnalyticsEvent): Promise<AnalyticsEvent> {
    const row = await this.prisma.analyticsEvent.create({
      data: {
        id: event.id,
        tenantId: event.tenantId,
        userId: event.userId,
        eventType: event.eventType,
        entityType: event.entityType,
        entityId: event.entityId,
        path: event.path,
        metadataJson: event.metadataJson
          ? (event.metadataJson as Prisma.InputJsonValue)
          : Prisma.JsonNull,
        ipAddress: event.ipAddress,
        userAgent: event.userAgent,
      },
    });
    return this.toDomain(row);
  }

  async findAll(filter?: {
    tenantId?: string;
    eventType?: string;
    since?: Date;
  }): Promise<AnalyticsEvent[]> {
    const rows = await this.prisma.analyticsEvent.findMany({
      where: {
        ...(filter?.tenantId ? { tenantId: filter.tenantId } : {}),
        ...(filter?.eventType ? { eventType: filter.eventType } : {}),
        ...(filter?.since ? { createdAt: { gte: filter.since } } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((r) => this.toDomain(r));
  }

  private toDomain(row: PrismaAnalyticsEvent): AnalyticsEvent {
    return AnalyticsEvent.fromPersistence({
      id: row.id,
      tenantId: row.tenantId,
      userId: row.userId,
      eventType: row.eventType,
      entityType: row.entityType,
      entityId: row.entityId,
      path: row.path,
      metadataJson: (row.metadataJson as Record<string, unknown> | null) ?? null,
      ipAddress: row.ipAddress,
      userAgent: row.userAgent,
      createdAt: row.createdAt,
    });
  }
}
