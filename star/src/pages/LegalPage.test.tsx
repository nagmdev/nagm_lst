import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, act, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LegalPage from './LegalPage';
import { LEGAL } from '../i18n/legalText';
import { setLang } from '../i18n/lang';

const renderDoc = (doc: 'terms' | 'privacy' | 'refund') =>
  render(
    <MemoryRouter initialEntries={[`/${doc}`]}>
      <LegalPage doc={doc} />
    </MemoryRouter>,
  );

describe('Terms of Service and Privacy Policy', () => {
  beforeEach(() => act(() => setLang('en')));

  it.each(['terms', 'privacy', 'refund'] as const)('%s: every section is listed in the contents and links to its heading', (doc) => {
    renderDoc(doc);
    const d = LEGAL[doc].en;
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(d.title);
    // No "last updated" line (sheet #2).
    expect(screen.queryByText(/Last updated/)).not.toBeInTheDocument();
    const toc = screen.getByRole('navigation', { name: 'Contents' });
    for (const s of d.sections) {
      expect(within(toc).getByRole('link', { name: s.title })).toHaveAttribute('href', `#${s.id}`);
      expect(screen.getByRole('heading', { level: 2, name: s.title }).closest('section')).toHaveAttribute('id', s.id);
    }
  });

  it('links each document to the other', () => {
    renderDoc('terms');
    const main = screen.getByRole('main');
    // In English, to the English addresses.
    expect(within(main).getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/en/privacy');
    // …and the site footer offers both on every page.
    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByRole('link', { name: 'Terms of Service' })).toHaveAttribute('href', '/en/terms');
    expect(within(footer).getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/en/privacy');
    expect(within(footer).getByRole('link', { name: 'Refund Policy' })).toHaveAttribute('href', '/en/refund');
  });

  it('has a refund and cancellation policy that links to the other documents (open bugs #21)', () => {
    renderDoc('refund');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Refund and Cancellation Policy');
    expect(screen.getByRole('heading', { level: 2, name: '4. Where the money goes back' })).toBeInTheDocument();
    expect(screen.getByText(/Bank transfers are refunded by transfer/)).toBeInTheDocument();
    const main = screen.getByRole('main');
    expect(within(main).getByRole('link', { name: 'Terms of Service' })).toHaveAttribute('href', '/en/terms');
    expect(within(main).getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/en/privacy');
  });

  it('names the company behind Nagm in the footer, in Arabic too (open bugs #18)', () => {
    act(() => setLang('ar'));
    renderDoc('refund');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('سياسة الإلغاء والاسترداد');
    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByTestId('footer-company')).toHaveTextContent('نجم منصة من تطوير شركة رابطة الحلول الإبداعية لتقنية المعلومات');
    expect(within(footer).getByTestId('footer-company')).toHaveTextContent('سجل تجاري رقم 7038755448');
    expect(within(footer).getByRole('link', { name: 'سياسة الإلغاء والاسترداد' })).toHaveAttribute('href', '/refund');
  });

  it('shows the commercial registration in the footer and names the operator in every legal page (open bugs #19)', () => {
    for (const doc of ['terms', 'privacy', 'refund'] as const) {
      act(() => setLang('en'));
      const en = renderDoc(doc);
      expect(within(screen.getByRole('contentinfo')).getByTestId('footer-company')).toHaveTextContent('Commercial registration no. 7038755448');
      expect(screen.getByRole('main')).toHaveTextContent('commercial registration no. 7038755448');
      // The English pages use the English name (from the bank's IBAN letter), not the Arabic one.
      expect(within(screen.getByRole('contentinfo')).getByTestId('footer-company')).toHaveTextContent('Rabita Alhalloul Alibdaia');
      expect(screen.getByRole('main')).toHaveTextContent('Nagm is operated by Rabita Alhalloul Alibdaia');
      en.unmount();
      act(() => setLang('ar'));
      const ar = renderDoc(doc);
      expect(screen.getByRole('main')).toHaveTextContent('بسجل تجاري رقم 7038755448');
      ar.unmount();
    }
  });

  it('puts the terms under Saudi law, where the company is registered', () => {
    act(() => setLang('en'));
    const en = renderDoc('terms');
    expect(screen.getByRole('main')).toHaveTextContent('governed by the laws of the Kingdom of Saudi Arabia');
    expect(screen.getByRole('main')).not.toHaveTextContent('Arab Republic of Egypt');
    en.unmount();
    act(() => setLang('ar'));
    renderDoc('terms');
    expect(screen.getByRole('main')).toHaveTextContent('تخضع هذه الشروط لأنظمة المملكة العربية السعودية');
  });

  it('reads in Arabic, right-to-left', () => {
    act(() => setLang('ar'));
    renderDoc('privacy');
    expect(document.documentElement).toHaveAttribute('dir', 'rtl');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('سياسة الخصوصية');
    expect(screen.getByRole('navigation', { name: 'المحتويات' })).toBeInTheDocument();
    expect(screen.queryByText(/Privacy Policy|Last updated/)).not.toBeInTheDocument();
  });

  it('both languages carry the same sections, in the same order', () => {
    for (const doc of ['terms', 'privacy'] as const) {
      expect(LEGAL[doc].ar.sections.map((s) => s.id)).toEqual(LEGAL[doc].en.sections.map((s) => s.id));
    }
  });

  it('says what the platform actually does: no card numbers kept, no selling of data, the real providers', () => {
    const text = JSON.stringify(LEGAL.privacy.en);
    expect(text).toMatch(/last 4 digits/);
    expect(text).toMatch(/does not sell your personal information/);
    for (const p of ['Paymob', 'Tamara', 'Amazon Bedrock', 'DeepSeek', 'Google Analytics', 'Vercel', 'Neon']) expect(text).toContain(p);
  });
});

describe('emails inside Arabic text (sheet #216)', () => {
  it('isolates every email and nagm.io address left-to-right, so the full stop stays after it', () => {
    act(() => setLang('ar'));
    const { container } = renderDoc('refund');
    const runs = [...container.querySelectorAll('article bdi[dir="ltr"]')].map((b) => b.textContent);
    expect(runs.length).toBeGreaterThan(0);
    expect(runs).toContain('support@nagm.io');
    expect(runs.every((r) => !/^\.|\.$/.test(r || ''))).toBe(true);
  });

  it('isolates app.nagm.io whole, and an address ending an Arabic line has no full stop beside it (#235)', () => {
    act(() => setLang('ar'));
    const { container } = renderDoc('privacy');
    const runs = [...container.querySelectorAll('bdi[dir="ltr"]')].map((b) => b.textContent);
    expect(runs).toContain('app.nagm.io');
    expect(container.textContent).not.toMatch(/support@nagm\.io\./);
  });
});
