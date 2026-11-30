import { v4 as uuidv4 } from 'uuid';
import { LessonResource } from '@domain/entities/Lesson.entity';
import { ILessonRepository } from '@domain/repositories/ILessonRepository';
import { IMediaAssetRepository } from '@domain/repositories/IMediaAssetRepository';
import { NotFoundError, ValidationError } from '@domain/errors/DomainError';
import { AttachLessonResourceDTO } from '@application/dtos/Course.dto';

export class AttachLessonResourceUseCase {
  constructor(
    private readonly lessonRepository: ILessonRepository,
    private readonly mediaRepository: IMediaAssetRepository,
  ) {}

  async execute(input: AttachLessonResourceDTO): Promise<LessonResource> {
    const lesson = await this.lessonRepository.findById(input.lessonId);
    if (!lesson) {
      throw new NotFoundError('Lesson', input.lessonId);
    }

    const asset = await this.mediaRepository.findById(input.mediaAssetId);
    if (!asset || asset.status !== 'confirmed') {
      throw new ValidationError('Media asset does not exist or is not confirmed');
    }

    const resource = LessonResource.create({
      id: uuidv4(),
      lessonId: input.lessonId,
      mediaAssetId: input.mediaAssetId,
      title: input.title,
      sortOrder: input.sortOrder ?? 0,
    });

    return this.lessonRepository.addResource(resource);
  }
}
