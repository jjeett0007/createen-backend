import { Certificate } from '@domain/entities/Certificate.entity';
import { ICertificateRepository } from '@domain/repositories/ICertificateRepository';

export class GetUserCertificatesUseCase {
  constructor(private readonly certificateRepository: ICertificateRepository) {}

  async execute(userId: string): Promise<Certificate[]> {
    return this.certificateRepository.findByUserId(userId);
  }
}
