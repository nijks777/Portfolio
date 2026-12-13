/**
 * Only images committed under /assets go through Next's image optimizer.
 * Admin uploads (/api/media/...) and https links are shown as-is, so the
 * optimizer never fetches from another server (next.config.ts allows no
 * remote hosts).
 */
export function skipImageOptimizer(src?: string) {
  return !src?.startsWith('/assets/');
}
