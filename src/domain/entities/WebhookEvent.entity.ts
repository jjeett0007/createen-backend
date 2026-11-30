export interface WebhookEventProps {
  id: string;
  provider: string;
  eventId: string;
  eventType: string;
  payloadJson: Record<string, unknown>;
  processedAt: Date;
  createdAt: Date;
}

export class WebhookEvent {
  private constructor(private props: WebhookEventProps) {}

  static create(
    props: Omit<WebhookEventProps, 'processedAt' | 'createdAt'>,
  ): WebhookEvent {
    const now = new Date();
    return new WebhookEvent({ ...props, processedAt: now, createdAt: now });
  }

  static fromPersistence(props: WebhookEventProps): WebhookEvent {
    return new WebhookEvent(props);
  }

  get id(): string { return this.props.id; }
  get provider(): string { return this.props.provider; }
  get eventId(): string { return this.props.eventId; }
  get eventType(): string { return this.props.eventType; }
  get payloadJson(): Record<string, unknown> { return this.props.payloadJson; }
  get processedAt(): Date { return this.props.processedAt; }
  get createdAt(): Date { return this.props.createdAt; }
}
