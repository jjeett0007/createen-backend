import { PrismaClient, Certificate as PrismaCertificate } from '@prisma/client';
import { Certificate } from '@domain/entities/Certificate.entity';
import { ICertificateRepository } from '@domain/repositories/ICertificateRepository';

export class PrismaCertificateRepository implements ICertificateRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(certificate: Certificate): Promise<Certificate> {
    const row = await this.prisma.certificate.create({
      data: {
        id: certificate.id,
        userId: certificate.userId,
        programId: certificate.programId,
        enrollmentId: certificate.enrollmentId,
        verificationCode: certificate.verificationCode,
        mediaAssetId: certificate.mediaAssetId,
        issuedAt: certificate.issuedAt,
      },
    });
    return this.toDomain(row);
  }

  async findById(id: string): Promise<Certificate | null> {
    const row = await this.prisma.certificate.findUnique({ where: { id } });
    return row ? this.toDomain(row) : null;
  }

  async findByUserAndProgram(userId: string, programId: string): Promise<Certificate | null> {
    const row = await this.prisma.certificate.findUnique({
      where: { userId_programId: { userId, programId } },
    });
    return row ? this.toDomain(row) : null;
  }

  async findByVerificationCode(code: string): Promise<Certificate | null> {
    const row = await this.prisma.certificate.findUnique({
      where: { verificationCode: code },
    });
    return row ? this.toDomain(row) : null;
  }

  async findByUserId(userId: string): Promise<Certificate[]> {
    const rows = await this.prisma.certificate.findMany({
      where: { userId },
      orderBy: { issuedAt: 'desc' },
    });
    return rows.map((r) => this.toDomain(r));
  }

  async findAll(): Promise<Certificate[]> {
    const rows = await this.prisma.certificate.findMany({
      orderBy: { issuedAt: 'desc' },
    });
    return rows.map((r) => this.toDomain(r));
  }

  private toDomain(row: PrismaCertificate): Certificate {
    return Certificate.fromPersistence({
      id: row.id,
      userId: row.userId,
      programId: row.programId,
      enrollmentId: row.enrollmentId,
      verificationCode: row.verificationCode,
      mediaAssetId: row.mediaAssetId,
      issuedAt: row.issuedAt,
      createdAt: row.createdAt,
    });
  }
}
