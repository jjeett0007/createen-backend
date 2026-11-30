/**
 * Port for password hashing so use-cases never touch bcrypt/argon2
 * directly. Keeps the application layer testable without crypto deps.
 */
export interface IHashService {
  hash(plainText: string): Promise<string>;
  compare(plainText: string, hash: string): Promise<boolean>;
}
