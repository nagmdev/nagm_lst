/**
 * Nagm's own Meta (Facebook) pixel on nagm.io.
 *
 *   every page                 PageView (on arrival and on each in-site move)
 *   a company signed up        CompleteRegistration — once the API has made
 *                              the account, never on opening the form
 *   a candidate signed up      CandidateSignup (custom), so Meta never mixes
 *                              candidates into the companies' audience
 *   a recruiter signed up      RecruiterSignup (custom), kept apart the same way
 *
 * nagm.io's Content-Security-Policy refuses inline scripts, so this is Meta's
 * standard loader written as a module instead of the pasted <script>. Events
 * go with `trackSingle` to this pixel alone. Only the live site reports: a
 * local run, a test or a Vercel preview never does.
 */

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  disablePushState?: boolean;
  queue: unknown[];
  push: Fbq;
  loaded: boolean;
  version: string;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

const env = (typeof import.meta !== 'undefined' ? import.meta.env : undefined) as Record<string, string | undefined> | undefined;

export const NAGM_PIXEL_ID = env?.VITE_NAGM_META_PIXEL_ID || '1797087408040808';
export const PIXEL_SCRIPT_SRC = 'https://connect.facebook.net/en_US/fbevents.js';

/** nagm.io itself (VITE_TRACKING=on|off overrides, for tests). */
export const isLiveSite = (): boolean => {
  const forced = env?.VITE_TRACKING;
  if (forced === 'on') return true;
  if (forced === 'off') return false;
  return typeof window !== 'undefined' && /^(www\.)?nagm\.io$/i.test(window.location?.hostname || '');
};

let initialised = false;

/** Meta's loader (a queueing `fbq` stub, then fbevents.js async) and the init, once. */
const ready = (): Fbq | null => {
  if (typeof window === 'undefined' || typeof document === 'undefined' || !isLiveSite()) return null;
  let fbq = window.fbq;
  if (!fbq) {
    const n = function (...args: unknown[]) {
      if (n.callMethod) n.callMethod(...args);
      else n.queue.push(args);
    } as Fbq;
    if (!window._fbq) window._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = '2.0';
    n.queue = [];
    window.fbq = n;
    fbq = n;
  }
  // Meta's own PageView on every history.pushState doubled ours (MetaPixelPageViews).
  fbq.disablePushState = true;
  if (!document.querySelector(`script[src="${PIXEL_SCRIPT_SRC}"]`)) {
    const s = document.createElement('script');
    s.async = true;
    s.src = PIXEL_SCRIPT_SRC;
    document.head.appendChild(s);
  }
  if (!initialised) {
    try { fbq('init', NAGM_PIXEL_ID); } catch { return null; }
    initialised = true;
  }
  return fbq;
};

type Params = Record<string, string | number | boolean | undefined>;

const send = (method: 'trackSingle' | 'trackSingleCustom', event: string, params?: Params): void => {
  const fbq = ready();
  if (!fbq) return;
  try {
    if (params) fbq(method, NAGM_PIXEL_ID, event, params);
    else fbq(method, NAGM_PIXEL_ID, event);
  } catch {
    /* tracking must never break the page */
  }
};

export const trackPageView = (): void => send('trackSingle', 'PageView');

/** After the API made the account (not an invited teammate joining a company). */
export const trackSignup = (role: 'candidate' | 'recruiter' | 'company'): void => {
  if (role === 'company') send('trackSingle', 'CompleteRegistration', { content_name: 'company', status: 'account_created' });
  else if (role === 'candidate') send('trackSingleCustom', 'CandidateSignup', { content_name: 'candidate' });
  else if (role === 'recruiter') send('trackSingleCustom', 'RecruiterSignup', { content_name: 'recruiter' });
};

/** Test-only. */
export const __resetMetaPixelForTests = () => { initialised = false; };
