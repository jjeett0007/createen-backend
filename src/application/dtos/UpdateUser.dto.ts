import { UserRole } from '@domain/entities/User.entity';

export interface UpdateUserDTO {
  name?: string;
  role?: UserRole;
}
