declare global {
  interface Window {
    __EMBEDDED_ASSETS__?: Record<string, string>;
  }
}

export function getAssetUrl(relPath: string): string {
  return window.__EMBEDDED_ASSETS__?.[relPath] ?? relPath;
}
