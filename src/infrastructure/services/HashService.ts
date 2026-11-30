import crypto from 'crypto';
import { IHashService } from '@application/interfaces/IHashService';

/**
 * Minimal dependency-free hashing so this project runs with zero
 * native build steps. Swap for bcrypt/argon2 in production:
 *   npm i bcrypt && replace the two methods below.
 */
export class HashService implements IHashService {
  private readonly iterations = 100_000;
  private readonly keylen = 64;
  private readonly digest = 'sha512';

  async hash(plainText: string): Promise<string> {
    const salt = crypto.randomBytes(16).toString('hex');
    const derived = crypto
      .pbkdf2Sync(plainText, salt, this.iterations, this.keylen, this.digest)
      .toString('hex');
    return `${salt}:${derived}`;
  }

  async compare(plainText: string, hash: string): Promise<boolean> {
    const [salt, storedHash] = hash.split(':');
    const derived = crypto
      .pbkdf2Sync(plainText, salt, this.iterations, this.keylen, this.digest)
      .toString('hex');
    return crypto.timingSafeEqual(Buffer.from(derived), Buffer.from(storedHash));
  }
}
