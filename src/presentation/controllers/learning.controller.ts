import { Request, Response } from 'express';
import { HttpStatus } from '@shared/constants/httpStatus';
import { UnauthorizedError } from '@domain/errors/DomainError';
import { GetUserDashboardUseCase } from '@application/use-cases/learning/GetUserDashboard.usecase';
import { UpdateLessonProgressUseCase } from '@application/use-cases/learning/UpdateLessonProgress.usecase';
import { GetProgramProgressUseCase } from '@application/use-cases/learning/GetProgramProgress.usecase';

export class LearningController {
  constructor(
    private readonly getDashboardUseCase: GetUserDashboardUseCase,
    private readonly updateLessonProgressUseCase: UpdateLessonProgressUseCase,
    private readonly getProgramProgressUseCase: GetProgramProgressUseCase,
  ) {}

  getDashboard = async (req: Request, res: Response): Promise<void> => {
    if (!req.auth) throw new UnauthorizedError();
    const dashboard = await this.getDashboardUseCase.execute(req.auth.userId);
    res.status(HttpStatus.OK).json({ data: dashboard });
  };

  updateLessonProgress = async (req: Request, res: Response): Promise<void> => {
    if (!req.auth) throw new UnauthorizedError();
    const data = await this.updateLessonProgressUseCase.execute({
      userId: req.auth.userId,
      lessonId: req.params.id,
      watchedSeconds: req.body.watchedSeconds,
      completed: req.body.completed,
    });
    res.status(HttpStatus.OK).json({ data });
  };

  getProgramProgress = async (req: Request, res: Response): Promise<void> => {
    if (!req.auth) throw new UnauthorizedError();
    const data = await this.getProgramProgressUseCase.execute(req.auth.userId, req.params.id);
    res.status(HttpStatus.OK).json({ data });
  };
}
