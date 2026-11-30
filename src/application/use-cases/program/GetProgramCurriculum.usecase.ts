import { IProgramRepository } from '@domain/repositories/IProgramRepository';
import { IModuleRepository } from '@domain/repositories/IModuleRepository';
import { ILessonRepository } from '@domain/repositories/ILessonRepository';
import { IEnrollmentRepository } from '@domain/repositories/IEnrollmentRepository';
import { NotFoundError } from '@domain/errors/DomainError';
import { loadProgramCurriculum } from '@application/use-cases/program/CurriculumBuilder';

export class GetProgramCurriculumUseCase {
  constructor(
    private readonly programRepository: IProgramRepository,
    private readonly moduleRepository: IModuleRepository,
    private readonly lessonRepository: ILessonRepository,
    private readonly enrollmentRepository: IEnrollmentRepository,
  ) {}

  async execute(input: { programId: string; userId?: string; includeUnpublished: boolean }) {
    const program = await this.programRepository.findById(input.programId);
    if (!program || (!input.includeUnpublished && !program.isPublished)) {
      throw new NotFoundError('Program', input.programId);
    }

    const sections = await loadProgramCurriculum(
      program.id,
      this.moduleRepository,
      this.lessonRepository,
      !input.includeUnpublished,
    );

    let isEnrolled = false;
    if (input.userId) {
      const enrollment = await this.enrollmentRepository.findByUserAndProgram(
        input.userId,
        program.id,
      );
      isEnrolled = Boolean(enrollment?.hasAccess());
    }

    return {
      program: program.toJSON(),
      isEnrolled,
      modules: sections.map((s) => ({
        ...s.module.toJSON(),
        lessons: s.lessons.map((l) => l.toJSON()),
      })),
    };
  }
}
