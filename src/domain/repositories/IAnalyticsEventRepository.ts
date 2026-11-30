import { AnalyticsEvent } from '@domain/entities/AnalyticsEvent.entity';

export interface IAnalyticsEventRepository {
  create(event: AnalyticsEvent): Promise<AnalyticsEvent>;
  findAll(filter?: { tenantId?: string; eventType?: string; since?: Date }): Promise<AnalyticsEvent[]>;
}
