import { Request, Response } from 'express';
import { HttpStatus } from '@shared/constants/httpStatus';
import { UnauthorizedError } from '@domain/errors/DomainError';
import { RegisterUserUseCase } from '@application/use-cases/auth/RegisterUser.usecase';
import { VerifyEmailUseCase } from '@application/use-cases/auth/VerifyEmail.usecase';
import { ResendVerificationUseCase } from '@application/use-cases/auth/ResendVerification.usecase';
import { LoginUserUseCase } from '@application/use-cases/auth/LoginUser.usecase';
import { RefreshTokenUseCase } from '@application/use-cases/auth/RefreshToken.usecase';
import { LogoutUserUseCase } from '@application/use-cases/auth/LogoutUser.usecase';
import { ForgotPasswordUseCase } from '@application/use-cases/auth/ForgotPassword.usecase';
import { ResetPasswordUseCase } from '@application/use-cases/auth/ResetPassword.usecase';

export class AuthController {
  constructor(
    private readonly registerUser: RegisterUserUseCase,
    private readonly verifyEmailUseCase: VerifyEmailUseCase,
    private readonly resendVerificationUseCase: ResendVerificationUseCase,
    private readonly loginUser: LoginUserUseCase,
    private readonly refreshTokenUseCase: RefreshTokenUseCase,
    private readonly logoutUser: LogoutUserUseCase,
    private readonly forgotPasswordUseCase: ForgotPasswordUseCase,
    private readonly resetPasswordUseCase: ResetPasswordUseCase,
  ) {}

  register = async (req: Request, res: Response): Promise<void> => {
    const result = await this.registerUser.execute(req.body);
    res.status(HttpStatus.CREATED).json({ data: { user: result.user.toJSON() } });
  };

  verifyEmail = async (req: Request, res: Response): Promise<void> => {
    const result = await this.verifyEmailUseCase.execute(req.body);
    res.status(HttpStatus.OK).json({ data: result });
  };

  resendVerification = async (req: Request, res: Response): Promise<void> => {
    const result = await this.resendVerificationUseCase.execute(req.body);
    res.status(HttpStatus.OK).json({ data: result });
  };

  login = async (req: Request, res: Response): Promise<void> => {
    const result = await this.loginUser.execute({
      ...req.body,
      ipAddress: req.ip,
    });
    res.status(HttpStatus.OK).json({
      data: {
        user: result.user.toJSON(),
        accessToken: result.tokens.accessToken,
        refreshToken: result.tokens.refreshToken,
      },
    });
  };

  refresh = async (req: Request, res: Response): Promise<void> => {
    const result = await this.refreshTokenUseCase.execute(req.body);
    res.status(HttpStatus.OK).json({
      data: {
        user: result.user.toJSON(),
        accessToken: result.tokens.accessToken,
        refreshToken: result.tokens.refreshToken,
      },
    });
  };

  logout = async (req: Request, res: Response): Promise<void> => {
    if (!req.auth?.sessionId) {
      throw new UnauthorizedError('Active session required');
    }
    await this.logoutUser.execute({
      userId: req.auth.userId,
      sessionId: req.auth.sessionId,
      refreshToken: req.body?.refreshToken,
    });
    res.status(HttpStatus.NO_CONTENT).send();
  };

  forgotPassword = async (req: Request, res: Response): Promise<void> => {
    const result = await this.forgotPasswordUseCase.execute(req.body);
    res.status(HttpStatus.OK).json({ data: result });
  };

  resetPassword = async (req: Request, res: Response): Promise<void> => {
    const result = await this.resetPasswordUseCase.execute(req.body);
    res.status(HttpStatus.OK).json({ data: result });
  };
}
