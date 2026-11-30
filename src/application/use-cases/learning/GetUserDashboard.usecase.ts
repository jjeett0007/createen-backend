import { IEnrollmentRepository } from '@domain/repositories/IEnrollmentRepository';
import { IProgramRepository } from '@domain/repositories/IProgramRepository';
import { IModuleRepository } from '@domain/repositories/IModuleRepository';
import { ILessonRepository } from '@domain/repositories/ILessonRepository';
import { ILessonProgressRepository } from '@domain/repositories/ILessonProgressRepository';
import { ICertificateRepository } from '@domain/repositories/ICertificateRepository';

export class GetUserDashboardUseCase {
  constructor(
    private readonly enrollmentRepository: IEnrollmentRepository,
    private readonly programRepository: IProgramRepository,
    private readonly moduleRepository: IModuleRepository,
    private readonly lessonRepository: ILessonRepository,
    private readonly progressRepository: ILessonProgressRepository,
    private readonly certificateRepository: ICertificateRepository,
  ) {}

  async execute(userId: string) {
    const [enrollments, userProgress, certificates] = await Promise.all([
      this.enrollmentRepository.findByUserId(userId),
      this.progressRepository.findByUserId(userId),
      this.certificateRepository.findByUserId(userId),
    ]);

    const progressMap = new Map(userProgress.map((p) => [p.lessonId, p]));
    const activePrograms: Array<Record<string, unknown>> = [];
    const completedPrograms: Array<Record<string, unknown>> = [];

    for (const enrollment of enrollments) {
      if (!enrollment.hasAccess()) continue;
      const program = await this.programRepository.findById(enrollment.programId);
      if (!program) continue;

      const modules = await this.moduleRepository.findByProgramId(program.id);
      const lessons = (await this.lessonRepository.findByModuleIds(modules.map((m) => m.id)))
        .filter((l) => l.isPublished)
        .sort((a, b) => a.sortOrder - b.sortOrder);

      const completedCount = lessons.filter((l) => progressMap.get(l.id)?.isCompleted).length;
      const totalLessons = lessons.length;
      const percentage = totalLessons === 0 ? 0 : Math.round((completedCount / totalLessons) * 100);
      const resumeLesson =
        lessons.find((l) => !progressMap.get(l.id)?.isCompleted) ?? lessons[0] ?? null;

      const summary = {
        enrollmentId: enrollment.id,
        status: enrollment.status,
        enrolledAt: enrollment.enrolledAt,
        completedAt: enrollment.completedAt,
        program: program.toJSON(),
        progress: {
          completedLessons: completedCount,
          totalLessons,
          percentage,
          resumeLessonId: resumeLesson?.id ?? null,
        },
      };

      if (enrollment.status === 'completed') {
        completedPrograms.push(summary);
      } else {
        activePrograms.push(summary);
      }
    }

    return {
      enrolledPrograms: activePrograms,
      completedPrograms,
      certificates: certificates.map((c) => c.toJSON()),
    };
  }
}
