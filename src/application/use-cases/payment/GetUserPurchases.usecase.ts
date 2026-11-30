import { Purchase } from '@domain/entities/Purchase.entity';
import { IPurchaseRepository } from '@domain/repositories/IPurchaseRepository';

export class GetUserPurchasesUseCase {
  constructor(private readonly purchaseRepository: IPurchaseRepository) {}

  async execute(userId: string): Promise<Purchase[]> {
    return this.purchaseRepository.findByUserId(userId);
  }
}
