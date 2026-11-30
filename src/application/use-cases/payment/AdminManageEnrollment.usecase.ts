import { v4 as uuidv4 } from 'uuid';
import { Enrollment } from '@domain/entities/Enrollment.entity';
import { IUserRepository } from '@domain/repositories/IUserRepository';
import { IProgramRepository } from '@domain/repositories/IProgramRepository';
import { IEnrollmentRepository } from '@domain/repositories/IEnrollmentRepository';
import { NotFoundError } from '@domain/errors/DomainError';
import { AdminManageEnrollmentDTO } from '@application/dtos/Payment.dto';

export class AdminManageEnrollmentUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly programRepository: IProgramRepository,
    private readonly enrollmentRepository: IEnrollmentRepository,
  ) {}

  async execute(input: AdminManageEnrollmentDTO): Promise<Enrollment> {
    const user = await this.userRepository.findById(input.userId);
    if (!user) throw new NotFoundError('User', input.userId);

    const program = await this.programRepository.findById(input.programId);
    if (!program) throw new NotFoundError('Program', input.programId);

    const existing = await this.enrollmentRepository.findByUserAndProgram(
      input.userId,
      input.programId,
    );

    if (!existing) {
      const enrollment = Enrollment.create({
        id: uuidv4(),
        userId: input.userId,
        programId: input.programId,
        status: input.status,
      });
      return this.enrollmentRepository.create(enrollment);
    }

    if (input.status === 'active') existing.activate();
    else if (input.status === 'completed') existing.markCompleted();
    else existing.revoke();

    return this.enrollmentRepository.update(existing);
  }
}
