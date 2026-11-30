import { Purchase, PurchaseStatus } from '@domain/entities/Purchase.entity';
import { IPurchaseRepository } from '@domain/repositories/IPurchaseRepository';

export class AdminListPurchasesUseCase {
  constructor(private readonly purchaseRepository: IPurchaseRepository) {}

  async execute(filter?: { tenantId?: string; status?: PurchaseStatus }): Promise<Purchase[]> {
    return this.purchaseRepository.findAll(filter);
  }
}
