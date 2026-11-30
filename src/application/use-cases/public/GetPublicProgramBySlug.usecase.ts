import { IProgramRepository } from '@domain/repositories/IProgramRepository';
import { IModuleRepository } from '@domain/repositories/IModuleRepository';
import { ILessonRepository } from '@domain/repositories/ILessonRepository';
import { NotFoundError } from '@domain/errors/DomainError';
import { loadProgramCurriculum } from '@application/use-cases/program/CurriculumBuilder';

export class GetPublicProgramBySlugUseCase {
  constructor(
    private readonly programRepository: IProgramRepository,
    private readonly moduleRepository: IModuleRepository,
    private readonly lessonRepository: ILessonRepository,
  ) {}

  async execute(slug: string) {
    const program = await this.programRepository.findBySlug(slug);
    if (!program || !program.isPublished) {
      throw new NotFoundError('Program', slug);
    }

    const sections = await loadProgramCurriculum(
      program.id,
      this.moduleRepository,
      this.lessonRepository,
      true,
    );

    return {
      program: program.toJSON(),
      modules: sections.map((s) => ({
        ...s.module.toJSON(),
        lessons: s.lessons.map((l) => ({
          id: l.id,
          title: l.title,
          slug: l.slug,
          description: l.description,
          durationSeconds: l.durationSeconds,
          sortOrder: l.sortOrder,
          isFreePreview: l.isFreePreview,
        })),
      })),
    };
  }
}
