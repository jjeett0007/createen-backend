import { InMemoryMediaAssetRepository } from '@infrastructure/database/in-memory/InMemoryMediaAssetRepository';
import { RequestUploadSignatureUseCase } from '@application/use-cases/media/RequestUploadSignature.usecase';
import { S3StorageService } from '@infrastructure/storage/S3StorageService';
import { CloudinaryStorageService } from '@infrastructure/storage/CloudinaryStorageService';

describe('Storage folder hierarchy (<rootFolder>/{image,audio,video,documents})', () => {
  const maxBytes = 100 * 1024 * 1024;

  it('organizes S3 signed uploads under <AWS_S3_FOLDER>/{image,audio,video,documents}', async () => {
    const repo = new InMemoryMediaAssetRepository();
    const s3 = new S3StorageService({
      region: 'eu-west-1',
      bucket: 'createen-test-bucket',
      accessKeyId: 'test-key',
      secretAccessKey: 'test-secret',
      folder: 'createen-prod',
    });
    const useCase = new RequestUploadSignatureUseCase(repo, s3, maxBytes);

    const img = await useCase.execute({
      tenantId: 'createen',
      uploadedById: 'admin-1',
      purpose: 'program_thumbnail',
      fileName: 'cover.png',
      mimeType: 'image/png',
      sizeBytes: 1024,
    });
    expect(img.upload.objectKey).toMatch(/^createen-prod\/image\/.+\.png$/);

    const aud = await useCase.execute({
      tenantId: 'createen',
      uploadedById: 'admin-1',
      purpose: 'lesson_resource',
      fileName: 'podcast.mp3',
      mimeType: 'audio/mpeg',
      sizeBytes: 2048,
    });
    expect(aud.upload.objectKey).toMatch(/^createen-prod\/audio\/.+\.mp3$/);

    const vid = await useCase.execute({
      tenantId: 'createen',
      uploadedById: 'admin-1',
      purpose: 'lesson_video',
      fileName: 'lesson1.mp4',
      mimeType: 'video/mp4',
      sizeBytes: 4096,
    });
    expect(vid.upload.objectKey).toMatch(/^createen-prod\/video\/.+\.mp4$/);

    const doc = await useCase.execute({
      tenantId: 'createen',
      uploadedById: 'admin-1',
      purpose: 'lesson_resource',
      fileName: 'workbook.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 4096,
    });
    expect(doc.upload.objectKey).toMatch(/^createen-prod\/documents\/.+\.pdf$/);
  });

  it('organizes Cloudinary signed uploads under <CLOUDINARY_FOLDER>/{image,audio,video,documents}', async () => {
    const repo = new InMemoryMediaAssetRepository();
    const cloudinary = new CloudinaryStorageService({
      cloudName: 'demo-cloud',
      apiKey: 'demo-key',
      apiSecret: 'demo-secret',
      baseFolder: 'createen-media',
    });
    const useCase = new RequestUploadSignatureUseCase(repo, cloudinary, maxBytes);

    const img = await useCase.execute({
      tenantId: 'createen',
      uploadedById: 'admin-1',
      purpose: 'program_thumbnail',
      fileName: 'cover.webp',
      mimeType: 'image/webp',
      sizeBytes: 1024,
    });
    expect(img.upload.fields.folder).toBe('createen-media/image');
    expect(img.upload.objectKey).toMatch(/^createen-media\/image\/[^/]+$/);
    expect(img.upload.uploadUrl).toContain('/image/upload');

    const aud = await useCase.execute({
      tenantId: 'createen',
      uploadedById: 'admin-1',
      purpose: 'lesson_resource',
      fileName: 'voice.mp3',
      mimeType: 'audio/mpeg',
      sizeBytes: 2048,
    });
    expect(aud.upload.fields.folder).toBe('createen-media/audio');
    expect(aud.upload.objectKey).toMatch(/^createen-media\/audio\/[^/]+$/);
    expect(aud.upload.uploadUrl).toContain('/video/upload');

    const vid = await useCase.execute({
      tenantId: 'createen',
      uploadedById: 'admin-1',
      purpose: 'lesson_video',
      fileName: 'intro.mp4',
      mimeType: 'video/mp4',
      sizeBytes: 4096,
    });
    expect(vid.upload.fields.folder).toBe('createen-media/video');
    expect(vid.upload.objectKey).toMatch(/^createen-media\/video\/[^/]+$/);
    expect(vid.upload.uploadUrl).toContain('/video/upload');

    const doc = await useCase.execute({
      tenantId: 'createen',
      uploadedById: 'admin-1',
      purpose: 'lesson_resource',
      fileName: 'slides.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 4096,
    });
    expect(doc.upload.fields.folder).toBe('createen-media/documents');
    expect(doc.upload.objectKey).toMatch(/^createen-media\/documents\/.+\.pdf$/);
    expect(doc.upload.uploadUrl).toContain('/raw/upload');
  });
});
