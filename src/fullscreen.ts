/**
 * Fullscreen. Works on desktop and Android Chrome. iPhone Safari has no
 * fullscreen API for web pages at all; there, "Add to Home Screen" (see
 * manifest.webmanifest) is the only way to hide the browser bars.
 */
type FsDoc = Document & {
  webkitFullscreenEnabled?: boolean;
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};
type FsEl = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };

const doc = document as FsDoc;

export const canFullscreen = !!(document.fullscreenEnabled || doc.webkitFullscreenEnabled);
export const isFullscreen = () => !!(document.fullscreenElement || doc.webkitFullscreenElement);

/** iPhone/iPad in a normal browser tab (not an installed home-screen app). */
export const iosBrowser =
  (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) &&
  !(navigator as Navigator & { standalone?: boolean }).standalone &&
  !matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;

/** Call from a click/tap/key handler. */
export async function setFullscreen(on: boolean) {
  if (!canFullscreen || on === isFullscreen()) return;
  try {
    if (on) {
      const root = document.documentElement as FsEl;
      if (root.requestFullscreen) await root.requestFullscreen({ navigationUI: 'hide' });
      else await root.webkitRequestFullscreen?.();
    } else if (document.exitFullscreen) await document.exitFullscreen();
    else await doc.webkitExitFullscreen?.();
  } catch {
    /* denied (needs a user gesture) */
  }
}

export function onFullscreenChange(f: () => void) {
  document.addEventListener('fullscreenchange', f);
  document.addEventListener('webkitfullscreenchange', f);
}
