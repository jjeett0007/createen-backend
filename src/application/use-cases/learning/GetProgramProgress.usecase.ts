import { IProgramRepository } from '@domain/repositories/IProgramRepository';
import { IModuleRepository } from '@domain/repositories/IModuleRepository';
import { ILessonRepository } from '@domain/repositories/ILessonRepository';
import { ILessonProgressRepository } from '@domain/repositories/ILessonProgressRepository';
import { IEnrollmentRepository } from '@domain/repositories/IEnrollmentRepository';
import { ForbiddenError, NotFoundError } from '@domain/errors/DomainError';

export class GetProgramProgressUseCase {
  constructor(
    private readonly programRepository: IProgramRepository,
    private readonly moduleRepository: IModuleRepository,
    private readonly lessonRepository: ILessonRepository,
    private readonly progressRepository: ILessonProgressRepository,
    private readonly enrollmentRepository: IEnrollmentRepository,
  ) {}

  async execute(userId: string, programId: string) {
    const program = await this.programRepository.findById(programId);
    if (!program) throw new NotFoundError('Program', programId);

    const enrollment = await this.enrollmentRepository.findByUserAndProgram(userId, programId);
    if (!enrollment || !enrollment.hasAccess()) {
      throw new ForbiddenError('Enrollment required to view program progress');
    }

    const modules = await this.moduleRepository.findByProgramId(program.id);
    const lessons = (await this.lessonRepository.findByModuleIds(modules.map((m) => m.id)))
      .filter((l) => l.isPublished)
      .sort((a, b) => a.sortOrder - b.sortOrder);

    const progressList = await this.progressRepository.findByUserAndLessonIds(
      userId,
      lessons.map((l) => l.id),
    );
    const progressMap = new Map(progressList.map((p) => [p.lessonId, p]));

    const completedCount = lessons.filter((l) => progressMap.get(l.id)?.isCompleted).length;
    const totalLessons = lessons.length;
    const percentage = totalLessons === 0 ? 0 : Math.round((completedCount / totalLessons) * 100);

    const resumeLesson =
      lessons.find((l) => !progressMap.get(l.id)?.isCompleted) ?? lessons[0] ?? null;

    return {
      programId: program.id,
      enrollmentStatus: enrollment.status,
      completedLessons: completedCount,
      totalLessons,
      percentage,
      resumeLessonId: resumeLesson?.id ?? null,
      lessons: lessons.map((l) => {
        const p = progressMap.get(l.id);
        return {
          lessonId: l.id,
          watchedSeconds: p?.watchedSeconds ?? 0,
          isCompleted: p?.isCompleted ?? false,
          completedAt: p?.completedAt ?? null,
          lastAccessedAt: p?.lastAccessedAt ?? null,
        };
      }),
    };
  }
}
