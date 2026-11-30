import { ILessonRepository } from '@domain/repositories/ILessonRepository';
import { NotFoundError } from '@domain/errors/DomainError';

export class DeleteLessonUseCase {
  constructor(private readonly lessonRepository: ILessonRepository) {}

  async execute(id: string): Promise<void> {
    const lesson = await this.lessonRepository.findById(id);
    if (!lesson) {
      throw new NotFoundError('Lesson', id);
    }
    await this.lessonRepository.delete(id);
  }
}
