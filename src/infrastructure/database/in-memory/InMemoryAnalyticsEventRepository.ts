import { AnalyticsEvent } from '@domain/entities/AnalyticsEvent.entity';
import { IAnalyticsEventRepository } from '@domain/repositories/IAnalyticsEventRepository';

export class InMemoryAnalyticsEventRepository implements IAnalyticsEventRepository {
  private readonly events: AnalyticsEvent[] = [];

  async create(event: AnalyticsEvent): Promise<AnalyticsEvent> {
    this.events.push(event);
    return event;
  }

  async findAll(filter?: {
    tenantId?: string;
    eventType?: string;
    since?: Date;
  }): Promise<AnalyticsEvent[]> {
    return this.events.filter((e) => {
      if (filter?.tenantId && e.tenantId !== filter.tenantId) return false;
      if (filter?.eventType && e.eventType !== filter.eventType) return false;
      if (filter?.since && e.createdAt < filter.since) return false;
      return true;
    });
  }
}
