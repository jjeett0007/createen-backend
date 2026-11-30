export type PurchaseStatus = 'pending' | 'paid' | 'failed' | 'refunded' | 'disputed';

export interface PurchaseProps {
  id: string;
  userId: string;
  programId: string;
  tenantId: string;
  provider: string;
  providerSessionId: string | null;
  providerPaymentIntentId: string | null;
  amountCents: number;
  currency: string;
  status: PurchaseStatus;
  receiptAssetId: string | null;
  paidAt: Date | null;
  refundedAt: Date | null;
  failureReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class Purchase {
  private constructor(private props: PurchaseProps) {}

  static create(
    props: Omit<
      PurchaseProps,
      | 'status'
      | 'providerSessionId'
      | 'providerPaymentIntentId'
      | 'receiptAssetId'
      | 'paidAt'
      | 'refundedAt'
      | 'failureReason'
      | 'createdAt'
      | 'updatedAt'
    > & {
      providerSessionId?: string | null;
      providerPaymentIntentId?: string | null;
    },
  ): Purchase {
    const now = new Date();
    return new Purchase({
      ...props,
      currency: props.currency.toUpperCase(),
      providerSessionId: props.providerSessionId ?? null,
      providerPaymentIntentId: props.providerPaymentIntentId ?? null,
      status: 'pending',
      receiptAssetId: null,
      paidAt: null,
      refundedAt: null,
      failureReason: null,
      createdAt: now,
      updatedAt: now,
    });
  }

  static fromPersistence(props: PurchaseProps): Purchase {
    return new Purchase(props);
  }

  get id(): string { return this.props.id; }
  get userId(): string { return this.props.userId; }
  get programId(): string { return this.props.programId; }
  get tenantId(): string { return this.props.tenantId; }
  get provider(): string { return this.props.provider; }
  get providerSessionId(): string | null { return this.props.providerSessionId; }
  get providerPaymentIntentId(): string | null { return this.props.providerPaymentIntentId; }
  get amountCents(): number { return this.props.amountCents; }
  get currency(): string { return this.props.currency; }
  get status(): PurchaseStatus { return this.props.status; }
  get receiptAssetId(): string | null { return this.props.receiptAssetId; }
  get paidAt(): Date | null { return this.props.paidAt; }
  get refundedAt(): Date | null { return this.props.refundedAt; }
  get failureReason(): string | null { return this.props.failureReason; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }

  attachSession(sessionId: string): void {
    this.props.providerSessionId = sessionId;
    this.props.updatedAt = new Date();
  }

  markPaid(paymentIntentId?: string | null, receiptAssetId?: string | null): void {
    const now = new Date();
    this.props.status = 'paid';
    if (paymentIntentId !== undefined) this.props.providerPaymentIntentId = paymentIntentId;
    if (receiptAssetId !== undefined) this.props.receiptAssetId = receiptAssetId;
    this.props.paidAt = this.props.paidAt ?? now;
    this.props.failureReason = null;
    this.props.updatedAt = now;
  }

  attachReceiptAsset(receiptAssetId: string): void {
    this.props.receiptAssetId = receiptAssetId;
    this.props.updatedAt = new Date();
  }

  markFailed(reason?: string): void {
    this.props.status = 'failed';
    this.props.failureReason = reason ?? 'Payment failed';
    this.props.updatedAt = new Date();
  }

  markRefunded(): void {
    const now = new Date();
    this.props.status = 'refunded';
    this.props.refundedAt = now;
    this.props.updatedAt = now;
  }

  markDisputed(reason?: string): void {
    this.props.status = 'disputed';
    this.props.failureReason = reason ?? 'Chargeback dispute opened';
    this.props.updatedAt = new Date();
  }

  toJSON() {
    return { ...this.props };
  }
}
