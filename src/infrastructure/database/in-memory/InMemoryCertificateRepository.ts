import { Certificate } from '@domain/entities/Certificate.entity';
import { ICertificateRepository } from '@domain/repositories/ICertificateRepository';

export class InMemoryCertificateRepository implements ICertificateRepository {
  private readonly certificates = new Map<string, Certificate>();

  async create(certificate: Certificate): Promise<Certificate> {
    this.certificates.set(certificate.id, certificate);
    return certificate;
  }

  async findById(id: string): Promise<Certificate | null> {
    return this.certificates.get(id) ?? null;
  }

  async findByUserAndProgram(userId: string, programId: string): Promise<Certificate | null> {
    for (const c of this.certificates.values()) {
      if (c.userId === userId && c.programId === programId) return c;
    }
    return null;
  }

  async findByVerificationCode(code: string): Promise<Certificate | null> {
    for (const c of this.certificates.values()) {
      if (c.verificationCode === code) return c;
    }
    return null;
  }

  async findByUserId(userId: string): Promise<Certificate[]> {
    return Array.from(this.certificates.values())
      .filter((c) => c.userId === userId)
      .sort((a, b) => b.issuedAt.getTime() - a.issuedAt.getTime());
  }

  async findAll(): Promise<Certificate[]> {
    return Array.from(this.certificates.values()).sort(
      (a, b) => b.issuedAt.getTime() - a.issuedAt.getTime(),
    );
  }
}
