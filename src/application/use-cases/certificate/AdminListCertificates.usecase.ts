import { Certificate } from '@domain/entities/Certificate.entity';
import { ICertificateRepository } from '@domain/repositories/ICertificateRepository';

export class AdminListCertificatesUseCase {
  constructor(private readonly certificateRepository: ICertificateRepository) {}

  async execute(): Promise<Certificate[]> {
    return this.certificateRepository.findAll();
  }
}
