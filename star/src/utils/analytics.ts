/**
 * Google Analytics 4 on nagm.io, and the sign-up funnel.
 *
 * Until now nagm.io had no GA4 at all: its Tag Manager container holds only
 * the Google Ads tag, so the property behind app.nagm.io (G-MEJW4YN635) never
 * saw a single visit to the pages where people sign up. This loads the same
 * property here; both sites share the .nagm.io cookie, so a visitor is one
 * user from the landing page to the dashboard.
 *
 * The sign-up funnel goes two ways at once:
 *   - to GA4, as events (sign_up_view, sign_up_start, sign_up_field_error,
 *     sign_up_submit, sign_up_error, sign_up, verify_view, verify_error,
 *     email_verified, verify_resend, signup_handoff), for Google's reports;
 *     sign-up and email confirmation also go once per account type
 *     (sign_up_company / sign_up_candidate / sign_up_recruiter, and
 *     email_verified_<type>) so each can be a key event and an Ads conversion;
 *   - to Nagm's own API (POST /api/funnel/events), which the admin console
 *     reads for its "Registration funnel": that one works even when a visitor
 *     blocks Google, and needs no Google account to read.
 * Nothing personal is sent either way: a random browser id, the step, the
 * account type, and the field or error code that stopped them — never what
 * was typed.
 *
 * Only the live site reports (see isLiveSite): a local run, a test or a
 * Vercel preview sends nothing.
 */
import { isLiveSite } from './metaPixel';
import { API_BASE } from '../auth';

export const GA_MEASUREMENT_ID = (typeof import.meta !== 'undefined' ? import.meta.env?.VITE_GA_MEASUREMENT_ID : undefined) || 'G-MEJW4YN635';
export const GA_SCRIPT_SRC = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window { dataLayer?: unknown[]; gtag?: Gtag }
}

let gaReady = false;
/** Whether a redacted page_location is pinned for Google's automatic events. */
let pinned = false;

/** gtag (set up by /boot.js; again here when it was not) and the GA4 config, once. */
const ga = (): Gtag | null => {
  if (typeof window === 'undefined' || typeof document === 'undefined' || !isLiveSite()) return null;
  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function gtag() { window.dataLayer!.push(arguments); }; // eslint-disable-line prefer-rest-params
    window.gtag('js', new Date());
  }
  if (!gaReady) {
    if (!document.querySelector(`script[src="${GA_SCRIPT_SRC}"]`)) {
      const s = document.createElement('script');
      s.async = true;
      s.src = GA_SCRIPT_SRC;
      document.head.appendChild(s);
    }
    // Page views are sent by trackGaPageView on every route change (an SPA).
    // page_location is sticky for Google's automatic events, so it is only
    // pinned while the address holds something to hide (see pinLocation).
    const safe = safeLocation(window.location.href);
    window.gtag('config', GA_MEASUREMENT_ID, { send_page_view: false, ...(safe !== window.location.href ? { page_location: safe } : {}) });
    pinned = safe !== window.location.href;
    gaReady = true;
  }
  return window.gtag;
};

