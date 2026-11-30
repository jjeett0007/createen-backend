import { CreateUserUseCase } from '@application/use-cases/user/CreateUser.usecase';
import { InMemoryUserRepository } from '@infrastructure/database/in-memory/InMemoryUserRepository';
import { HashService } from '@infrastructure/services/HashService';
import { ConflictError } from '@domain/errors/DomainError';
import { IEmailService } from '@application/interfaces/IEmailService';

class FakeEmailService implements IEmailService {
  public sent: Array<{ to: string; name: string }> = [];

  async sendRaw(): Promise<void> {}
  async sendWelcomeEmail(to: string, name: string): Promise<void> {
    this.sent.push({ to, name });
  }
  async sendVerificationEmail(): Promise<void> {}
  async sendLoginNotification(): Promise<void> {}
  async sendPasswordResetEmail(): Promise<void> {}
  async sendPurchaseReceiptEmail(): Promise<void> {}
  async sendCourseCompletionEmail(): Promise<void> {}
  async sendCertificateEmail(): Promise<void> {}
  async sendCourseUpdateNotification(): Promise<void> {}
  async sendNewCourseAlert(): Promise<void> {}
}

describe('CreateUserUseCase', () => {
  it('creates a user and hashes the password', async () => {
    const repo = new InMemoryUserRepository();
    const hash = new HashService();
    const email = new FakeEmailService();
    const useCase = new CreateUserUseCase(repo, hash, email);

    const user = await useCase.execute({
      name: 'Jet Dosumu',
      email: 'jet@example.com',
      password: 'super-secret-password',
      role: 'admin',
      tenantId: 'tenant-1',
    });

    expect(user.email).toBe('jet@example.com');
    expect(user.passwordHash).not.toBe('super-secret-password');

    const stored = await repo.findByEmail('jet@example.com');
    expect(stored).not.toBeNull();
  });

  it('throws ConflictError when the email is already taken', async () => {
    const repo = new InMemoryUserRepository();
    const hash = new HashService();
    const email = new FakeEmailService();
    const useCase = new CreateUserUseCase(repo, hash, email);

    const input = {
      name: 'Jet',
      email: 'dupe@example.com',
      password: 'password123',
      role: 'member' as const,
      tenantId: 'tenant-1',
    };

    await useCase.execute(input);
    await expect(useCase.execute(input)).rejects.toBeInstanceOf(ConflictError);
  });
});
