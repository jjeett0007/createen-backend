import { UserRole } from '@domain/entities/User.entity';

export interface CreateUserDTO {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  tenantId: string;
}
