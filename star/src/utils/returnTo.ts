/**
 * A person's email and a secret way back (an invite link, /invite/<token>, or
 * a one-time page, /p/… or /reset-password/…) arrive in nagm.io's address.
 * Left there, every tag on the page reads them: Google Ads and the Meta pixel
 * report the address bar as it is, and so does Google Analytics' own page
 * view on each in-site move (seen on production). So /boot.js, the first
 * script on the page, moves them into this browser (localStorage
 * 'nagm.stash') and leaves STASHED in the address; read them through
 * queryParam.
 */
export const STASHED = 'stashed';
export const STASH_KEY = 'nagm.stash';
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

/** A query param, a stashed one read back from this browser (none once a day old). */
export function queryParam(params: URLSearchParams, name: 'email' | 'returnTo', now: number = Date.now()): string | null {
  const value = params.get(name);
  if (value !== STASHED) return value;
  try {
    const stash = JSON.parse(localStorage.getItem(STASH_KEY) || 'null') || {};
    const v = stash[name];
    return typeof v === 'string' && now - Number(stash.t) < MAX_AGE_MS ? v : null;
  } catch {
    return null;
  }
}

/** The returnTo of these params (see queryParam). */
export const returnToParam = (params: URLSearchParams, now?: number): string | null => queryParam(params, 'returnTo', now);
