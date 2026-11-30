import { Request, Response } from 'express';
import { HttpStatus } from '@shared/constants/httpStatus';
import { UnauthorizedError } from '@domain/errors/DomainError';
import { MediaStatus } from '@domain/entities/MediaAsset.entity';
import { RequestUploadSignatureUseCase } from '@application/use-cases/media/RequestUploadSignature.usecase';
import { ConfirmUploadUseCase } from '@application/use-cases/media/ConfirmUpload.usecase';
import { ListMediaAssetsUseCase } from '@application/use-cases/media/ListMediaAssets.usecase';
import { DeleteMediaAssetUseCase } from '@application/use-cases/media/DeleteMediaAsset.usecase';
import { CleanupOrphanMediaUseCase } from '@application/use-cases/media/CleanupOrphanMedia.usecase';

export class MediaController {
  constructor(
    private readonly requestSignature: RequestUploadSignatureUseCase,
    private readonly confirmUploadUseCase: ConfirmUploadUseCase,
    private readonly listMediaAssets: ListMediaAssetsUseCase,
    private readonly deleteMediaAsset: DeleteMediaAssetUseCase,
    private readonly cleanupOrphans: CleanupOrphanMediaUseCase,
  ) {}

  createUploadSignature = async (req: Request, res: Response): Promise<void> => {
    if (!req.auth) throw new UnauthorizedError();
    const result = await this.requestSignature.execute({
      ...req.body,
      tenantId: req.auth.tenantId,
      uploadedById: req.auth.userId,
    });
    res.status(HttpStatus.CREATED).json({
      data: {
        asset: result.asset.toJSON(),
        upload: result.upload,
      },
    });
  };

  confirmUpload = async (req: Request, res: Response): Promise<void> => {
    const asset = await this.confirmUploadUseCase.execute({ assetId: req.params.id });
    res.status(HttpStatus.OK).json({ data: asset.toJSON() });
  };

  list = async (req: Request, res: Response): Promise<void> => {
    const status = req.query.status as MediaStatus | undefined;
    const assets = await this.listMediaAssets.execute({
      tenantId: req.auth?.tenantId,
      status,
    });
    res.status(HttpStatus.OK).json({ data: assets.map((a) => a.toJSON()) });
  };

  remove = async (req: Request, res: Response): Promise<void> => {
    await this.deleteMediaAsset.execute(req.params.id);
    res.status(HttpStatus.NO_CONTENT).send();
  };

  cleanup = async (req: Request, res: Response): Promise<void> => {
    const hours = req.query.olderThanHours ? Number(req.query.olderThanHours) : 24;
    const result = await this.cleanupOrphans.execute(hours);
    res.status(HttpStatus.OK).json({ data: result });
  };
}