/** Drops anything that could carry a secret or an address from a URL before Google sees it. */
export const safeLocation = (href: string): string => {
  try {
    const u = new URL(href);
    for (const k of ['email', 'token', 'otp', 'code', 'at', 'rt', 'invite', 'key', 'password']) {
      if (u.searchParams.has(k)) u.searchParams.set(k, 'redacted');
    }
    // An invite link's way back carries its token: /invite/<token>.
    const back = u.searchParams.get('returnTo');
    if (back && /\/(invite|p|reset-password)\//i.test(back)) u.searchParams.set('returnTo', 'redacted');
    return u.toString();
  } catch {
    return href;
  }
};

export const trackGaPageView = (): void => {
  const g = ga();
  if (!g) return;
  g('event', 'page_view', {
    page_location: safeLocation(window.location.href),
    page_path: window.location.pathname,
    page_title: document.title,
    language: document.documentElement.lang || undefined,
  });
};

/**
 * Google's automatic events (its history page_view, scroll, clicks…) read a
 * pinned page_location, else the real address. Pin the redacted one only
 * while the address holds something to hide, and unpin on the way out —
 * pinned on an ordinary page, Google reported the previous page again on the
 * next move (seen on production).
 */
const pinLocation = (href: string = window.location.href): void => {
  const g = window.gtag;
  if (!g || !gaReady) return;
  const safe = safeLocation(href);
  if (safe !== href) { g('set', { page_location: safe }); pinned = true; }
  else if (pinned) { g('set', { page_location: href }); pinned = false; }
};

/** The absolute address a pushState / replaceState is about to move to. */
const destination = (url: string | URL | null | undefined): string => {
  try { return url == null ? window.location.href : new URL(String(url), window.location.href).href; } catch { return window.location.href; }
};

let watching = false;

/**
 * GA4 page views on nagm.io. The property's enhanced measurement already
 * sends a page_view on every history change, so ours goes only on arrival
 * (redacted): sending one per move as well counted pages twice (seen on
 * production, /register → /verify). On each move the redacted location is
 * pinned or unpinned before the address changes, so Google's own handler
 * reads it.
 */
export const watchGaPageViews = (): void => {
  if (watching || typeof window === 'undefined' || !isLiveSite()) return;
  watching = true;
  visitContext(); // read the campaign / referrer now, before the address moves on
  trackGaPageView();
  // Pinned before the address changes: Chrome tells Google's tag of the move
  // (Navigation API) while pushState is still running, so pinning after it
  // let an invite token through (seen on production).
  for (const m of ['pushState', 'replaceState'] as const) {
    const orig = history[m];
    history[m] = function patched(this: History, ...args: Parameters<History['pushState']>) {
      pinLocation(destination(args[2]));
      return orig.apply(this, args);
    } as History['pushState'];
  }
  // Back / forward: the Navigation API names the destination first.
  const nav = (window as Window & { navigation?: EventTarget }).navigation;
  nav?.addEventListener('navigate', (e) => {
    const d = (e as Event & { navigationType?: string; destination?: { url?: string } });
    if (d.navigationType === 'traverse' && d.destination?.url) pinLocation(d.destination.url);
  });
  window.addEventListener('popstate', () => pinLocation());
};

export const trackGaEvent = (name: string, params: Record<string, string | number | undefined> = {}): void => {
  const g = ga();
  if (g) g('event', name, params);
};

/* ------------------------------------------------------------------------- */
/* The sign-up funnel                                                         */
/* ------------------------------------------------------------------------- */

export type FunnelStep =
  | 'view' | 'start' | 'invalid' | 'submit' | 'error' | 'created'
  | 'verify_view' | 'verify_error' | 'verify_resend' | 'verified' | 'handoff';
export type FunnelRole = 'candidate' | 'company' | 'recruiter' | 'invited';

/** The GA4 name of each step (sign_up is GA4's own recommended event). */
const GA_NAME: Record<FunnelStep, string> = {
  view: 'sign_up_view',
  start: 'sign_up_start',
  invalid: 'sign_up_field_error',
  submit: 'sign_up_submit',
  error: 'sign_up_error',
  created: 'sign_up',
  verify_view: 'verify_view',
  verify_error: 'verify_error',
  verify_resend: 'verify_resend',
  verified: 'email_verified',
  handoff: 'signup_handoff',
};

const SID_KEY = 'nagm_funnel_sid';
const ROLE_KEY = 'nagm_funnel_role';
const IDLE_MS = 24 * 60 * 60 * 1000;

/** A random id for this browser, renewed after a day without a visit. Not tied to the person. */
export const funnelSessionId = (now = Date.now()): string => {
  const fresh = () => {
    const a = new Uint8Array(12);
    (globalThis.crypto?.getRandomValues ? globalThis.crypto.getRandomValues(a) : a.forEach((_, i) => { a[i] = Math.floor(Math.random() * 256); }));
    return Array.from(a, (b) => b.toString(16).padStart(2, '0')).join('');
  };
  try {
    const saved = JSON.parse(localStorage.getItem(SID_KEY) || 'null') as { id?: string; t?: number } | null;
    const id = saved?.id && /^[a-f0-9]{24}$/.test(saved.id) && typeof saved.t === 'number' && now - saved.t < IDLE_MS ? saved.id : fresh();
    localStorage.setItem(SID_KEY, JSON.stringify({ id, t: now }));
    return id;
  } catch {
    return fresh();
  }
};

/** The account type picked at sign-up, so the verify page reports under it too. */
export const rememberFunnelRole = (role: FunnelRole): void => {
  try { sessionStorage.setItem(ROLE_KEY, role); } catch { /* storage blocked */ }
};
export const rememberedFunnelRole = (): FunnelRole | null => {
  try {
    const r = sessionStorage.getItem(ROLE_KEY);
    return r === 'candidate' || r === 'company' || r === 'recruiter' || r === 'invited' ? r : null;
  } catch {
    return null;
  }
};

const once = new Set<string>();

const SRC_KEY = 'nagm_funnel_src';

/** Where a referrer comes from, by its host: the names the admin console groups by. */
export const sourceOf = (referrer: string, here = typeof location !== 'undefined' ? location.hostname : ''): string => {
  let host = '';
  try { host = referrer ? new URL(referrer).hostname.toLowerCase() : ''; } catch { host = ''; }
  if (!host) return 'direct';
  const is = (...names: string[]) => names.some((n) => host === n || host.endsWith(`.${n}`));
  if (is('nagm.io') || host === here) return 'nagm';
  if (/(^|\.)google\./.test(host)) return 'google';
  if (is('bing.com')) return 'bing';
  if (is('yahoo.com', 'duckduckgo.com', 'yandex.ru', 'yandex.com')) return 'search_other';
  if (is('facebook.com', 'fb.com', 'fb.me', 'messenger.com')) return 'facebook';
  if (is('instagram.com')) return 'instagram';
  if (is('linkedin.com', 'lnkd.in')) return 'linkedin';
  if (is('t.co', 'twitter.com', 'x.com')) return 'x';
  if (is('youtube.com', 'youtu.be')) return 'youtube';
  if (is('tiktok.com')) return 'tiktok';
  if (is('whatsapp.com', 'wa.me')) return 'whatsapp';
  if (is('t.me', 'telegram.org')) return 'telegram';
  if (is('chatgpt.com', 'openai.com', 'perplexity.ai', 'gemini.google.com', 'copilot.microsoft.com')) return 'ai';
  return 'other';
};

/** Phone, tablet or computer: from the browser's own hint, else its user agent. */
export const deviceOf = (ua: string, mobileHint?: boolean): string => {
  if (/iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua)) return 'tablet';
  if (mobileHint || /Mobi|iPhone|iPod|Android|Opera Mini|IEMobile/i.test(ua)) return 'mobile';
  return 'desktop';
};

