/**
 * Domain Entity — pure business object.
 * No framework, ORM, or HTTP concerns allowed in this layer.
 */
export type UserRole = 'admin' | 'member' | 'viewer';

export interface UserProps {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  tenantId: string;
  emailVerifiedAt?: Date | null;
  isActive?: boolean;
  lastLoginAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export class User {
  private constructor(private props: UserProps) {}

  static create(
    props: Omit<UserProps, 'createdAt' | 'updatedAt'> & {
      emailVerifiedAt?: Date | null;
      isActive?: boolean;
      lastLoginAt?: Date | null;
    },
  ): User {
    const now = new Date();
    return new User({
      ...props,
      emailVerifiedAt: props.emailVerifiedAt ?? null,
      isActive: props.isActive ?? true,
      lastLoginAt: props.lastLoginAt ?? null,
      createdAt: now,
      updatedAt: now,
    });
  }

  static fromPersistence(props: UserProps): User {
    return new User({
      ...props,
      emailVerifiedAt: props.emailVerifiedAt ?? null,
      isActive: props.isActive ?? true,
      lastLoginAt: props.lastLoginAt ?? null,
    });
  }

  get id(): string {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }

  get email(): string {
    return this.props.email;
  }

  get passwordHash(): string {
    return this.props.passwordHash;
  }

  get role(): UserRole {
    return this.props.role;
  }

  get tenantId(): string {
    return this.props.tenantId;
  }

  get emailVerifiedAt(): Date | null {
    return this.props.emailVerifiedAt ?? null;
  }

  get isActive(): boolean {
    return this.props.isActive ?? true;
  }

  get lastLoginAt(): Date | null {
    return this.props.lastLoginAt ?? null;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  rename(name: string): void {
    this.props.name = name;
    this.props.updatedAt = new Date();
  }

  changeRole(role: UserRole): void {
    this.props.role = role;
    this.props.updatedAt = new Date();
  }

  verifyEmail(at: Date = new Date()): void {
    this.props.emailVerifiedAt = at;
    this.props.updatedAt = new Date();
  }

  changePasswordHash(passwordHash: string): void {
    this.props.passwordHash = passwordHash;
    this.props.updatedAt = new Date();
  }

  recordLogin(at: Date = new Date()): void {
    this.props.lastLoginAt = at;
    this.props.updatedAt = new Date();
  }

  setActive(active: boolean): void {
    this.props.isActive = active;
    this.props.updatedAt = new Date();
  }

  /** Serialize for transport, never exposes passwordHash. */
  toJSON() {
    return {
      id: this.props.id,
      name: this.props.name,
      email: this.props.email,
      role: this.props.role,
      tenantId: this.props.tenantId,
      emailVerifiedAt: this.emailVerifiedAt,
      isActive: this.isActive,
      lastLoginAt: this.lastLoginAt,
      createdAt: this.props.createdAt,
      updatedAt: this.props.updatedAt,
    };
  }
}
