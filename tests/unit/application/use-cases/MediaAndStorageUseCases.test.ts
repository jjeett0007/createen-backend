import crypto from 'crypto';
import os from 'os';
import path from 'path';
import fs from 'fs';
import { InMemoryMediaAssetRepository } from '@infrastructure/database/in-memory/InMemoryMediaAssetRepository';
import { LocalStorageService } from '@infrastructure/storage/LocalStorageService';
import { LocalMediaService } from '@infrastructure/storage/LocalMediaService';
import { CloudFrontMediaService } from '@infrastructure/storage/CloudFrontMediaService';
import { CloudinaryMediaService } from '@infrastructure/storage/CloudinaryMediaService';
import { RequestUploadSignatureUseCase } from '@application/use-cases/media/RequestUploadSignature.usecase';
import { ConfirmUploadUseCase } from '@application/use-cases/media/ConfirmUpload.usecase';
import { ListMediaAssetsUseCase } from '@application/use-cases/media/ListMediaAssets.usecase';
import { DeleteMediaAssetUseCase } from '@application/use-cases/media/DeleteMediaAsset.usecase';
import { CleanupOrphanMediaUseCase } from '@application/use-cases/media/CleanupOrphanMedia.usecase';
import { NotFoundError, ValidationError } from '@domain/errors/DomainError';

describe('Media Use Cases & Storage/Delivery Adapters', () => {
  const tmpDir = path.join(os.tmpdir(), `createen-media-unit-${Date.now()}`);

  afterAll(async () => {
    await fs.promises.rm(tmpDir, { recursive: true, force: true });
  });

  it('validates upload limits/MIMEs, confirms uploads, lists, deletes, and cleans up orphans', async () => {
    const repo = new InMemoryMediaAssetRepository();
    const storage = new LocalStorageService(tmpDir, 'unit-secret', 'http://localhost:4000', 'createen');
    const maxBytes = 100 * 1024 * 1024;

    const reqSig = new RequestUploadSignatureUseCase(repo, storage, maxBytes);
    const confirm = new ConfirmUploadUseCase(repo, storage, maxBytes);
    const list = new ListMediaAssetsUseCase(repo);
    const remove = new DeleteMediaAssetUseCase(repo, storage);
    const cleanup = new CleanupOrphanMediaUseCase(repo, storage);

    await expect(
      reqSig.execute({
        tenantId: 'createen',
        uploadedById: 'admin-1',
        purpose: 'lesson_video',
        fileName: 'big.mp4',
        mimeType: 'video/mp4',
        sizeBytes: maxBytes + 1,
      }),
    ).rejects.toBeInstanceOf(ValidationError);

    await expect(
      reqSig.execute({
        tenantId: 'createen',
        uploadedById: 'admin-1',
        purpose: 'lesson_video',
        fileName: 'bad.exe',
        mimeType: 'application/x-msdownload',
        sizeBytes: 100,
      }),
    ).rejects.toBeInstanceOf(ValidationError);

    const { asset } = await reqSig.execute({
      tenantId: 'createen',
      uploadedById: 'admin-1',
      purpose: 'lesson_video',
      fileName: 'clip.mp4',
      mimeType: 'video/mp4',
      sizeBytes: 11,
    });

    // Cannot confirm before file lands in storage
    await expect(confirm.execute({ assetId: asset.id })).rejects.toBeInstanceOf(ValidationError);

    // Write file, confirm, list, and delete
    await storage.putObject(asset.objectKey, Buffer.from('video-bytes'), 'video/mp4');
    const confirmed = await confirm.execute({ assetId: asset.id });
    expect(confirmed.status).toBe('confirmed');

    expect(await list.execute({ tenantId: 'createen', status: 'confirmed' })).toHaveLength(1);

    await remove.execute(asset.id);
    expect((await storage.verifyObjectExists(asset.objectKey)).exists).toBe(false);
    await expect(remove.execute('missing')).rejects.toBeInstanceOf(NotFoundError);

    // Orphan cleanup
    await reqSig.execute({
      tenantId: 'createen',
      uploadedById: 'admin-1',
      purpose: 'program_thumbnail',
      fileName: 'orphan.png',
      mimeType: 'image/png',
      sizeBytes: 50,
    });
    await new Promise((resolve) => setTimeout(resolve, 10));
    const cleaned = await cleanup.execute(0);
    expect(cleaned.cleanedCount).toBe(1);
  });

  it('LocalStorageService blocks path traversal and verifies HMAC signatures', async () => {
    const storage = new LocalStorageService(tmpDir, 'unit-secret', 'http://localhost:4000', 'createen');
    const media = new LocalMediaService(storage, 'http://localhost:4000');

    expect(() => storage.resolveSafePath('../../etc/passwd')).toThrow('Invalid object key path');

    const signed = await media.createSignedPlaybackUrl('createen/video/a.mp4', 60);
    const url = new URL(signed.url);
    const key = url.searchParams.get('key')!;
    const expires = Number(url.searchParams.get('expires'));
    const sig = url.searchParams.get('sig')!;

    expect(storage.verifyActionSignature('stream', key, expires, sig)).toBe(true);
    expect(storage.verifyActionSignature('stream', key, expires, 'tampered')).toBe(false);
    expect(storage.verifyActionSignature('stream', key, 1000, sig)).toBe(false);
  });

  it('CloudFrontMediaService and CloudinaryMediaService generate signed playback URLs', async () => {
    const { privateKey } = crypto.generateKeyPairSync('rsa', {
      modulusLength: 2048,
      publicKeyEncoding: { type: 'spki', format: 'pem' },
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    });

    const cf = new CloudFrontMediaService({
      domain: 'media.createen.test',
      keyPairId: 'KTEST12345',
      privateKey,
    });
    const cfSigned = await cf.createSignedPlaybackUrl('createen/video/lesson1.mp4', 3600);
    expect(cfSigned.url).toContain('https://media.createen.test/createen/video/lesson1.mp4');
    expect(cfSigned.url).toContain('Key-Pair-Id=KTEST12345');
    expect(cfSigned.driver).toBe('s3');

    const cld = new CloudinaryMediaService('demo-cloud', 'api-key', 'api-secret');
    const vidUrl = await cld.createSignedPlaybackUrl('createen/video/vid1');
    const audUrl = await cld.createSignedPlaybackUrl('createen/audio/aud1');
    const imgUrl = await cld.createSignedPlaybackUrl('createen/image/img1');
    const docUrl = await cld.createSignedPlaybackUrl('createen/documents/doc1.pdf');

    expect(vidUrl.url).toContain('/video/authenticated/');
    expect(audUrl.url).toContain('/video/authenticated/');
    expect(imgUrl.url).toContain('/image/authenticated/');
    expect(docUrl.url).toContain('/raw/authenticated/');
  });
});
