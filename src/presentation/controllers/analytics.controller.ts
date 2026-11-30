import { Request, Response } from 'express';
import { HttpStatus } from '@shared/constants/httpStatus';
import { TrackAnalyticsEventUseCase } from '@application/use-cases/analytics/TrackAnalyticsEvent.usecase';
import { GetAdminAnalyticsOverviewUseCase } from '@application/use-cases/analytics/GetAdminAnalyticsOverview.usecase';

export class AnalyticsController {
  constructor(
    private readonly trackEventUseCase: TrackAnalyticsEventUseCase,
    private readonly getOverviewUseCase: GetAdminAnalyticsOverviewUseCase,
  ) {}

  trackEvent = async (req: Request, res: Response): Promise<void> => {
    const event = await this.trackEventUseCase.execute({
      tenantId: req.auth?.tenantId ?? 'createen',
      userId: req.auth?.userId ?? null,
      eventType: req.body.eventType,
      entityType: req.body.entityType,
      entityId: req.body.entityId,
      path: req.body.path,
      metadataJson: req.body.metadataJson,
      ipAddress: req.ip ?? null,
      userAgent: req.headers['user-agent'] ?? null,
    });
    res.status(HttpStatus.CREATED).json({ data: event.toJSON() });
  };

  adminOverview = async (req: Request, res: Response): Promise<void> => {
    const days = req.query.days ? Number(req.query.days) : 30;
    const tenantId = req.auth?.tenantId ?? 'createen';
    const overview = await this.getOverviewUseCase.execute(tenantId, days);
    res.status(HttpStatus.OK).json({ data: overview });
  };
}
