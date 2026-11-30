import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import { env } from '@infrastructure/config/env';
import { API_PREFIX } from '@infrastructure/config/constants';
import routes from '@presentation/routes';
import { notFoundMiddleware } from '@presentation/middlewares/notFound.middleware';
import { errorMiddleware } from '@presentation/middlewares/error.middleware';

function resolveCorsOrigin(raw: string): string | string[] {
  if (raw === '*') return '*';
  const origins = raw
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  return origins.length === 1 ? origins[0] : origins;
}

export function createApp(): Application {
  const app = express();

  // Trust proxy headers when behind a load balancer (rate-limit, real IP, HTTPS)
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(
    cors({
      origin: resolveCorsOrigin(env.corsOrigin),
      credentials: env.corsOrigin !== '*',
    }),
  );

  // Gzip compression for JSON & text responses (T-072 performance)
  app.use(
    compression({
      // Skip compression for small payloads < 1 KB
      threshold: 1024,
      // Skip compression for streaming endpoints (e.g. local storage stream)
      filter: (req, res) => {
        if (req.headers['x-no-compression']) return false;
        return compression.filter(req, res);
      },
    }),
  );

  app.use(
    express.json({
      limit: `${env.storage.maxUploadSizeMb}mb`,
      verify: (req, _res, buf) => {
        (req as express.Request).rawBody = buf;
      },
    }),
  );
  app.use(express.urlencoded({ extended: true, limit: `${env.storage.maxUploadSizeMb}mb` }));
  app.use(morgan(env.isProduction ? 'combined' : 'dev'));

  app.use(API_PREFIX, routes);

  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  return app;
}
