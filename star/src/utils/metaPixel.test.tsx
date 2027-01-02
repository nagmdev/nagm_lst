import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render } from '@testing-library/react';
import { MemoryRouter, Routes, Route, Link } from 'react-router-dom';
import { fireEvent, screen } from '@testing-library/react';
import { NAGM_PIXEL_ID, isLiveSite, trackPageView, trackSignup, __resetMetaPixelForTests } from './metaPixel';
import MetaPixelPageViews from '../components/MetaPixelPageViews';

const calls = () => (window.fbq as unknown as { queue: unknown[][] } | undefined)?.queue.map((a) => Array.from(a as unknown[])) ?? [];

describe("Nagm's Meta pixel", () => {
  beforeEach(() => {
    vi.stubEnv('VITE_TRACKING', 'on');
    __resetMetaPixelForTests();
    delete window.fbq;
    delete window._fbq;
    document.head.innerHTML = '';
  });
  afterEach(() => { vi.unstubAllEnvs(); });

  it('is pixel 1797087408040808 and loads Meta\'s script once, initialised once', () => {
    expect(NAGM_PIXEL_ID).toBe('1797087408040808');
    trackPageView();
    trackPageView();
    expect(document.querySelectorAll('script[src="https://connect.facebook.net/en_US/fbevents.js"]').length).toBe(1);
    expect(calls().filter((c) => c[0] === 'init')).toEqual([['init', '1797087408040808']]);
    expect(calls().filter((c) => c[0] === 'trackSingle')).toEqual([['trackSingle', '1797087408040808', 'PageView'], ['trackSingle', '1797087408040808', 'PageView']]);
  });

  it("turns off Meta's own PageView on history moves, which doubled ours", () => {
    trackPageView();
    expect(window.fbq?.disablePushState).toBe(true);
  });

  it('each account type has its own sign-up event, so audiences never mix', () => {
    trackSignup('company');
    trackSignup('candidate');
    trackSignup('recruiter');
    expect(calls().filter((c) => String(c[0]).startsWith('track'))).toEqual([
      ['trackSingle', NAGM_PIXEL_ID, 'CompleteRegistration', { content_name: 'company', status: 'account_created' }],
      ['trackSingleCustom', NAGM_PIXEL_ID, 'CandidateSignup', { content_name: 'candidate' }],
      ['trackSingleCustom', NAGM_PIXEL_ID, 'RecruiterSignup', { content_name: 'recruiter' }],
    ]);
  });

  it('only the live site reports', () => {
    vi.stubEnv('VITE_TRACKING', '');
    expect(isLiveSite()).toBe(false); // jsdom runs on localhost
    trackPageView();
    expect(window.fbq).toBeUndefined();
    expect(document.querySelector('script[src*="fbevents"]')).toBeNull();
  });

  it('sends a PageView on arrival and on each in-site move', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <MetaPixelPageViews />
        <Routes>
          <Route path="/" element={<Link to="/pricing">pricing</Link>} />
          <Route path="/pricing" element={<p>prices</p>} />
        </Routes>
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByText('pricing'));
    expect(calls().filter((c) => c[2] === 'PageView').length).toBe(2);
  });
});
