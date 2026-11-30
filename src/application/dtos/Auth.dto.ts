export interface RegisterDTO {
  name: string;
  email: string;
  password: string;
  tenantId?: string;
}

export interface LoginDTO {
  email: string;
  password: string;
  ipAddress?: string;
}

export interface VerifyEmailDTO {
  token: string;
}

export interface ResendVerificationDTO {
  email: string;
}

export interface RefreshTokenDTO {
  refreshToken: string;
}

export interface LogoutDTO {
  userId: string;
  sessionId: string;
  refreshToken?: string;
}

export interface ForgotPasswordDTO {
  email: string;
}

export interface ResetPasswordDTO {
  token: string;
  newPassword: string;
}
