import { Purchase, PurchaseStatus } from '@domain/entities/Purchase.entity';

export interface IPurchaseRepository {
  create(purchase: Purchase): Promise<Purchase>;
  findById(id: string): Promise<Purchase | null>;
  findByProviderSessionId(sessionId: string): Promise<Purchase | null>;
  findByProviderPaymentIntentId(paymentIntentId: string): Promise<Purchase | null>;
  findByUserId(userId: string): Promise<Purchase[]>;
  findAll(filter?: { tenantId?: string; status?: PurchaseStatus }): Promise<Purchase[]>;
  update(purchase: Purchase): Promise<Purchase>;
}
