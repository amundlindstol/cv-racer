import { onLangChange, t } from './i18n';
import { Multiplayer } from './net';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

/** The 👥 panel: host / join with copy-paste codes, and connection status. */
export function setupMultiplayerPanel(net: Multiplayer, toast: (msg: string) => void) {
  const btn = $('mp');
  const panel = $('mp-panel');
  const err = $('mp-error');
  let accept: ((answer: string) => Promise<void>) | null = null;
  let cancel: (() => void) | null = null;
  let seen = 0;

  const fail = (key: 'mpBadCode' | 'mpFailed' | 'mpUnsupported') => {
    err.textContent = t(key);
    err.hidden = false;
  };
  const clearError = () => (err.hidden = true);

  const status = () => {
    const n = net.connected;
    $('mp-status').textContent = n > 0 ? `🟢 ${t('mpPlayers', { n })}` : t('mpAlone');
    $('mp-leave').hidden = n === 0;
    btn.textContent = n > 0 ? '🟢' : '👥';
    if (n > seen) toast(t('mpJoined'));
    seen = n;
  };
  net.onChange = status;
  onLangChange(status);
  status();

  const setOpen = (open: boolean) => {
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
  };
  btn.addEventListener('click', () => setOpen(panel.hidden));
  document.addEventListener('pointerdown', (e) => {
    if (!panel.hidden && !(e.target as Element).closest('.mp-wrap')) setOpen(false);
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) setOpen(false);
  });

  const supported = typeof RTCPeerConnection !== 'undefined';

  // Gathering network candidates takes a moment: ignore clicks meanwhile, so
  // one click never leaves a stale half-open connection behind.
  const guard = (b: HTMLElement, run: () => Promise<void>) => async () => {
    if (b.hasAttribute('disabled')) return;
    b.setAttribute('disabled', '');
    try {
      await run();
    } finally {
      b.removeAttribute('disabled');
    }
  };

  const makeInvite = $('mp-make-invite');
  makeInvite.addEventListener('click', guard(makeInvite, async () => {
    clearError();
    if (!supported) return fail('mpUnsupported');
    try {
      cancel?.();
      const inv = await net.invite();
      accept = inv.accept;
      cancel = inv.cancel;
      ($('mp-invite') as HTMLTextAreaElement).value = inv.code;
      ($('mp-answer-in') as HTMLTextAreaElement).value = '';
      $('mp-invite-box').hidden = false;
    } catch {
      fail('mpFailed');
    }
  }));

  $('mp-accept').addEventListener('click', async () => {
    clearError();
    const v = ($('mp-answer-in') as HTMLTextAreaElement).value;
    if (!accept || !v.trim()) return fail('mpBadCode');
    try {
      await accept(v);
      // One invite per guest: ready for the next one.
      accept = cancel = null;
      $('mp-invite-box').hidden = true;
    } catch {
      fail('mpBadCode');
    }
  });

  const makeAnswer = $('mp-make-answer');
  makeAnswer.addEventListener('click', guard(makeAnswer, async () => {
    clearError();
    if (!supported) return fail('mpUnsupported');
    const v = ($('mp-invite-in') as HTMLTextAreaElement).value;
    if (!v.trim()) return fail('mpBadCode');
    try {
      ($('mp-answer') as HTMLTextAreaElement).value = await net.join(v);
      $('mp-answer-box').hidden = false;
    } catch (e) {
      fail(e instanceof Error && e.message === 'bad code' ? 'mpBadCode' : 'mpFailed');
    }
  }));

  panel.querySelectorAll<HTMLButtonElement>('.mp-copy').forEach((b) =>
    b.addEventListener('click', async () => {
      const ta = $(b.dataset.copy!) as HTMLTextAreaElement;
      try {
        await navigator.clipboard.writeText(ta.value);
      } catch {
        ta.select();
        document.execCommand('copy');
      }
      const label = b.textContent;
      b.textContent = t('mpCopied');
      setTimeout(() => (b.textContent = label), 1200);
    }),
  );

  $('mp-leave').addEventListener('click', () => {
    net.leave();
    cancel = accept = null;
    $('mp-invite-box').hidden = true;
    $('mp-answer-box').hidden = true;
  });
}
