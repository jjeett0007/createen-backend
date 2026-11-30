import { Program } from '@domain/entities/Program.entity';
import { IProgramRepository } from '@domain/repositories/IProgramRepository';
import { ConflictError, NotFoundError, ValidationError } from '@domain/errors/DomainError';
import { UpdateProgramDTO } from '@application/dtos/Course.dto';

export class UpdateProgramUseCase {
  constructor(
    private readonly programRepository: IProgramRepository,
    private readonly supportedCurrencies: string[],
  ) {}

  async execute(id: string, input: UpdateProgramDTO): Promise<Program> {
    const program = await this.programRepository.findById(id);
    if (!program) {
      throw new NotFoundError('Program', id);
    }

    if (input.currency !== undefined) {
      const currency = input.currency.toUpperCase();
      if (this.supportedCurrencies.length > 0 && !this.supportedCurrencies.includes(currency)) {
        throw new ValidationError(`Unsupported currency "${currency}"`);
      }
    }

    if (input.slug && input.slug !== program.slug) {
      const conflict = await this.programRepository.findBySlug(input.slug);
      if (conflict) {
        throw new ConflictError(`A program with slug "${input.slug}" already exists`);
      }
    }

    program.updateDetails(input);
    return this.programRepository.update(program);
  }
}
