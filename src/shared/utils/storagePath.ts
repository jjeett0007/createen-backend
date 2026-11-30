export type MediaFolderCategory = 'image' | 'audio' | 'video' | 'documents';

/**
 * Maps any MIME type into one of the four standardized storage subfolders:
 * `image`, `audio`, `video`, or `documents`.
 */
export function resolveMediaCategory(mimeType: string): MediaFolderCategory {
  const normalized = mimeType.trim().toLowerCase();
  if (normalized.startsWith('image/')) return 'image';
  if (normalized.startsWith('audio/')) return 'audio';
  if (normalized.startsWith('video/')) return 'video';
  return 'documents';
}

export function joinStoragePath(...segments: string[]): string {
  return segments
    .map((s) => s.replace(/^\/+|\/+$/g, ''))
    .filter(Boolean)
    .join('/')
    .replace(/\/+/g, '/');
}

export function ensureRootPrefix(rootFolder: string, objectKey: string): string {
  const cleanRoot = rootFolder.replace(/^\/+|\/+$/g, '');
  const cleanKey = objectKey.replace(/^\/+/, '');
  if (!cleanRoot) return cleanKey;
  if (cleanKey === cleanRoot || cleanKey.startsWith(`${cleanRoot}/`)) {
    return cleanKey;
  }
  return `${cleanRoot}/${cleanKey}`;
}
