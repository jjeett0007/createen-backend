import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import {
  CreateSignedUploadInput,
  IStorageService,
  SignedUploadResponse,
  VerifiedStorageObject,
} from '@application/interfaces/IStorageService';
import { API_PREFIX } from '@infrastructure/config/constants';

import { ensureRootPrefix } from '@shared/utils/storagePath';

/**
 * Local disk storage adapter for zero-setup development & tests.
 * Uses HMAC-signed URLs matching the direct-upload / signed-playback contract.
 */
export class LocalStorageService implements IStorageService {
  readonly driver = 'local' as const;
  private readonly rootDir: string;
  private readonly baseFolder: string;

  constructor(
    baseDir: string,
    private readonly signingSecret: string,
    private readonly publicApiBaseUrl: string,
    baseFolder = '',
  ) {
    this.rootDir = path.resolve(baseDir);
    this.baseFolder = baseFolder.replace(/^\/+|\/+$/g, '');
  }

  resolveSafePath(objectKey: string): string {
    const normalized = ensureRootPrefix(this.baseFolder, objectKey.replace(/^\/+/, ''));
    const fullPath = path.resolve(this.rootDir, normalized);
    if (!fullPath.startsWith(this.rootDir + path.sep) && fullPath !== this.rootDir) {
      throw new Error('Invalid object key path');
    }
    return fullPath;
  }

  signAction(action: 'upload' | 'stream', objectKey: string, expiresAtUnix: number): string {
    return crypto
      .createHmac('sha256', this.signingSecret)
      .update(`${action}:${objectKey}:${expiresAtUnix}`)
      .digest('hex');
  }

  verifyActionSignature(
    action: 'upload' | 'stream',
    objectKey: string,
    expiresAtUnix: number,
    signature: string,
  ): boolean {
    if (Date.now() / 1000 > expiresAtUnix) return false;
    const expected = this.signAction(action, objectKey, expiresAtUnix);
    const a = Buffer.from(expected);
    const b = Buffer.from(signature);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }

  async createSignedUpload(input: CreateSignedUploadInput): Promise<SignedUploadResponse> {
    const expiresIn = input.expiresInSeconds ?? 600;
    const expiresAtUnix = Math.floor(Date.now() / 1000) + expiresIn;
    const fullKey = ensureRootPrefix(this.baseFolder, input.objectKey);
    const sig = this.signAction('upload', fullKey, expiresAtUnix);
    const base = this.publicApiBaseUrl.replace(/\/$/, '');
    const query = new URLSearchParams({
      key: fullKey,
      expires: String(expiresAtUnix),
      sig,
    });

    return {
      driver: this.driver,
      uploadUrl: `${base}${API_PREFIX}/storage/local/upload?${query.toString()}`,
      method: 'PUT',
      headers: { 'Content-Type': input.mimeType },
      fields: {},
      objectKey: fullKey,
      expiresAt: new Date(expiresAtUnix * 1000),
    };
  }

  async verifyObjectExists(objectKey: string): Promise<VerifiedStorageObject> {
    try {
      const fullPath = this.resolveSafePath(objectKey);
      const stat = await fs.promises.stat(fullPath);
      if (!stat.isFile()) return { exists: false };
      return {
        exists: true,
        sizeBytes: stat.size,
        publicUrl: null,
      };
    } catch {
      return { exists: false };
    }
  }

  async putObject(
    objectKey: string,
    content: Buffer,
    _mimeType: string,
  ): Promise<{ publicUrl: string | null }> {
    const fullPath = this.resolveSafePath(objectKey);
    await fs.promises.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.promises.writeFile(fullPath, content);
    return { publicUrl: null };
  }

  async getObject(objectKey: string): Promise<Buffer> {
    const fullPath = this.resolveSafePath(objectKey);
    return fs.promises.readFile(fullPath);
  }

  async deleteObject(objectKey: string): Promise<void> {
    const fullPath = this.resolveSafePath(objectKey);
    try {
      await fs.promises.unlink(fullPath);
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== 'ENOENT') {
        throw err;
      }
    }
  }
}
