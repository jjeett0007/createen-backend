import { ILessonRepository } from '@domain/repositories/ILessonRepository';
import { NotFoundError } from '@domain/errors/DomainError';

export class DeleteLessonResourceUseCase {
  constructor(private readonly lessonRepository: ILessonRepository) {}

  async execute(resourceId: string): Promise<void> {
    const existing = await this.lessonRepository.findResourceById(resourceId);
    if (!existing) {
      throw new NotFoundError('LessonResource', resourceId);
    }
    await this.lessonRepository.deleteResource(resourceId);
  }
}
