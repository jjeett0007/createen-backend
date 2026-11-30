import {
  IMediaDeliveryService,
  SignedPlaybackUrl,
} from '@application/interfaces/IMediaDeliveryService';
import { LocalStorageService } from '@infrastructure/storage/LocalStorageService';
import { API_PREFIX } from '@infrastructure/config/constants';

export class LocalMediaService implements IMediaDeliveryService {
  constructor(
    private readonly localStorage: LocalStorageService,
    private readonly publicApiBaseUrl: string,
  ) {}

  async createSignedPlaybackUrl(
    objectKey: string,
    expiresInSeconds = 3600,
  ): Promise<SignedPlaybackUrl> {
    const expiresAtUnix = Math.floor(Date.now() / 1000) + expiresInSeconds;
    const sig = this.localStorage.signAction('stream', objectKey, expiresAtUnix);
    const base = this.publicApiBaseUrl.replace(/\/$/, '');
    const query = new URLSearchParams({
      key: objectKey,
      expires: String(expiresAtUnix),
      sig,
    });

    return {
      url: `${base}${API_PREFIX}/storage/local/stream?${query.toString()}`,
      expiresAt: new Date(expiresAtUnix * 1000),
      driver: 'local',
    };
  }
}
