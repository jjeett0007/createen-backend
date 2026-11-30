import dotenv from 'dotenv';

dotenv.config();

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function optional(name: string, fallback = ''): string {
  return process.env[name] ?? fallback;
}

function asNumber(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;
  const parsed = Number(raw);
  if (Number.isNaN(parsed)) {
    throw new Error(`Environment variable ${name} must be a valid number`);
  }
  return parsed;
}

function asBoolean(name: string, fallback: boolean): boolean {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;
  return raw.toLowerCase() === 'true';
}

function asList(name: string, fallback: string[]): string[] {
  const raw = process.env[name];
  if (!raw) return fallback;
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export type DbDriver = 'memory' | 'postgres';
export type CacheDriver = 'memory' | 'redis';
export type StorageDriver = 'local' | 's3' | 'cloudinary';
export type EmailDriver = 'noop' | 'smtp' | 'ses';

export const env = {
  nodeEnv: required('NODE_ENV', 'development'),
  port: asNumber('PORT', 4000),
  appUrl: required('APP_URL', 'http://localhost:3000'),
  isProduction: (process.env.NODE_ENV ?? 'development') === 'production',

  dbDriver: required('DB_DRIVER', 'memory') as DbDriver,
  databaseUrl: optional('DATABASE_URL', ''),

  cacheDriver: required('CACHE_DRIVER', 'memory') as CacheDriver,
  redisUrl: optional('REDIS_URL', 'redis://localhost:6379'),

  corsOrigin: required('CORS_ORIGIN', '*'),

  jwtSecret: required('JWT_SECRET', 'dev-secret-change-me'),
  jwtRefreshSecret: required('JWT_REFRESH_SECRET', 'dev-refresh-secret-change-me'),
  jwtAccessExpiresIn: required('JWT_ACCESS_EXPIRES_IN', '15m'),
  jwtRefreshExpiresIn: required('JWT_REFRESH_EXPIRES_IN', '7d'),
  maxConcurrentSessions: asNumber('MAX_CONCURRENT_SESSIONS', 2),

  storage: {
    driver: required('STORAGE_DRIVER', 'local') as StorageDriver,
    rootFolder: required('STORAGE_ROOT_FOLDER', 'createen'),
    maxUploadSizeMb: asNumber('MAX_UPLOAD_SIZE_MB', 100),
    maxUploadSizeBytes: asNumber('MAX_UPLOAD_SIZE_MB', 100) * 1024 * 1024,
    localDir: required('LOCAL_STORAGE_DIR', 'uploads'),
    aws: {
      region: required('AWS_REGION', 'eu-west-1'),
      accessKeyId: optional('AWS_ACCESS_KEY_ID'),
      secretAccessKey: optional('AWS_SECRET_ACCESS_KEY'),
      s3Bucket: optional('AWS_S3_BUCKET'),
      folder: required('AWS_S3_FOLDER', required('STORAGE_ROOT_FOLDER', 'createen')),
      cloudFrontDomain: optional('CLOUDFRONT_DOMAIN'),
      cloudFrontKeyPairId: optional('CLOUDFRONT_KEY_PAIR_ID'),
      cloudFrontPrivateKey: optional('CLOUDFRONT_PRIVATE_KEY'),
    },
    cloudinary: {
      cloudName: optional('CLOUDINARY_CLOUD_NAME'),
      apiKey: optional('CLOUDINARY_API_KEY'),
      apiSecret: optional('CLOUDINARY_API_SECRET'),
      folder: required('CLOUDINARY_FOLDER', required('STORAGE_ROOT_FOLDER', 'createen')),
    },
  },

  email: {
    driver: required('EMAIL_DRIVER', 'noop') as EmailDriver,
    smtp: {
      host: optional('SMTP_HOST'),
      port: asNumber('SMTP_PORT', 587),
      secure: asBoolean('SMTP_SECURE', false),
      username: optional('SMTP_USERNAME'),
      password: optional('SMTP_PASSWORD'),
    },
    defaultFromName: required('EMAIL_DEFAULT_FROM_NAME', 'Createen'),
    defaultFromAddress: required('EMAIL_DEFAULT_FROM_ADDRESS', 'no-reply@createen.local'),
    enableWorker: asBoolean('ENABLE_EMAIL_WORKER', false),
    workerPollMs: asNumber('EMAIL_WORKER_POLL_MS', 5000),
    workerBatchSize: asNumber('EMAIL_WORKER_BATCH_SIZE', 10),
    maxAttempts: asNumber('EMAIL_MAX_ATTEMPTS', 5),
  },

  stripe: {
    secretKey: optional('STRIPE_SECRET_KEY'),
    publishableKey: optional('STRIPE_PUBLISHABLE_KEY'),
    webhookSecret: optional('STRIPE_WEBHOOK_SECRET'),
    defaultCurrency: required('DEFAULT_CURRENCY', 'USD').toUpperCase(),
    supportedCurrencies: asList('SUPPORTED_CURRENCIES', ['USD', 'NGN']).map((c) => c.toUpperCase()),
  },

  monitoring: {
    sentryDsn: optional('SENTRY_DSN'),
  },
};
