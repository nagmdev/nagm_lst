import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { GA_MEASUREMENT_ID, GA_SCRIPT_SRC, safeLocation, trackGaPageView, watchGaPageViews, funnelSessionId, __resetAnalyticsForTests } from './analytics';

const layer = () => ((window.dataLayer ?? []) as unknown[]).map((a) => Array.from(a as ArrayLike<unknown>));

describe('Google Analytics 4 on nagm.io', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_TRACKING', 'on');
    __resetAnalyticsForTests();
    window.dataLayer = [];
    delete window.gtag;
    document.head.innerHTML = '';
    localStorage.clear();
  });
  afterEach(() => { vi.unstubAllEnvs(); });

  it("is app.nagm.io's property, loaded once, with page views sent by us (an SPA)", () => {
    expect(GA_MEASUREMENT_ID).toBe('G-MEJW4YN635');
    trackGaPageView();
    trackGaPageView();
    expect(document.querySelectorAll(`script[src="${GA_SCRIPT_SRC}"]`).length).toBe(1);
    // Nothing to hide here, so no page_location is pinned (it is sticky for Google's own events).
    expect(layer().filter((a) => a[0] === 'config')).toEqual([['config', 'G-MEJW4YN635', { send_page_view: false }]]);
    expect(layer().some((a) => a[0] === 'set')).toBe(false);
    expect(layer().filter((a) => a[0] === 'event' && a[1] === 'page_view')).toHaveLength(2);
  });

  it("one page view on arrival; moves are left to GA4's own history page_view; a secret address is pinned redacted, then unpinned", () => {
    window.history.replaceState({}, '', '/register?email=a%40b.com&returnTo=%2Finvite%2Ftok123');
    watchGaPageViews();
    const views = () => layer().filter((a) => a[0] === 'event' && a[1] === 'page_view');
    const sets = () => layer().filter((a) => a[0] === 'set').map((a) => (a[1] as { page_location: string }).page_location);
    expect(views()).toHaveLength(1);
    expect((views()[0][2] as { page_location: string }).page_location).toBe(`${window.location.origin}/register?email=redacted&returnTo=redacted`);
    expect(layer().find((a) => a[0] === 'config')?.[2]).toEqual({ send_page_view: false, page_location: `${window.location.origin}/register?email=redacted&returnTo=redacted` });
    window.history.pushState({}, '', '/login?email=c%40d.com');
    expect(sets()).toEqual([`${window.location.origin}/login?email=redacted`]);
    window.history.pushState({}, '', '/verify');
    expect(sets()).toEqual([`${window.location.origin}/login?email=redacted`, `${window.location.origin}/verify`]);
    window.history.pushState({}, '', '/en/pricing');
    expect(sets()).toHaveLength(2); // nothing pinned, nothing to unpin
    expect(views()).toHaveLength(1);
    expect(JSON.stringify(layer())).not.toMatch(/a%40b|c%40d|tok123/);
  });

  it('never hands Google an address or a code from the URL', () => {
    expect(safeLocation('https://nagm.io/register?email=a%40b.com&role=company&returnTo=x'))
      .toBe('https://nagm.io/register?email=redacted&role=company&returnTo=x');
    expect(safeLocation('https://nagm.io/reset?otp=123456&token=abc')).toBe('https://nagm.io/reset?otp=redacted&token=redacted');
    expect(safeLocation('https://nagm.io/login?returnTo=%2Finvite%2Fabc')).toBe('https://nagm.io/login?returnTo=redacted');
    expect(safeLocation('https://nagm.io/login?returnTo=%2Fjobs%2F12')).toBe('https://nagm.io/login?returnTo=%2Fjobs%2F12');
  });

  it('off the live site: no script, no events', () => {
    vi.stubEnv('VITE_TRACKING', 'off');
    trackGaPageView();
    expect(document.querySelector(`script[src="${GA_SCRIPT_SRC}"]`)).toBeNull();
    expect(layer()).toEqual([]);
  });

  it('the funnel id stays for a browser, and renews after a day away', () => {
    const t0 = Date.UTC(2026, 11, 27);
    const a = funnelSessionId(t0);
    expect(a).toMatch(/^[a-f0-9]{24}$/);
    expect(funnelSessionId(t0 + 60 * 60 * 1000)).toBe(a);
    expect(funnelSessionId(t0 + 60 * 60 * 1000 + 25 * 60 * 60 * 1000)).not.toBe(a);
  });
});

describe('readable reasons for the funnel, never the server text', () => {
  it('sign-up refusals', async () => {
    const { signupFailureCode } = await import('./analytics');
    const r = (status: number, data: object = {}) => ({ response: { status, data } });
    expect(signupFailureCode(r(409, { pendingVerification: true }))).toBe('PENDING_VERIFICATION');
    expect(signupFailureCode(r(409, { guestAccount: true }))).toBe('GUEST_ACCOUNT');
    expect(signupFailureCode(r(409))).toBe('EMAIL_TAKEN');
    expect(signupFailureCode(r(429))).toBe('RATE_LIMITED');
    expect(signupFailureCode(r(400, { errors: [{ path: 'phone', msg: 'bad' }] }))).toBe('INVALID_phone');
    expect(signupFailureCode(r(400, { error: 'Company registration requires a business email address' }))).toBe('BUSINESS_EMAIL_REQUIRED');
    expect(signupFailureCode(r(400, { code: 'LAYOFF_INVALID' }))).toBe('LAYOFF_INVALID');
    expect(signupFailureCode(r(500))).toBe('HTTP_500');
    expect(signupFailureCode(new Error('offline'))).toBe('NETWORK');
  });
  it('email-code refusals', async () => {
    const { verifyFailureCode } = await import('./analytics');
    const r = (status: number, error: string) => ({ response: { status, data: { error } } });
    expect(verifyFailureCode(r(400, 'Invalid OTP'))).toBe('WRONG_CODE');
    expect(verifyFailureCode(r(400, 'OTP expired'))).toBe('CODE_EXPIRED');
    expect(verifyFailureCode(r(429, 'Too many attempts'))).toBe('TOO_MANY_ATTEMPTS');
  });
});
