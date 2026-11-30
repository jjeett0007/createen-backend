export interface TrackAnalyticsEventDTO {
  tenantId: string;
  userId?: string | null;
  eventType: string;
  entityType?: string | null;
  entityId?: string | null;
  path?: string | null;
  metadataJson?: Record<string, unknown> | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export interface IssueCertificateDTO {
  userId: string;
  programId: string;
  bypassCompletionCheck?: boolean;
}
