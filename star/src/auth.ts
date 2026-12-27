import axios from 'axios';
import { getLang } from './i18n/lang';
import { returnToParam } from './utils/returnTo';

// nagm.io hosts sign-in/up and talks to the production API, then hands the
// session off to the app on app.nagm.io.
const rawApi = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_BACKEND_API) as string | undefined;
export const API_BASE = (rawApi && !rawApi.includes('nagm-backend.vercel.app'))
  ? rawApi
  : 'https://backend-yqpd.vercel.app/api';
export const APP_ORIGIN = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_APP_ORIGIN) || 'https://app.nagm.io';

export const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

// Guard against obsolete/broken backend deployments at request time
api.interceptors.request.use((config) => {
  // The language this site is shown in: the code email and later emails follow it.
  if (config.headers) config.headers['X-Nagm-Lang'] = getLang();
  if (config.baseURL && config.baseURL.includes('nagm-backend.vercel.app')) {
    config.baseURL = 'https://backend-yqpd.vercel.app/api';
  }
  if (config.url && config.url.includes('nagm-backend.vercel.app')) {
    config.url = config.url.replace('https://nagm-backend.vercel.app/api', 'https://backend-yqpd.vercel.app/api');
  }
  return config;
});

export interface Tokens {
  accessToken: string;
  refreshToken: string;
  role?: string;
  requiresVerification?: boolean;
}

// A random value we drop as a cookie on the shared `.nagm.io` parent domain and
// bind the hand-off code to. app.nagm.io reads it back to prove the code was
// minted for THIS browser — so a lured `#code=` link (whose code is bound to the
// attacker's nonce) can't plant a session in a victim who never held that nonce.
function randomNonce(): string {
  const buf = new Uint8Array(24);
  window.crypto.getRandomValues(buf);
  return Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('');
}

function setNonceCookie(nonce: string) {
  const isSecure = window.location.protocol === 'https:';
  const host = window.location.hostname;
  // Scope to the registrable domain so app.nagm.io can read it too.
  const domainAttr = host.endsWith('nagm.io') ? '; domain=nagm.io' : '';
  const secureAttr = isSecure ? '; Secure' : '';
  document.cookie = `h_nonce=${nonce}; path=/; max-age=120; SameSite=Lax${domainAttr}${secureAttr}`;
}

/**
 * The app page to land on after signing in. The app sends people here with
 * `?returnTo=<full app URL>` (an invitation, a "View application" email link, a
 * session that expired mid-task); only a path on the app itself is followed,
 * so a crafted link can't bounce a fresh session to another site.
 */
export function appPathFor(returnTo?: string | null): string {
  if (!returnTo) return '/';
  try {
    const url = new URL(returnTo, APP_ORIGIN);
    if (url.origin !== APP_ORIGIN) return '/';
    return `${url.pathname}${url.search}` || '/';
  } catch {
    return '/';
  }
}

/** `?plan=CANDIDATE_PRO&interval=YEAR` (a pricing-page button) → the app's billing page on that plan; null without a plan. */
export function planReturnTo(params: URLSearchParams): string | null {
  const plan = params.get('plan') || '';
  if (!/^[A-Z][A-Z0-9_]{2,40}$/.test(plan)) return null;
  const interval = params.get('interval') === 'YEAR' ? 'YEAR' : 'MONTH';
  return `${APP_ORIGIN}/billing?plan=${encodeURIComponent(plan)}&interval=${interval}`;
}

/**
 * The app marks the browser as signed in with a cookie shared with nagm.io
 * (`nagm_signed_in=1`, no token in it). Sheet #99: "stay signed in for 30
 * days" looked broken because this sign-in page could not see the app's
 * session and always showed the form again. With the mark, opening the
 * sign-in page goes straight back into the app.
 *
 * Returns the app URL to go to, or null to show the form:
 * - no mark;
 * - signing in to ANOTHER account (`add_account`, or an invitation that names
 *   the address to use with `email`);
 * - already sent to the app in the last minute: the mark outlived the session
 *   (the app sent the visitor back here), so going again would loop.
 */
export const SITE_SESSION_COOKIE = 'nagm_signed_in';
const BOUNCE_KEY = 'nagm.signedInBounce';
const BOUNCE_WINDOW_MS = 60_000;

export function signedInAppUrl(params: URLSearchParams, now: number = Date.now()): string | null {
  if (params.has('add_account') || params.has('email')) return null;
  const marked = document.cookie.split(';').some((c) => c.trim() === `${SITE_SESSION_COOKIE}=1`);
  if (!marked) return null;
  try {
    const last = Number(sessionStorage.getItem(BOUNCE_KEY) || 0);
    if (now - last < BOUNCE_WINDOW_MS) return null;
    sessionStorage.setItem(BOUNCE_KEY, String(now));
  } catch {
    return null; // no storage → no loop guard → show the form
  }
  return `${APP_ORIGIN}${appPathFor(returnToParam(params) || planReturnTo(params))}`;
}

/** Exchange the freshly-signed-in session for a one-time hand-off code and
 *  redirect to app.nagm.io/<returnTo path>#code=<code>. No real token ever rides in the URL. */
