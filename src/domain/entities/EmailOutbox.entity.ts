export type EmailStatus = 'pending' | 'processing' | 'sent' | 'failed';

export interface EmailAttachment {
  filename: string;
  contentType: string;
  /** Base64 encoded binary content so it serializes safely in DB outbox JSON. */
  contentBase64: string;
}

export interface EmailOutboxProps {
  id: string;
  fromName: string | null;
  fromAddress: string;
  toAddress: string;
  subject: string;
  template: string;
  payloadJson: Record<string, unknown>;
  htmlBody: string;
  textBody: string;
  attachments: EmailAttachment[];
  status: EmailStatus;
  attempts: number;
  maxAttempts: number;
  lastError: string | null;
  nextAttemptAt: Date;
  sentAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export class EmailOutbox {
  private constructor(private props: EmailOutboxProps) {}

  static create(
    props: Omit<
      EmailOutboxProps,
      'status' | 'attempts' | 'lastError' | 'nextAttemptAt' | 'sentAt' | 'createdAt' | 'updatedAt'
    > & {
      nextAttemptAt?: Date;
    },
  ): EmailOutbox {
    const now = new Date();
    return new EmailOutbox({
      ...props,
      status: 'pending',
      attempts: 0,
      lastError: null,
      nextAttemptAt: props.nextAttemptAt ?? now,
      sentAt: null,
      createdAt: now,
      updatedAt: now,
    });
  }

  static fromPersistence(props: EmailOutboxProps): EmailOutbox {
    return new EmailOutbox(props);
  }

  get id(): string {
    return this.props.id;
  }

  get fromName(): string | null {
    return this.props.fromName;
  }

  get fromAddress(): string {
    return this.props.fromAddress;
  }

  get toAddress(): string {
    return this.props.toAddress;
  }

  get subject(): string {
    return this.props.subject;
  }

  get template(): string {
    return this.props.template;
  }

  get payloadJson(): Record<string, unknown> {
    return this.props.payloadJson;
  }

  get htmlBody(): string {
    return this.props.htmlBody;
  }

  get textBody(): string {
    return this.props.textBody;
  }

  get attachments(): EmailAttachment[] {
    return this.props.attachments;
  }

  get status(): EmailStatus {
    return this.props.status;
  }

  get attempts(): number {
    return this.props.attempts;
  }

  get maxAttempts(): number {
    return this.props.maxAttempts;
  }

  get lastError(): string | null {
    return this.props.lastError;
  }

  get nextAttemptAt(): Date {
    return this.props.nextAttemptAt;
  }

  get sentAt(): Date | null {
    return this.props.sentAt;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  markProcessing(): void {
    this.props.status = 'processing';
    this.props.attempts += 1;
    this.props.updatedAt = new Date();
  }

  markSent(at: Date = new Date()): void {
    this.props.status = 'sent';
    this.props.sentAt = at;
    this.props.lastError = null;
    this.props.updatedAt = at;
  }

  markFailed(errorMessage: string, retryDelayMs = 30_000): void {
    const now = new Date();
    this.props.lastError = errorMessage;
    if (this.props.attempts >= this.props.maxAttempts) {
      this.props.status = 'failed';
    } else {
      this.props.status = 'pending';
      this.props.nextAttemptAt = new Date(now.getTime() + retryDelayMs * this.props.attempts);
    }
    this.props.updatedAt = now;
  }
}
