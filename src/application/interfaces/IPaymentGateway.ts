export interface CreateCheckoutSessionInput {
  purchaseId: string;
  userId: string;
  userEmail: string;
  programId: string;
  programTitle: string;
  amountCents: number;
  currency: string;
  successUrl: string;
  cancelUrl: string;
  metadata?: Record<string, string>;
}

export interface CheckoutSessionResult {
  provider: string;
  sessionId: string;
  checkoutUrl: string;
}

export type PaymentWebhookEventType =
  | 'checkout.completed'
  | 'payment.failed'
  | 'payment.refunded'
  | 'payment.disputed'
  | 'ignored';

export interface ParsedPaymentWebhookEvent {
  eventId: string;
  rawType: string;
  type: PaymentWebhookEventType;
  sessionId?: string;
  paymentIntentId?: string;
  purchaseId?: string;
  failureReason?: string;
  payload: Record<string, unknown>;
}

export interface IPaymentGateway {
  readonly provider: string;
  createCheckoutSession(input: CreateCheckoutSessionInput): Promise<CheckoutSessionResult>;
  verifyAndParseWebhook(rawBody: Buffer, signature: string): ParsedPaymentWebhookEvent;
  refundPayment(paymentIntentId: string, reason?: string): Promise<{ refundId: string }>;
}