export async function handoffToApp(t: Tokens, rememberMe: boolean, returnTo?: string | null): Promise<void> {
  const nonce = randomNonce();
  setNonceCookie(nonce);
  const { data } = await api.post<{ code: string }>(
    '/auth/handoff/create',
    { rememberMe, nonce },
    { headers: { Authorization: `Bearer ${t.accessToken}` } },
  );
  // Used to always land on the app's home page: the invite or email link that
  // brought the person here was lost, and they had to find it again.
  //
  // `replace`, not `href =`. Assigning href PUSHES a history entry and leaves
  // this sign-in page underneath the app, so Back from inside app.nagm.io
  // returned here - restored from the back-forward cache, frozen mid-submit
  // with the button still disabled, because a successful sign-in navigates
  // away and never resets `busy`. Replacing swaps the sign-in page for the app
  // in the same slot, so Back goes wherever the person was before signing in.
  // The app opens in the language chosen here (each site keeps its own setting).
  window.location.replace(`${APP_ORIGIN}${appPathFor(returnTo)}#code=${encodeURIComponent(data.code)}&lang=${getLang()}`);
}

// The password typed at sign-up (or at a sign-in that needs verification) is
// needed once more, to sign in right after the code is verified. It is kept in
// memory only: it used to ride in the router's history.state, which browsers
// persist with the session history and hand back on reload or Back.
let pendingSignIn: { email: string; password: string } | null = null;

export function rememberPendingSignIn(email: string, password: string): void {
  pendingSignIn = { email: email.trim(), password };
}

/** The password remembered for this email, if any (kept until forgotten, so a mistyped code can be retried). */
export function pendingSignInFor(email: string): string | undefined {
  return pendingSignIn && pendingSignIn.email === email.trim() ? pendingSignIn.password : undefined;
}

export function forgetPendingSignIn(): void {
  pendingSignIn = null;
}

/** The kind of account chosen at sign-up. NOTE: this is a *request*, not an
 *  authorization level — a recruiter/company account is created as a normal user
 *  and only becomes HR when an admin approves it. */
export type AccountRole = 'candidate' | 'recruiter' | 'company';

/** Sign-up asks only this; the rest of a profile is filled in later, in the app. */
export interface RegisterPayload {
  role: AccountRole;
  /** Full name ("Sara Mansour"); the API splits it into first and last. */
  name: string;
  email: string;
  password: string;
  /** Required for every account: international form ("+201012345678"), checked against phoneCountry. */
  phone: string;
  /** ISO country of the number ("EG"), picked beside it. */
  phoneCountry: string;
  /** A company signs up with its name. */
  companyName?: string;
  /** A candidate who was laid off ("Layoff"), with what they chose to share. */
  layoff?: LayoffSignup;
}

export const LAYOFF_REASONS = ['RESTRUCTURING', 'COMPANY_CLOSED', 'DEPARTMENT_CLOSED', 'PROJECT_ENDED', 'OTHER'] as const;

export interface LayoffSignup {
  company?: string;
  jobTitle?: string;
  /** "YYYY-MM" */
  date?: string;
  reason?: (typeof LAYOFF_REASONS)[number];
  /** "now" or "YYYY-MM-DD" */
  availableFrom?: string;
}

export const authApi = {
  login: (email: string, password: string, rememberMe: boolean) =>
    api.post<Tokens>('/auth/login', { email: email.trim(), password, rememberMe }).then((r) => r.data),
  register: (payload: RegisterPayload) =>
    api
      .post<{ message: string; id: string; email: string; requestedRole?: 'recruiter' | 'company' | null; emailSent?: boolean }>(
        '/auth/register',
        { ...payload, email: payload.email.trim() },
      )
      .then((r) => r.data),
  /** `layoff`: what an unconfirmed account's second sign-up said, saved once the code is right. */
  verifyEmail: (email: string, otp: string, layoff?: LayoffSignup) =>
    api.post<{ message: string }>('/auth/verify-email', { email: email.trim(), otp, ...(layoff ? { layoff } : {}) }).then((r) => r.data),
  resend: (email: string) => api.post('/auth/resend-verification', { email: email.trim() }).then((r) => r.data),
  requestPasswordReset: (email: string) =>
    api.post<{ message: string }>('/auth/password/forgot', { email: email.trim() }).then((r) => r.data),
  verifyPasswordResetOtp: (email: string, otp: string) =>
    api.post<{ message: string }>('/auth/password/verify-otp', { email: email.trim(), otp }).then((r) => r.data),
  resetPasswordWithOtp: (email: string, otp: string, newPassword: string) =>
    api.post<{ message: string }>('/auth/password/reset', { email: email.trim(), otp, newPassword }).then((r) => r.data),
};

export function apiError(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (err && typeof err === 'object' && 'response' in err) {
    const e = err as {
      response?: {
        status?: number;
        data?: {
          error?: string;
          message?: string;
          errors?: Array<{ msg?: string; message?: string }>;
          details?: string;
        };
      };
      message?: string;
    };
    const data = e.response?.data;
    if (data?.errors && Array.isArray(data.errors) && data.errors.length > 0) {
      return data.errors[0].msg || data.errors[0].message || fallback;
    }
    // The API pairs a short `error` code ("Invalid OTP", "OTP expired") with a
    // sentence meant for people in `message` — show the sentence when there is one.
    if (data?.message) return data.message;
    if (data?.error && data.error !== 'Login failed') return data.error;
    if (data?.details) return data.details;
    if (e.response?.status === 401) return 'Invalid email or password. Please check your credentials.';
    if (e.response?.status === 409) return 'An account already exists for this email address.';
    if (e.response?.status === 429) return 'Too many attempts. Please wait a few minutes and try again.';
    if (e.response?.status && e.response.status >= 500) return 'Server error. Our team has been notified, please try again in a moment.';
    if (data?.error) return data.error;
  }
  if (err instanceof Error && err.message.includes('Network Error')) {
    return 'Network error: unable to connect to server. Please check your internet connection.';
  }
  return fallback;
}
