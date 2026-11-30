import { PrismaClient, Purchase as PrismaPurchase } from '@prisma/client';
import { Purchase, PurchaseStatus } from '@domain/entities/Purchase.entity';
import { IPurchaseRepository } from '@domain/repositories/IPurchaseRepository';

export class PrismaPurchaseRepository implements IPurchaseRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(purchase: Purchase): Promise<Purchase> {
    const row = await this.prisma.purchase.create({
      data: {
        id: purchase.id,
        userId: purchase.userId,
        programId: purchase.programId,
        tenantId: purchase.tenantId,
        provider: purchase.provider,
        providerSessionId: purchase.providerSessionId,
        providerPaymentIntentId: purchase.providerPaymentIntentId,
        amountCents: purchase.amountCents,
        currency: purchase.currency,
        status: purchase.status,
        receiptAssetId: purchase.receiptAssetId,
        paidAt: purchase.paidAt,
        refundedAt: purchase.refundedAt,
        failureReason: purchase.failureReason,
      },
    });
    return this.toDomain(row);
  }

  async findById(id: string): Promise<Purchase | null> {
    const row = await this.prisma.purchase.findUnique({ where: { id } });
    return row ? this.toDomain(row) : null;
  }

  async findByProviderSessionId(sessionId: string): Promise<Purchase | null> {
    const row = await this.prisma.purchase.findUnique({
      where: { providerSessionId: sessionId },
    });
    return row ? this.toDomain(row) : null;
  }

  async findByProviderPaymentIntentId(paymentIntentId: string): Promise<Purchase | null> {
    const row = await this.prisma.purchase.findUnique({
      where: { providerPaymentIntentId: paymentIntentId },
    });
    return row ? this.toDomain(row) : null;
  }

  async findByUserId(userId: string): Promise<Purchase[]> {
    const rows = await this.prisma.purchase.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((r) => this.toDomain(r));
  }

  async findAll(filter?: { tenantId?: string; status?: PurchaseStatus }): Promise<Purchase[]> {
    const rows = await this.prisma.purchase.findMany({
      where: {
        ...(filter?.tenantId ? { tenantId: filter.tenantId } : {}),
        ...(filter?.status ? { status: filter.status } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((r) => this.toDomain(r));
  }

  async update(purchase: Purchase): Promise<Purchase> {
    const row = await this.prisma.purchase.update({
      where: { id: purchase.id },
      data: {
        providerSessionId: purchase.providerSessionId,
        providerPaymentIntentId: purchase.providerPaymentIntentId,
        status: purchase.status,
        receiptAssetId: purchase.receiptAssetId,
        paidAt: purchase.paidAt,
        refundedAt: purchase.refundedAt,
        failureReason: purchase.failureReason,
      },
    });
    return this.toDomain(row);
  }

  private toDomain(row: PrismaPurchase): Purchase {
    return Purchase.fromPersistence({
      id: row.id,
      userId: row.userId,
      programId: row.programId,
      tenantId: row.tenantId,
      provider: row.provider,
      providerSessionId: row.providerSessionId,
      providerPaymentIntentId: row.providerPaymentIntentId,
      amountCents: row.amountCents,
      currency: row.currency,
      status: row.status,
      receiptAssetId: row.receiptAssetId,
      paidAt: row.paidAt,
      refundedAt: row.refundedAt,
      failureReason: row.failureReason,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }
}
