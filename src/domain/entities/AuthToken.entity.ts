export type AuthTokenType = 'email_verification' | 'password_reset' | 'refresh';

export interface AuthTokenProps {
  id: string;
  userId: string;
  type: AuthTokenType;
  tokenHash: string;
  expiresAt: Date;
  usedAt: Date | null;
  revokedAt: Date | null;
  createdAt: Date;
}

export class AuthToken {
  private constructor(private props: AuthTokenProps) {}

  static create(
    props: Omit<AuthTokenProps, 'usedAt' | 'revokedAt' | 'createdAt'>,
  ): AuthToken {
    return new AuthToken({
      ...props,
      usedAt: null,
      revokedAt: null,
      createdAt: new Date(),
    });
  }

  static fromPersistence(props: AuthTokenProps): AuthToken {
    return new AuthToken(props);
  }

  get id(): string {
    return this.props.id;
  }

  get userId(): string {
    return this.props.userId;
  }

  get type(): AuthTokenType {
    return this.props.type;
  }

  get tokenHash(): string {
    return this.props.tokenHash;
  }

  get expiresAt(): Date {
    return this.props.expiresAt;
  }

  get usedAt(): Date | null {
    return this.props.usedAt;
  }

  get revokedAt(): Date | null {
    return this.props.revokedAt;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  isExpired(now: Date = new Date()): boolean {
    return now >= this.props.expiresAt;
  }

  isActive(now: Date = new Date()): boolean {
    return !this.props.usedAt && !this.props.revokedAt && !this.isExpired(now);
  }

  markUsed(at: Date = new Date()): void {
    this.props.usedAt = at;
  }

  revoke(at: Date = new Date()): void {
    this.props.revokedAt = at;
  }
}
