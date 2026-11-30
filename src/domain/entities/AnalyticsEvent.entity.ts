export interface AnalyticsEventProps {
  id: string;
  tenantId: string;
  userId: string | null;
  eventType: string;
  entityType: string | null;
  entityId: string | null;
  path: string | null;
  metadataJson: Record<string, unknown> | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: Date;
}

export class AnalyticsEvent {
  private constructor(private props: AnalyticsEventProps) {}

  static create(
    props: Omit<AnalyticsEventProps, 'createdAt' | 'userId' | 'entityType' | 'entityId' | 'path' | 'metadataJson' | 'ipAddress' | 'userAgent'> & {
      userId?: string | null;
      entityType?: string | null;
      entityId?: string | null;
      path?: string | null;
      metadataJson?: Record<string, unknown> | null;
      ipAddress?: string | null;
      userAgent?: string | null;
    },
  ): AnalyticsEvent {
    return new AnalyticsEvent({
      ...props,
      userId: props.userId ?? null,
      entityType: props.entityType ?? null,
      entityId: props.entityId ?? null,
      path: props.path ?? null,
      metadataJson: props.metadataJson ?? null,
      ipAddress: props.ipAddress ?? null,
      userAgent: props.userAgent ?? null,
      createdAt: new Date(),
    });
  }

  static fromPersistence(props: AnalyticsEventProps): AnalyticsEvent {
    return new AnalyticsEvent(props);
  }

  get id(): string { return this.props.id; }
  get tenantId(): string { return this.props.tenantId; }
  get userId(): string | null { return this.props.userId; }
  get eventType(): string { return this.props.eventType; }
  get entityType(): string | null { return this.props.entityType; }
  get entityId(): string | null { return this.props.entityId; }
  get path(): string | null { return this.props.path; }
  get metadataJson(): Record<string, unknown> | null { return this.props.metadataJson; }
  get ipAddress(): string | null { return this.props.ipAddress; }
  get userAgent(): string | null { return this.props.userAgent; }
  get createdAt(): Date { return this.props.createdAt; }

  toJSON() {
    return { ...this.props };
  }
}
