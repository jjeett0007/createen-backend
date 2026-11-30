import { ContactLead } from '@domain/entities/ContactLead.entity';
import { IContactLeadRepository } from '@domain/repositories/IContactLeadRepository';

export class ListContactLeadsUseCase {
  constructor(private readonly contactLeadRepository: IContactLeadRepository) {}

  async execute(): Promise<ContactLead[]> {
    return this.contactLeadRepository.findAll();
  }
}
