import { v4 as uuidv4 } from 'uuid';
import { AnalyticsEvent } from '@domain/entities/AnalyticsEvent.entity';
import { IAnalyticsEventRepository } from '@domain/repositories/IAnalyticsEventRepository';
import { TrackAnalyticsEventDTO } from '@application/dtos/CertificateAnalytics.dto';

export class TrackAnalyticsEventUseCase {
  constructor(private readonly analyticsRepository: IAnalyticsEventRepository) {}

  async execute(input: TrackAnalyticsEventDTO): Promise<AnalyticsEvent> {
    const event = AnalyticsEvent.create({
      id: uuidv4(),
      tenantId: input.tenantId,
      userId: input.userId,
      eventType: input.eventType,
      entityType: input.entityType,
      entityId: input.entityId,
      path: input.path,
      metadataJson: input.metadataJson,
      ipAddress: input.ipAddress,
      userAgent: input.userAgent,
    });

    return this.analyticsRepository.create(event);
  }
}
