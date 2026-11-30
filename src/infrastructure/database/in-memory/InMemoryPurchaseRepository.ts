import { Purchase, PurchaseStatus } from '@domain/entities/Purchase.entity';
import { IPurchaseRepository } from '@domain/repositories/IPurchaseRepository';

export class InMemoryPurchaseRepository implements IPurchaseRepository {
  private readonly purchases = new Map<string, Purchase>();

  async create(purchase: Purchase): Promise<Purchase> {
    this.purchases.set(purchase.id, purchase);
    return purchase;
  }

  async findById(id: string): Promise<Purchase | null> {
    return this.purchases.get(id) ?? null;
  }

  async findByProviderSessionId(sessionId: string): Promise<Purchase | null> {
    for (const p of this.purchases.values()) {
      if (p.providerSessionId === sessionId) return p;
    }
    return null;
  }

  async findByProviderPaymentIntentId(paymentIntentId: string): Promise<Purchase | null> {
    for (const p of this.purchases.values()) {
      if (p.providerPaymentIntentId === paymentIntentId) return p;
    }
    return null;
  }

  async findByUserId(userId: string): Promise<Purchase[]> {
    return Array.from(this.purchases.values())
      .filter((p) => p.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async findAll(filter?: { tenantId?: string; status?: PurchaseStatus }): Promise<Purchase[]> {
    return Array.from(this.purchases.values())
      .filter((p) => {
        if (filter?.tenantId && p.tenantId !== filter.tenantId) return false;
        if (filter?.status && p.status !== filter.status) return false;
        return true;
      })
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async update(purchase: Purchase): Promise<Purchase> {
    this.purchases.set(purchase.id, purchase);
    return purchase;
  }
}
