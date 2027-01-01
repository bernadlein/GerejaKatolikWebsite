/** Stable identifier for an IndexedDB blob; never a public remote URL. */
export const LOCAL_MEDIA_PREFIX = 'local-media://'
export function isLocalMediaReference(value: unknown): value is string {
  return typeof value === 'string' && /^local-media:\/\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
}
export const MAX_MEDIA_BYTES = 10 * 1024 * 1024
export const MEDIA_EXTENSIONS: Readonly<Record<string,string>> = {
  'image/jpeg':'jpg', 'image/png':'png', 'image/webp':'webp', 'application/pdf':'pdf',
}
export function validateMediaFile(file: Blob) {
  if (!MEDIA_EXTENSIONS[file.type] || !file.size || file.size > MAX_MEDIA_BYTES)
    throw new Error('Gunakan JPG, PNG, WebP, atau PDF maksimal 10 MB.')
}
