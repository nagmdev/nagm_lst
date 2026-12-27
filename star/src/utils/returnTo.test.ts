import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { queryParam, returnToParam, STASHED, STASH_KEY } from './returnTo';

const BOOT = readFileSync(resolve(__dirname, '../../public/boot.js'), 'utf8');
const boot = () => new Function(BOOT)(); // eslint-disable-line no-new-func

describe('an email and an invite link kept out of the address bar (boot.js)', () => {
  beforeEach(() => localStorage.clear());

  it('both move into this browser before any tag runs; the address carries placeholders; they read back', () => {
    window.history.replaceState({ idx: 0 }, '', '/register?email=a%40b.com&role=recruiter&returnTo=' + encodeURIComponent('https://app.nagm.io/invite/tok123'));
    boot();
    expect(window.location.search).toBe(`?email=${STASHED}&role=recruiter&returnTo=${STASHED}`);
    expect(window.location.href).not.toMatch(/tok123|a%40b/);
    expect(window.history.state).toEqual({ idx: 0 });
    const q = new URLSearchParams(window.location.search);
    expect(queryParam(q, 'email')).toBe('a@b.com');
    expect(returnToParam(q)).toBe('https://app.nagm.io/invite/tok123');
    // A day later they are gone.
    const t = JSON.parse(localStorage.getItem(STASH_KEY) || '{}').t as number;
    expect(returnToParam(q, t + 25 * 3600 * 1000)).toBeNull();
  });

  it('a reload with the placeholders keeps them; an ordinary returnTo stays in the address', () => {
    window.history.replaceState({}, '', '/login?email=a%40b.com&returnTo=' + encodeURIComponent('/invite/x1'));
    boot();
    boot();
    expect(queryParam(new URLSearchParams(window.location.search), 'email')).toBe('a@b.com');
    window.history.replaceState({}, '', '/login?returnTo=%2Fjobs%2F12');
    boot();
    expect(window.location.search).toBe('?returnTo=%2Fjobs%2F12');
    expect(returnToParam(new URLSearchParams(window.location.search))).toBe('/jobs/12');
  });

  it('a placeholder with nothing kept (another browser) reads as none', () => {
    expect(returnToParam(new URLSearchParams(`returnTo=${STASHED}`))).toBeNull();
    expect(queryParam(new URLSearchParams(`email=${STASHED}`), 'email')).toBeNull();
  });
});