/**
 * Where this visit came from and on what device, as "source.device" (e.g.
 * "google.mobile", "summer_promo.desktop"): a campaign's utm_source wins, then
 * an ad click id, then the referring site. Read on arrival and kept for the
 * visit, so moving around the site does not lose it. Nothing personal.
 */
export const visitContext = (): string => {
  try {
    const saved = sessionStorage.getItem(SRC_KEY);
    if (saved && /^[a-z0-9_-]{1,24}\.[a-z]{1,10}$/.test(saved)) return saved;
  } catch { /* storage blocked */ }
  let source = 'direct';
  try {
    const q = new URLSearchParams(window.location.search);
    const utm = (q.get('utm_source') || '').toLowerCase().replace(/[^a-z0-9_-]/g, '_').slice(0, 24);
    source = utm || (q.has('gclid') || q.has('gbraid') || q.has('wbraid') ? 'google_ads' : q.has('fbclid') ? 'facebook' : sourceOf(document.referrer));
  } catch { /* keep direct */ }
  const nav = navigator as Navigator & { userAgentData?: { mobile?: boolean } };
  const ctx = `${source}.${deviceOf(nav.userAgent || '', nav.userAgentData?.mobile)}`;
  try { sessionStorage.setItem(SRC_KEY, ctx); } catch { /* storage blocked */ }
  return ctx;
};

/** A short code for the API (field name, error code): letters, digits and _.:- only. */
const code = (s: string | undefined | null): string | undefined => {
  const c = String(s ?? '').replace(/[^A-Za-z0-9_.:-]/g, '_').slice(0, 60);
  return c || undefined;
};

