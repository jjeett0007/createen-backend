import express, { Router } from 'express';
import { localStorageService } from '@container/di-container';
import { HttpStatus } from '@shared/constants/httpStatus';
import { ForbiddenError, ValidationError } from '@domain/errors/DomainError';
import { env } from '@infrastructure/config/env';

const router = Router();

router.put(
  '/upload',
  express.raw({ type: '*/*', limit: `${env.storage.maxUploadSizeMb}mb` }),
  async (req, res, next) => {
    try {
      const key = String(req.query.key ?? '');
      const expires = Number(req.query.expires ?? 0);
      const sig = String(req.query.sig ?? '');

      if (!key || !expires || !sig) {
        throw new ValidationError('Missing signed upload query parameters');
      }
      if (!localStorageService.verifyActionSignature('upload', key, expires, sig)) {
        throw new ForbiddenError('Invalid or expired upload signature');
      }

      const body = Buffer.isBuffer(req.body) ? req.body : Buffer.from([]);
      await localStorageService.putObject(
        key,
        body,
        req.headers['content-type'] ?? 'application/octet-stream',
      );
      res.status(HttpStatus.OK).json({ data: { uploaded: true, key } });
    } catch (err) {
      next(err);
    }
  },
);

router.get('/stream', async (req, res, next) => {
  try {
    const key = String(req.query.key ?? '');
    const expires = Number(req.query.expires ?? 0);
    const sig = String(req.query.sig ?? '');

    if (!key || !expires || !sig) {
      throw new ValidationError('Missing signed stream query parameters');
    }
    if (!localStorageService.verifyActionSignature('stream', key, expires, sig)) {
      throw new ForbiddenError('Invalid or expired media playback signature');
    }

    const buffer = await localStorageService.getObject(key);
    res.status(HttpStatus.OK).send(buffer);
  } catch (err) {
    next(err);
  }
});

export default router;
