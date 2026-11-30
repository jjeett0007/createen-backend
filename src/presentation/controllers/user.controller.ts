import { Request, Response } from 'express';
import { HttpStatus } from '@shared/constants/httpStatus';
import { UnauthorizedError } from '@domain/errors/DomainError';
import { CreateUserUseCase } from '@application/use-cases/user/CreateUser.usecase';
import { GetUserByIdUseCase } from '@application/use-cases/user/GetUserById.usecase';
import { GetAllUsersUseCase } from '@application/use-cases/user/GetAllUsers.usecase';
import { UpdateUserUseCase } from '@application/use-cases/user/UpdateUser.usecase';
import { DeleteUserUseCase } from '@application/use-cases/user/DeleteUser.usecase';
import { GetProfileUseCase } from '@application/use-cases/user/GetProfile.usecase';
import { UpdateProfileUseCase } from '@application/use-cases/user/UpdateProfile.usecase';
import { ChangePasswordUseCase } from '@application/use-cases/user/ChangePassword.usecase';
import { ToggleUserStatusUseCase } from '@application/use-cases/user/ToggleUserStatus.usecase';

/**
 * Thin HTTP controller for both learner self-service profile endpoints
 * and admin user management endpoints.
 */
export class UserController {
  constructor(
    private readonly createUser: CreateUserUseCase,
    private readonly getUserById: GetUserByIdUseCase,
    private readonly getAllUsers: GetAllUsersUseCase,
    private readonly updateUser: UpdateUserUseCase,
    private readonly deleteUser: DeleteUserUseCase,
    private readonly getProfileUseCase: GetProfileUseCase,
    private readonly updateProfileUseCase: UpdateProfileUseCase,
    private readonly changePasswordUseCase: ChangePasswordUseCase,
    private readonly toggleUserStatusUseCase: ToggleUserStatusUseCase,
  ) {}

  // ---- Authenticated User Profile ----

  getMe = async (req: Request, res: Response): Promise<void> => {
    if (!req.auth) throw new UnauthorizedError();
    const user = await this.getProfileUseCase.execute(req.auth.userId);
    res.status(HttpStatus.OK).json({ data: user.toJSON() });
  };

  updateMe = async (req: Request, res: Response): Promise<void> => {
    if (!req.auth) throw new UnauthorizedError();
    const user = await this.updateProfileUseCase.execute(req.auth.userId, req.body);
    res.status(HttpStatus.OK).json({ data: user.toJSON() });
  };

  changeMyPassword = async (req: Request, res: Response): Promise<void> => {
    if (!req.auth) throw new UnauthorizedError();
    await this.changePasswordUseCase.execute(req.auth.userId, req.body);
    res.status(HttpStatus.OK).json({ data: { passwordChanged: true } });
  };

  // ---- Admin User Management ----

  create = async (req: Request, res: Response): Promise<void> => {
    const user = await this.createUser.execute(req.body);
    res.status(HttpStatus.CREATED).json({ data: user.toJSON() });
  };

  getById = async (req: Request, res: Response): Promise<void> => {
    const user = await this.getUserById.execute(req.params.id);
    res.status(HttpStatus.OK).json({ data: user.toJSON() });
  };

  getAll = async (req: Request, res: Response): Promise<void> => {
    const tenantId = (req.query.tenantId as string) ?? req.auth?.tenantId ?? 'createen';
    const users = await this.getAllUsers.execute(tenantId);
    res.status(HttpStatus.OK).json({ data: users.map((u) => u.toJSON()) });
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const user = await this.updateUser.execute(req.params.id, req.body);
    res.status(HttpStatus.OK).json({ data: user.toJSON() });
  };

  toggleStatus = async (req: Request, res: Response): Promise<void> => {
    const user = await this.toggleUserStatusUseCase.execute(req.params.id, req.body.isActive);
    res.status(HttpStatus.OK).json({ data: user.toJSON() });
  };

  remove = async (req: Request, res: Response): Promise<void> => {
    await this.deleteUser.execute(req.params.id);
    res.status(HttpStatus.NO_CONTENT).send();
  };
}
