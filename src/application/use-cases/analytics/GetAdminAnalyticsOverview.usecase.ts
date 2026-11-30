import { IUserRepository } from '@domain/repositories/IUserRepository';
import { IEnrollmentRepository } from '@domain/repositories/IEnrollmentRepository';
import { IPurchaseRepository } from '@domain/repositories/IPurchaseRepository';
import { IAnalyticsEventRepository } from '@domain/repositories/IAnalyticsEventRepository';
import { ICertificateRepository } from '@domain/repositories/ICertificateRepository';

export class GetAdminAnalyticsOverviewUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly enrollmentRepository: IEnrollmentRepository,
    private readonly purchaseRepository: IPurchaseRepository,
    private readonly certificateRepository: ICertificateRepository,
    private readonly analyticsRepository: IAnalyticsEventRepository,
  ) {}

  async execute(tenantId: string, days = 30) {
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const [users, enrollments, purchases, certificates, events] = await Promise.all([
      this.userRepository.findAll(tenantId),
      this.enrollmentRepository.findAll(),
      this.purchaseRepository.findAll({ tenantId }),
      this.certificateRepository.findAll(),
      this.analyticsRepository.findAll({ tenantId, since }),
    ]);

    const revenueByCurrency: Record<string, number> = {};
    let paidPurchasesCount = 0;
    for (const p of purchases) {
      if (p.status === 'paid') {
        paidPurchasesCount += 1;
        revenueByCurrency[p.currency] = (revenueByCurrency[p.currency] ?? 0) + p.amountCents;
      }
    }

    const pathCounts = new Map<string, number>();
    const ipCounts = new Map<string, number>();
    let lessonViews = 0;

    for (const evt of events) {
      if (evt.eventType === 'lesson_view') lessonViews += 1;
      if (evt.path) pathCounts.set(evt.path, (pathCounts.get(evt.path) ?? 0) + 1);
      if (evt.ipAddress) ipCounts.set(evt.ipAddress, (ipCounts.get(evt.ipAddress) ?? 0) + 1);
    }

    const topPaths = Array.from(pathCounts.entries())
      .map(([path, count]) => ({ path, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const highTrafficIps = Array.from(ipCounts.entries())
      .filter(([, count]) => count >= 100)
      .map(([ipAddress, count]) => ({ ipAddress, count }));

    return {
      periodDays: days,
      registrations: users.length,
      enrollments: enrollments.filter((e) => e.hasAccess()).length,
      completedEnrollments: enrollments.filter((e) => e.status === 'completed').length,
      paidPurchases: paidPurchasesCount,
      revenueCentsByCurrency: revenueByCurrency,
      certificatesIssued: certificates.length,
      lessonViews,
      totalTrackedEvents: events.length,
      topPaths,
      unusualTrafficAlerts: highTrafficIps,
    };
  }
}
