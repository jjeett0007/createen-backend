import { Lesson } from '@domain/entities/Lesson.entity';
import { ILessonRepository } from '@domain/repositories/ILessonRepository';
import { IMediaAssetRepository } from '@domain/repositories/IMediaAssetRepository';
import { ConflictError, NotFoundError, ValidationError } from '@domain/errors/DomainError';
import { UpdateLessonDTO } from '@application/dtos/Course.dto';

export class UpdateLessonUseCase {
  constructor(
    private readonly lessonRepository: ILessonRepository,
    private readonly mediaRepository: IMediaAssetRepository,
  ) {}

  async execute(id: string, input: UpdateLessonDTO): Promise<Lesson> {
    const lesson = await this.lessonRepository.findById(id);
    if (!lesson) {
      throw new NotFoundError('Lesson', id);
    }

    if (input.slug && input.slug !== lesson.slug) {
      const siblings = await this.lessonRepository.findByModuleId(lesson.moduleId);
      if (siblings.some((l) => l.slug === input.slug && l.id !== id)) {
        throw new ConflictError(`Lesson with slug "${input.slug}" already exists in this module`);
      }
    }

    if (input.videoAssetId) {
      const asset = await this.mediaRepository.findById(input.videoAssetId);
      if (!asset || asset.status !== 'confirmed') {
        throw new ValidationError('Referenced video media asset does not exist or is not confirmed');
      }
    }

    lesson.updateDetails(input);
    return this.lessonRepository.update(lesson);
  }
}
