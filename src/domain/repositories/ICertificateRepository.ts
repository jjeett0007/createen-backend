import { Certificate } from '@domain/entities/Certificate.entity';

export interface ICertificateRepository {
  create(certificate: Certificate): Promise<Certificate>;
  findById(id: string): Promise<Certificate | null>;
  findByUserAndProgram(userId: string, programId: string): Promise<Certificate | null>;
  findByVerificationCode(code: string): Promise<Certificate | null>;
  findByUserId(userId: string): Promise<Certificate[]>;
  findAll(): Promise<Certificate[]>;
}
