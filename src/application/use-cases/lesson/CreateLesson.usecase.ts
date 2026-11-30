import { v4 as uuidv4 } from 'uuid';
import { Lesson } from '@domain/entities/Lesson.entity';
import { IModuleRepository } from '@domain/repositories/IModuleRepository';
import { ILessonRepository } from '@domain/repositories/ILessonRepository';
import { IMediaAssetRepository } from '@domain/repositories/IMediaAssetRepository';
import { ConflictError, NotFoundError, ValidationError } from '@domain/errors/DomainError';
import { CreateLessonDTO } from '@application/dtos/Course.dto';

export class CreateLessonUseCase {
  constructor(
    private readonly moduleRepository: IModuleRepository,
    private readonly lessonRepository: ILessonRepository,
    private readonly mediaRepository: IMediaAssetRepository,
  ) {}

  async execute(input: CreateLessonDTO): Promise<Lesson> {
    const mod = await this.moduleRepository.findById(input.moduleId);
    if (!mod) {
      throw new NotFoundError('Module', input.moduleId);
    }

    const existing = await this.lessonRepository.findByModuleId(input.moduleId);
    if (existing.some((l) => l.slug === input.slug)) {
      throw new ConflictError(`Lesson with slug "${input.slug}" already exists in this module`);
    }

    if (input.videoAssetId) {
      const asset = await this.mediaRepository.findById(input.videoAssetId);
      if (!asset || asset.status !== 'confirmed') {
        throw new ValidationError('Referenced video media asset does not exist or is not confirmed');
      }
    }

    const lesson = Lesson.create({
      id: uuidv4(),
      moduleId: input.moduleId,
      title: input.title,
      slug: input.slug,
      description: input.description,
      contentText: input.contentText,
      videoAssetId: input.videoAssetId,
      durationSeconds: input.durationSeconds,
      sortOrder: input.sortOrder,
      isFreePreview: input.isFreePreview,
      isPublished: input.isPublished,
    });

    return this.lessonRepository.create(lesson);
  }
}
