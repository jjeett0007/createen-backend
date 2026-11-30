import { ContactLead } from '@domain/entities/ContactLead.entity';

export interface IContactLeadRepository {
  create(lead: ContactLead): Promise<ContactLead>;
  findAll(): Promise<ContactLead[]>;
}
