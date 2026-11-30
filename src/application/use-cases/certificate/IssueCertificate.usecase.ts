import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { Certificate } from '@domain/entities/Certificate.entity';
import { MediaAsset } from '@domain/entities/MediaAsset.entity';
import { ICertificateRepository } from '@domain/repositories/ICertificateRepository';
import { IEnrollmentRepository } from '@domain/repositories/IEnrollmentRepository';
import { IProgramRepository } from '@domain/repositories/IProgramRepository';
import { IModuleRepository } from '@domain/repositories/IModuleRepository';
import { ILessonRepository } from '@domain/repositories/ILessonRepository';
import { ILessonProgressRepository } from '@domain/repositories/ILessonProgressRepository';
import { IUserRepository } from '@domain/repositories/IUserRepository';
import { IMediaAssetRepository } from '@domain/repositories/IMediaAssetRepository';
import { IPdfService } from '@application/interfaces/IPdfService';
import { IStorageService } from '@application/interfaces/IStorageService';
import { IMediaDeliveryService } from '@application/interfaces/IMediaDeliveryService';
import { IEmailService } from '@application/interfaces/IEmailService';
import { NotFoundError, ValidationError } from '@domain/errors/DomainError';
import { IssueCertificateDTO } from '@application/dtos/CertificateAnalytics.dto';

export class IssueCertificateUseCase {
  constructor(
    private readonly certificateRepository: ICertificateRepository,
    private readonly enrollmentRepository: IEnrollmentRepository,
    private readonly programRepository: IProgramRepository,
    private readonly moduleRepository: IModuleRepository,
    private readonly lessonRepository: ILessonRepository,
    private readonly progressRepository: ILessonProgressRepository,
    private readonly userRepository: IUserRepository,
    private readonly mediaRepository: IMediaAssetRepository,
    private readonly pdfService: IPdfService,
    private readonly storageService: IStorageService,
    private readonly mediaDeliveryService: IMediaDeliveryService,
    private readonly emailService: IEmailService,
    private readonly appUrl: string,
  ) {}

  async execute(input: IssueCertificateDTO): Promise<Certificate> {
    const existing = await this.certificateRepository.findByUserAndProgram(
      input.userId,
      input.programId,
    );
    if (existing) {
      return existing;
    }

    const user = await this.userRepository.findById(input.userId);
    if (!user) throw new NotFoundError('User', input.userId);

    const program = await this.programRepository.findById(input.programId);
    if (!program) throw new NotFoundError('Program', input.programId);

    const enrollment = await this.enrollmentRepository.findByUserAndProgram(
      input.userId,
      input.programId,
    );
    if (!enrollment || !enrollment.hasAccess()) {
      throw new ValidationError('User does not have an active enrollment for this program');
    }

    if (!input.bypassCompletionCheck) {
      const modules = await this.moduleRepository.findByProgramId(program.id);
      const lessons = (await this.lessonRepository.findByModuleIds(modules.map((m) => m.id))).filter(
        (l) => l.isPublished,
      );
      if (lessons.length === 0) {
        throw new ValidationError('Program has no published lessons to complete');
      }
      const progress = await this.progressRepository.findByUserAndLessonIds(
        user.id,
        lessons.map((l) => l.id),
      );
      const completedSet = new Set(progress.filter((p) => p.isCompleted).map((p) => p.lessonId));
      const allCompleted = lessons.every((l) => completedSet.has(l.id));
      if (!allCompleted) {
        throw new ValidationError('Program completion criteria have not been met yet');
      }
    }

    if (enrollment.status !== 'completed') {
      enrollment.markCompleted();
      await this.enrollmentRepository.update(enrollment);
    }

    const verificationCode = `CRT-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;
    const issuedAt = new Date();
    const verificationUrl = `${this.appUrl.replace(/\/$/, '')}/certificates/verify/${verificationCode}`;

    const pdfBuffer = await this.pdfService.generateCertificatePdf({
      recipientName: user.name,
      programTitle: program.title,
      verificationCode,
      issuedAt,
      verificationUrl,
    });

    const assetId = uuidv4();
    const objectKey = `documents/certificates/${program.id}/${assetId}.pdf`;
    const stored = await this.storageService.putObject(objectKey, pdfBuffer, 'application/pdf');

    const mediaAsset = MediaAsset.create({
      id: assetId,
      tenantId: program.tenantId,
      uploadedById: user.id,
      purpose: 'certificate_pdf',
      driver: this.storageService.driver,
      objectKey,
      publicUrl: stored.publicUrl,
      mimeType: 'application/pdf',
      sizeBytes: pdfBuffer.length,
      status: 'confirmed',
    });
    await this.mediaRepository.create(mediaAsset);

    const certificate = Certificate.create({
      id: uuidv4(),
      userId: user.id,
      programId: program.id,
      enrollmentId: enrollment.id,
      verificationCode,
      mediaAssetId: mediaAsset.id,
    });
    const created = await this.certificateRepository.create(certificate);

    const signed = await this.mediaDeliveryService.createSignedPlaybackUrl(objectKey, 86400);

    await this.emailService
      .sendCourseCompletionEmail({ to: user.email, name: user.name, programTitle: program.title })
      .catch(() => {});

    await this.emailService
      .sendCertificateEmail({
        to: user.email,
        name: user.name,
        programTitle: program.title,
        verificationCode,
        downloadUrl: signed.url,
      })
      .catch(() => {});

    return created;
  }
}