/**
 * One step of the sign-up funnel. `onlyOnce` keeps a step that can repeat
 * (opening the form, starting to type, the same field failing again) to one
 * report per page load.
 */
export const trackFunnel = (step: FunnelStep, opts: { role?: FunnelRole | null; detail?: string | null; onlyOnce?: boolean } = {}): void => {
  if (!isLiveSite()) return;
  const role = opts.role ?? null;
  // The first step carries where the visit came from, so the console can say which sources sign up.
  const detail = code(opts.detail ?? (step === 'view' ? visitContext() : null));
  if (opts.onlyOnce) {
    const key = `${step}|${role}|${detail}`;
    if (once.has(key)) return;
    once.add(key);
  }

  trackGaEvent(GA_NAME[step], {
    account_type: role ?? undefined,
    ...(step === 'created' ? { method: 'email' } : {}),
    ...(step === 'invalid' ? { field: detail } : {}),
    ...(step === 'error' || step === 'verify_error' ? { error_code: detail } : {}),
  });
  // The two steps that count as conversions also go as one event per account
  // type (sign_up_company, email_verified_candidate…): GA4 marks a key event,
  // and Google Ads imports a conversion, by event name, not by parameter.
  if ((step === 'created' || step === 'verified') && (role === 'company' || role === 'candidate' || role === 'recruiter')) {
    trackGaEvent(`${GA_NAME[step]}_${role}`, { account_type: role, source: visitContext().split('.')[0] });
  }

  const body = JSON.stringify({ step, sid: funnelSessionId(), ...(role ? { role } : {}), ...(detail ? { detail } : {}) });
  const url = `${API_BASE.replace(/\/$/, '')}/funnel/events`;
  try {
    // text/plain needs no CORS preflight, and a beacon survives the page leaving for app.nagm.io.
    if (typeof navigator !== 'undefined' && navigator.sendBeacon && navigator.sendBeacon(url, new Blob([body], { type: 'text/plain' }))) return;
    void fetch(url, { method: 'POST', body, headers: { 'Content-Type': 'text/plain' }, keepalive: true, credentials: 'omit' }).catch(() => undefined);
  } catch {
    /* a lost step never gets in the visitor's way */
  }
};

type ApiFailure = { response?: { status?: number; data?: { code?: string; error?: string; errors?: Array<{ path?: string; param?: string }>; pendingVerification?: boolean; guestAccount?: boolean } } };

/**
 * A short, readable reason for a refused sign-up, for the funnel: the API's
 * own code when it gives one, else what its answer means (never its text,
 * which can echo what the visitor typed).
 */
export const signupFailureCode = (e: unknown): string => {
  const r = (e as ApiFailure)?.response;
  const d = r?.data;
  if (d?.pendingVerification) return 'PENDING_VERIFICATION';
  if (d?.guestAccount) return 'GUEST_ACCOUNT';
  if (d?.code) return d.code;
  if (r?.status === 409) return 'EMAIL_TAKEN';
  if (r?.status === 429) return 'RATE_LIMITED';
  const field = Array.isArray(d?.errors) ? d!.errors[0]?.path || d!.errors[0]?.param : undefined;
  if (field) return `INVALID_${field}`;
  if (/business email/i.test(d?.error || '')) return 'BUSINESS_EMAIL_REQUIRED';
  if (/company you picked/i.test(d?.error || '')) return 'COMPANY_NOT_FOUND';
  return r?.status ? `HTTP_${r.status}` : 'NETWORK';
};

/** The same for the email-code page. */
export const verifyFailureCode = (e: unknown): string => {
  const r = (e as ApiFailure)?.response;
  const msg = r?.data?.error || '';
  if (r?.data?.code) return r.data.code;
  if (r?.status === 429) return 'TOO_MANY_ATTEMPTS';
  if (/expired/i.test(msg)) return 'CODE_EXPIRED';
  if (/no otp/i.test(msg)) return 'NO_CODE';
  if (/invalid/i.test(msg)) return 'WRONG_CODE';
  return r?.status ? `HTTP_${r.status}` : 'NETWORK';
};

export const __resetAnalyticsForTests = (): void => {
  gaReady = false;
  pinned = false;
  once.clear();
};
