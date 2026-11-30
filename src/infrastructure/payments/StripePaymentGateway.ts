import Stripe from 'stripe';
import {
  CheckoutSessionResult,
  CreateCheckoutSessionInput,
  IPaymentGateway,
  ParsedPaymentWebhookEvent,
} from '@application/interfaces/IPaymentGateway';
import { ValidationError } from '@domain/errors/DomainError';

export class StripePaymentGateway implements IPaymentGateway {
  readonly provider = 'stripe';
  private readonly stripe: Stripe | null;

  constructor(
    secretKey: string,
    private readonly webhookSecret: string,
  ) {
    this.stripe = secretKey ? new Stripe(secretKey) : null;
  }

  private getClient(): Stripe {
    if (!this.stripe) {
      throw new ValidationError('Stripe is not configured (missing STRIPE_SECRET_KEY)');
    }
    return this.stripe;
  }

  async createCheckoutSession(input: CreateCheckoutSessionInput): Promise<CheckoutSessionResult> {
    const client = this.getClient();
    const session = await client.checkout.sessions.create({
      mode: 'payment',
      customer_email: input.userEmail,
      line_items: [
        {
          price_data: {
            currency: input.currency.toLowerCase(),
            unit_amount: input.amountCents,
            product_data: {
              name: input.programTitle,
            },
          },
          quantity: 1,
        },
      ],
      metadata: {
        purchaseId: input.purchaseId,
        userId: input.userId,
        programId: input.programId,
        ...(input.metadata ?? {}),
      },
      success_url: input.successUrl,
      cancel_url: input.cancelUrl,
    });

    if (!session.url) {
      throw new Error('Stripe did not return a checkout URL');
    }

    return {
      provider: this.provider,
      sessionId: session.id,
      checkoutUrl: session.url,
    };
  }

  verifyAndParseWebhook(rawBody: Buffer, signature: string): ParsedPaymentWebhookEvent {
    const client = this.getClient();
    if (!this.webhookSecret) {
      throw new ValidationError('Stripe webhook secret is not configured');
    }

    let event: Stripe.Event;
    try {
      event = client.webhooks.constructEvent(rawBody, signature, this.webhookSecret);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Invalid Stripe webhook signature';
      throw new ValidationError(msg);
    }

    const obj = event.data.object as unknown as Record<string, unknown>;

    switch (event.type) {
      case 'checkout.session.completed': {
        const metadata = (obj.metadata ?? {}) as Record<string, string>;
        return {
          eventId: event.id,
          rawType: event.type,
          type: 'checkout.completed',
          sessionId: typeof obj.id === 'string' ? obj.id : undefined,
          paymentIntentId:
            typeof obj.payment_intent === 'string' ? obj.payment_intent : undefined,
          purchaseId: metadata.purchaseId,
          payload: obj,
        };
      }
      case 'payment_intent.payment_failed': {
        const lastError = obj.last_payment_error as { message?: string } | undefined;
        return {
          eventId: event.id,
          rawType: event.type,
          type: 'payment.failed',
          paymentIntentId: typeof obj.id === 'string' ? obj.id : undefined,
          failureReason: lastError?.message ?? 'Payment failed',
          payload: obj,
        };
      }
      case 'charge.refunded': {
        return {
          eventId: event.id,
          rawType: event.type,
          type: 'payment.refunded',
          paymentIntentId:
            typeof obj.payment_intent === 'string' ? obj.payment_intent : undefined,
          payload: obj,
        };
      }
      case 'charge.dispute.created': {
        return {
          eventId: event.id,
          rawType: event.type,
          type: 'payment.disputed',
          paymentIntentId:
            typeof obj.payment_intent === 'string' ? obj.payment_intent : undefined,
          failureReason: typeof obj.reason === 'string' ? obj.reason : 'Dispute opened',
          payload: obj,
        };
      }
      default:
        return {
          eventId: event.id,
          rawType: event.type,
          type: 'ignored',
          payload: obj,
        };
    }
  }

  async refundPayment(paymentIntentId: string, reason?: string): Promise<{ refundId: string }> {
    const client = this.getClient();
    const refund = await client.refunds.create({
      payment_intent: paymentIntentId,
      reason: reason === 'fraudulent' ? 'fraudulent' : 'requested_by_customer',
    });
    return { refundId: refund.id };
  }
}
