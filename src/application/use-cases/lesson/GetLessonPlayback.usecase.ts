import { UserRole } from '@domain/entities/User.entity';
import { ILessonRepository } from '@domain/repositories/ILessonRepository';
import { IModuleRepository } from '@domain/repositories/IModuleRepository';
import { IProgramRepository } from '@domain/repositories/IProgramRepository';
import { IEnrollmentRepository } from '@domain/repositories/IEnrollmentRepository';
import { IMediaAssetRepository } from '@domain/repositories/IMediaAssetRepository';
import { IMediaDeliveryService, SignedPlaybackUrl } from '@application/interfaces/IMediaDeliveryService';
import { ForbiddenError, NotFoundError } from '@domain/errors/DomainError';

export class GetLessonPlaybackUseCase {
  constructor(
    private readonly lessonRepository: ILessonRepository,
    private readonly moduleRepository: IModuleRepository,
    private readonly programRepository: IProgramRepository,
    private readonly enrollmentRepository: IEnrollmentRepository,
    private readonly mediaRepository: IMediaAssetRepository,
    private readonly mediaDeliveryService: IMediaDeliveryService,
  ) {}

  async execute(input: {
    lessonId: string;
    userId: string;
    userRole: UserRole;
  }): Promise<{
    lesson: ReturnType<import('@domain/entities/Lesson.entity').Lesson['toJSON']>;
    playback: SignedPlaybackUrl | null;
    resources: Array<{ id: string; title: string; download: SignedPlaybackUrl }>;
  }> {
    const lesson = await this.lessonRepository.findById(input.lessonId);
    if (!lesson || (!lesson.isPublished && input.userRole !== 'admin')) {
      throw new NotFoundError('Lesson', input.lessonId);
    }

    const mod = await this.moduleRepository.findById(lesson.moduleId);
    if (!mod) {
      throw new NotFoundError('Module', lesson.moduleId);
    }

    const program = await this.programRepository.findById(mod.programId);
    if (!program) {
      throw new NotFoundError('Program', mod.programId);
    }

    if (input.userRole !== 'admin' && !lesson.isFreePreview) {
      const enrollment = await this.enrollmentRepository.findByUserAndProgram(
        input.userId,
        program.id,
      );
      if (!enrollment || !enrollment.hasAccess()) {
        throw new ForbiddenError('Enrollment required to access this lesson');
      }
    }

    let playback: SignedPlaybackUrl | null = null;
    if (lesson.videoAssetId) {
      const videoAsset = await this.mediaRepository.findById(lesson.videoAssetId);
      if (videoAsset && videoAsset.status === 'confirmed') {
        playback = await this.mediaDeliveryService.createSignedPlaybackUrl(
          videoAsset.objectKey,
          3600,
        );
      }
    }

    const lessonResources = await this.lessonRepository.findResourcesByLessonId(lesson.id);
    const resources: Array<{ id: string; title: string; download: SignedPlaybackUrl }> = [];
    for (const res of lessonResources) {
      const asset = await this.mediaRepository.findById(res.mediaAssetId);
      if (asset && asset.status === 'confirmed') {
        const download = await this.mediaDeliveryService.createSignedPlaybackUrl(
          asset.objectKey,
          3600,
        );
        resources.push({ id: res.id, title: res.title, download });
      }
    }

    return {
      lesson: lesson.toJSON(),
      playback,
      resources,
    };
  }
}
