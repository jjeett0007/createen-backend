import { ICertificateRepository } from '@domain/repositories/ICertificateRepository';
import { IUserRepository } from '@domain/repositories/IUserRepository';
import { IProgramRepository } from '@domain/repositories/IProgramRepository';
import { NotFoundError } from '@domain/errors/DomainError';

export class VerifyCertificateUseCase {
  constructor(
    private readonly certificateRepository: ICertificateRepository,
    private readonly userRepository: IUserRepository,
    private readonly programRepository: IProgramRepository,
  ) {}

  async execute(verificationCode: string) {
    const cert = await this.certificateRepository.findByVerificationCode(verificationCode);
    if (!cert) {
      throw new NotFoundError('Certificate', verificationCode);
    }

    const [user, program] = await Promise.all([
      this.userRepository.findById(cert.userId),
      this.programRepository.findById(cert.programId),
    ]);

    return {
      valid: true,
      verificationCode: cert.verificationCode,
      recipientName: user?.name ?? 'Unknown',
      programTitle: program?.title ?? 'Unknown',
      issuedAt: cert.issuedAt,
    };
  }
}
