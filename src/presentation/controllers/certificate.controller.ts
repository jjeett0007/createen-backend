import { Request, Response } from 'express';
import { HttpStatus } from '@shared/constants/httpStatus';
import { UnauthorizedError } from '@domain/errors/DomainError';
import { GetUserCertificatesUseCase } from '@application/use-cases/certificate/GetUserCertificates.usecase';
import { DownloadCertificateUseCase } from '@application/use-cases/certificate/DownloadCertificate.usecase';
import { VerifyCertificateUseCase } from '@application/use-cases/certificate/VerifyCertificate.usecase';
import { AdminListCertificatesUseCase } from '@application/use-cases/certificate/AdminListCertificates.usecase';
import { IssueCertificateUseCase } from '@application/use-cases/certificate/IssueCertificate.usecase';

export class CertificateController {
  constructor(
    private readonly getUserCertificatesUseCase: GetUserCertificatesUseCase,
    private readonly downloadCertificateUseCase: DownloadCertificateUseCase,
    private readonly verifyCertificateUseCase: VerifyCertificateUseCase,
    private readonly adminListCertificatesUseCase: AdminListCertificatesUseCase,
    private readonly issueCertificateUseCase: IssueCertificateUseCase,
  ) {}

  listMine = async (req: Request, res: Response): Promise<void> => {
    if (!req.auth) throw new UnauthorizedError();
    const certs = await this.getUserCertificatesUseCase.execute(req.auth.userId);
    res.status(HttpStatus.OK).json({ data: certs.map((c) => c.toJSON()) });
  };

  download = async (req: Request, res: Response): Promise<void> => {
    if (!req.auth) throw new UnauthorizedError();
    const data = await this.downloadCertificateUseCase.execute({
      certificateId: req.params.id,
      userId: req.auth.userId,
      userRole: req.auth.role,
    });
    res.status(HttpStatus.OK).json({ data });
  };

  verify = async (req: Request, res: Response): Promise<void> => {
    const data = await this.verifyCertificateUseCase.execute(req.params.code);
    res.status(HttpStatus.OK).json({ data });
  };

  // ---- Admin ----

  adminList = async (_req: Request, res: Response): Promise<void> => {
    const certs = await this.adminListCertificatesUseCase.execute();
    res.status(HttpStatus.OK).json({ data: certs.map((c) => c.toJSON()) });
  };

  adminIssue = async (req: Request, res: Response): Promise<void> => {
    const cert = await this.issueCertificateUseCase.execute(req.body);
    res.status(HttpStatus.CREATED).json({ data: cert.toJSON() });
  };
}
