/**
 * Feature #1 — sign-up on nagm.io. Renders the real page; only the API calls
 * are mocked, so nothing leaves the test.
 */
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { __resetMetaPixelForTests } from '../utils/metaPixel';
import { render, screen, fireEvent, waitFor, act, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import AuthPage from './AuthPage';
import { setLang } from '../i18n/lang';

vi.mock('../auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../auth')>();
  return {
    ...actual,
    handoffToApp: vi.fn(),
    authApi: {
      ...actual.authApi,
      register: vi.fn(),
      resend: vi.fn(),
      requestPasswordReset: vi.fn(),
      login: vi.fn(),
    },
  };
});
import { authApi, pendingSignInFor, forgetPendingSignIn } from '../auth';
const api = authApi as unknown as Record<string, ReturnType<typeof vi.fn>>;

let lastVerifyState: unknown = null;
const VerifyProbe = () => {
  lastVerifyState = useLocation().state;
  return <div>verify page</div>;
};

const renderSignup = (path = '/register') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/register" element={<AuthPage />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/verify" element={<VerifyProbe />} />
      </Routes>
    </MemoryRouter>,
  );

const type = (label: RegExp | string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
/** Picks 'YYYY-MM' or 'YYYY-MM-DD' in a day / month / year field named by its label. */
const pickDate = (label: string, value: string) => {
  const [y, m, d] = value.split('-');
  const group = screen.getByLabelText(label).parentElement as HTMLElement;
  const part = (cls: number) => group.querySelectorAll('select')[cls];
  const lists = group.querySelectorAll('select');
  fireEvent.change(lists[lists.length - 1], { target: { value: y } });
  if (d) {
    fireEvent.change(part(1), { target: { value: String(Number(m)) } });
    fireEvent.change(part(0), { target: { value: String(Number(d)) } });
  } else {
    fireEvent.change(part(0), { target: { value: String(Number(m)) } });
  }
};
const submit = () => fireEvent.click(screen.getByRole('button', { name: /^Create account/ }));

/** The phone's country picker and number; the page guesses the country from the browser, so tests pick it. */
const phoneIn = (country: string, number: string) => {
  fireEvent.change(document.getElementById('phoneCountry')!, { target: { value: country } });
  fireEvent.change(document.getElementById('phone')!, { target: { value: number } });
};
const PHONE = { phone: '+201012345678', phoneCountry: 'EG' };

const fill = (over: Partial<Record<'name' | 'email' | 'password' | 'company' | 'phone' | 'country', string>> = {}) => {
  const v = { name: 'Sara Mansour', email: 'sara@example.com', password: 'Str0ngPass!', phone: '01012345678', country: 'EG', ...over };
  if (over.company !== undefined) type(/^Company Name/, over.company);
  type(/^Your name/, v.name);
  type(/^(Email|Business Email)/, v.email);
  phoneIn(v.country, v.phone);
  type(/^Password/, v.password);
};

beforeEach(() => {
  vi.clearAllMocks();
  forgetPendingSignIn();
  lastVerifyState = null;
  api.register.mockResolvedValue({ message: 'ok', id: 'u1', email: 'sara@example.com' });
});

describe('one short form', () => {
  it('asks a job seeker for a name, an email, a phone and a password, nothing else', () => {
    renderSignup();
    const inputs = Array.from(document.querySelectorAll('form input')).map((el) => el.getAttribute('name'));
    expect(inputs).toEqual(['name', 'email', 'phone', 'password']);
    expect(screen.getByLabelText(/^Phone number/)).toHaveAttribute('type', 'tel');
    expect(screen.getByLabelText('Country code').tagName).toBe('SELECT');
    expect(screen.queryByLabelText(/Confirm|Job Title|LinkedIn/)).not.toBeInTheDocument();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    expect(screen.getByText(/By creating an account, you agree to the/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Terms of Service' })).toHaveAttribute('href', '/terms');
    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/privacy');
  });

  it('a company adds only its name', () => {
    renderSignup('/register?role=company');
    const inputs = Array.from(document.querySelectorAll('form input')).map((el) => el.getAttribute('name'));
    expect(inputs).toEqual(['companyName', 'name', 'email', 'phone', 'password']);
    expect(screen.getByText(/commercial registration and tax card/)).toBeInTheDocument();
  });

  it('a recruiter needs no company to pick; joining a team is by invitation', () => {
    renderSignup('/register?role=recruiter');
    const inputs = Array.from(document.querySelectorAll('form input')).map((el) => el.getAttribute('name'));
    expect(inputs).toEqual(['name', 'email', 'phone', 'password']);
    expect(screen.getByText(/Ask your company admin to invite you/)).toBeInTheDocument();
  });
});

describe('validation before anything is sent', () => {
  it('flags every required field on an empty submit, marks them invalid and focuses the first', async () => {
    renderSignup();
    submit();
    expect(await screen.findByText('Your name is required')).toBeInTheDocument();
    expect(screen.getByText('Email is required')).toBeInTheDocument();
    expect(screen.getByText('Your phone number is required')).toBeInTheDocument();
    expect(screen.getByLabelText(/^Phone number/)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Password is required')).toBeInTheDocument();
    const first = screen.getByLabelText(/^Your name/);
    expect(first).toHaveAttribute('aria-invalid', 'true');
    expect(first).toHaveAttribute('aria-describedby', 'name-error');
    await waitFor(() => expect(first).toHaveFocus());
    expect(api.register).not.toHaveBeenCalled();
  });

  it('treats a whitespace-only name as missing, and caps it where the server does', async () => {
    renderSignup();
    fill({ name: '   ' });
    submit();
    expect(await screen.findByText('Your name is required')).toBeInTheDocument();
    type(/^Your name/, 'ع'.repeat(161));
    submit();
    expect(await screen.findByText('Your name must be 160 characters or less')).toBeInTheDocument();
    expect(api.register).not.toHaveBeenCalled();
  });

  it.each([
    ['a@b', 'Add a domain ending, like .com'],
    ['x@@example.com', 'Email must contain a single @'],
  ])('rejects the email %p', async (email, message) => {
    renderSignup();
    fill({ email });
    submit();
    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(api.register).not.toHaveBeenCalled();
  });

  it.each([
    ['short1!', 'Password must be at least 8 characters'],
    ['password', 'Include at least 3 of: uppercase, lowercase, number, symbol'],
    [`${'Aa1!'.repeat(32)}x`, 'Password must be 128 characters or less'],
  ])('enforces the password policy (%p)', async (password, message) => {
    renderSignup();
    fill({ password });
    submit();
    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(api.register).not.toHaveBeenCalled();
  });

  it('lets a company sign up with Gmail, and says a company email speeds up verification', async () => {
    renderSignup('/register?role=company');
    expect(screen.getByText('Gmail works. A company email speeds up verification.')).toBeInTheDocument();
    expect(screen.getByTestId('company-value')).toHaveTextContent('Post your jobs on Nagm');
    fill({ company: 'Acme', email: 'layla@gmail.com' });
    submit();
    await waitFor(() => expect(api.register).toHaveBeenCalled());
    expect(screen.queryByText(/Use your company email/)).not.toBeInTheDocument();
  });

  it('ticks off the password rules while they type', async () => {
    renderSignup();
    const rules = screen.getByTestId('password-rules');
    expect(rules.querySelectorAll('[data-ok]')).toHaveLength(0);
    type(/^Password/, 'abcdefgh');
    expect(within(rules).getByText('8 characters or more').closest('li')).toHaveAttribute('data-ok', 'true');
    expect(within(rules).getByText('3 of these 4 (you have 1):').closest('li')).not.toHaveAttribute('data-ok');
    type(/^Password/, 'Abcdefg1');
    expect(within(rules).getByText('3 of these 4 (you have 3):').closest('li')).toHaveAttribute('data-ok', 'true');
  });
});

describe("Nagm's Meta pixel hears a sign-up once the account exists", () => {
  const fbqCalls = () => (window.fbq as unknown as { queue: unknown[][] } | undefined)?.queue.map((a) => Array.from(a as unknown[])) ?? [];
  beforeEach(() => {
    vi.stubEnv('VITE_TRACKING', 'on');
    __resetMetaPixelForTests();
    delete window.fbq;
    delete window._fbq;
  });
  afterEach(() => { vi.unstubAllEnvs(); });

  it('a company: CompleteRegistration, after the API made the account', async () => {
    renderSignup('/register?role=company');
    expect(fbqCalls().some((c) => c[2] === 'CompleteRegistration')).toBe(false);
    fill({ company: 'Tie Apps', name: 'Mahmoud Hashim', email: 'admin@tieapps.com' });
    submit();
    await screen.findByText('verify page');
    expect(fbqCalls()).toContainEqual(['trackSingle', '1797087408040808', 'CompleteRegistration', { content_name: 'company', status: 'account_created' }]);
    expect(fbqCalls().some((c) => c[2] === 'CandidateSignup')).toBe(false);
  });

  it('a candidate: CandidateSignup, never CompleteRegistration', async () => {
    renderSignup();
    fill();
    submit();
    await screen.findByText('verify page');
    expect(fbqCalls()).toContainEqual(['trackSingleCustom', '1797087408040808', 'CandidateSignup', { content_name: 'candidate' }]);
    expect(fbqCalls().some((c) => c[2] === 'CompleteRegistration')).toBe(false);
  });

  it('nothing when the API refuses the sign-up', async () => {
    api.register.mockRejectedValue({ response: { status: 400, data: { error: 'Bad' } } });
    renderSignup('/register?role=company');
    fill({ company: 'Tie Apps', name: 'Mahmoud Hashim', email: 'admin@tieapps.com' });
    submit();
    await waitFor(() => expect(api.register).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByRole('button', { name: /^Create account/ })).not.toBeDisabled());
    expect(fbqCalls().some((c) => c[2] === 'CompleteRegistration' || c[2] === 'CandidateSignup')).toBe(false);
  });
});

describe('a valid sign-up', () => {
  it('sends the name, email and password, then goes to /verify without the password in history', async () => {
    renderSignup();
    fill({ name: '  Sara Mansour ' });
    submit();
    await screen.findByText('verify page');
    expect(api.register).toHaveBeenCalledWith({ role: 'candidate', name: 'Sara Mansour', email: 'sara@example.com', password: 'Str0ngPass!', ...PHONE });
    // returnTo is null: this visit did not come from an app link.
    expect(lastVerifyState).toEqual({ email: 'sara@example.com', rememberMe: true, returnTo: null });
    expect(JSON.stringify(lastVerifyState)).not.toContain('Str0ngPass!');
    expect(pendingSignInFor('sara@example.com')).toBe('Str0ngPass!');
  });

  it('a company sends its name too', async () => {
    renderSignup('/register?role=company');
    fill({ company: ' Tie Apps ', name: 'Mahmoud Hashim', email: 'admin@tieapps.com' });
    submit();
    await screen.findByText('verify page');
    expect(api.register).toHaveBeenCalledWith({ role: 'company', companyName: 'Tie Apps', name: 'Mahmoud Hashim', email: 'admin@tieapps.com', password: 'Str0ngPass!', ...PHONE });
  });

  it('a recruiter plan from the pricing page signs up and comes back to pay for it', async () => {
    renderSignup('/register?role=recruiter&plan=RECRUITER_PRO&interval=YEAR');
    fill({ name: 'Mona Saleh', email: 'mona@gmail.com' });
    submit();
    await screen.findByText('verify page');
    expect(api.register).toHaveBeenCalledWith(expect.objectContaining({ role: 'recruiter', email: 'mona@gmail.com' }));
    expect((lastVerifyState as { returnTo?: string }).returnTo).toMatch(/\/billing\?plan=RECRUITER_PRO&interval=YEAR$/);
  });

  it('an invitation: no type to choose, the invited email is fixed, and the account joins as a teammate', async () => {
    renderSignup('/register?email=karim%40acme.com&role=recruiter&returnTo=https%3A%2F%2Fapp.nagm.io%2Finvite%2Ftok123');
    expect(screen.queryByRole('radiogroup', { name: 'Account type' })).not.toBeInTheDocument();
    expect(screen.getByText(/You were invited to join a hiring team/)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Email/)).toHaveAttribute('readonly');
    type(/^Your name/, 'Karim Adel');
    phoneIn('SA', '0501234567');
    type(/^Password/, 'Str0ngPass!');
    submit();
    await screen.findByText('verify page');
    expect(api.register).toHaveBeenCalledWith({ role: 'recruiter', name: 'Karim Adel', email: 'karim@acme.com', password: 'Str0ngPass!', phone: '+966501234567', phoneCountry: 'SA' });
    expect((lastVerifyState as { returnTo?: string }).returnTo).toBe('https://app.nagm.io/invite/tok123');
  });

  it('sends one request even when submitted twice quickly', async () => {
    let finish: () => void = () => {};
    api.register.mockImplementation(() => new Promise<void>((r) => { finish = r; }));
    renderSignup();
    fill();
    const form = screen.getByRole('button', { name: /^Create account/ }).closest('form')!;
    fireEvent.submit(form);
    fireEvent.submit(form);
    expect(api.register).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Creating…' })).toBeDisabled();
    await act(async () => finish());
  });

  it('shows a server refusal in the page language', async () => {
    api.register.mockRejectedValue({ response: { status: 409, data: { error: 'Email already exists' } } });
    renderSignup();
    fill();
    submit();
    expect(await screen.findByRole('alert')).toHaveTextContent('Email already exists');
    expect(screen.getByRole('button', { name: /^Create account/ })).not.toBeDisabled();
  });

  it('sends a guest applicant to set a password by emailed code instead of creating anything (SEC-16)', async () => {
    api.register.mockRejectedValue({ response: { status: 409, data: { error: 'You have already applied with this email.', guestAccount: true } } });
    api.requestPasswordReset.mockResolvedValue({ message: 'ok' });
    renderSignup();
    fill();
    submit();
    expect(await screen.findByLabelText('6-digit verification code')).toBeInTheDocument();
    expect(api.requestPasswordReset).toHaveBeenCalledWith('sara@example.com');
    expect(screen.getByText(/You already applied to a job with sara@example.com/)).toBeInTheDocument();
    expect(lastVerifyState).toBeNull();
    expect(pendingSignInFor('sara@example.com')).toBeFalsy();
  });
});

describe('the phone number, by its country', () => {
  it.each([
    ['EG', '01012345678', '+201012345678'],
    ['EG', '0225551234', '+20225551234'],
    ['SA', '0501234567', '+966501234567'],
    ['AE', '050 123 4567', '+971501234567'],
    ['KW', '50012345', '+96550012345'],
    ['US', '(201) 555-0123', '+12015550123'],
  ])('%s %s is sent as %s', async (country, number, e164) => {
    renderSignup();
    fill({ country, phone: number });
    submit();
    await screen.findByText('verify page');
    expect(api.register).toHaveBeenCalledWith(expect.objectContaining({ phone: e164, phoneCountry: country }));
  });

  it.each([
    ['SA', '01012345678', /Saudi Arabia/],
    ['EG', '0561234567', /Egypt/],
    ['EG', '0100', /Egypt/],
    ['EG', '0900 123 4567', /Egypt/],
  ])('refuses %s %s, naming the country and an example', async (country, number, name) => {
    renderSignup();
    fill({ country, phone: number });
    submit();
    const err = await screen.findByText(/^Enter a valid phone number in/);
    expect(err.textContent).toMatch(name);
    expect(err.textContent).toMatch(/\(e\.g\. \d+(\u00A0\d+)+\)/);
    expect(api.register).not.toHaveBeenCalled();
  });

  it('a number typed with its own code moves the picker to that country and reads as it is written there', () => {
    renderSignup();
    phoneIn('EG', '+966 50 123 4567');
    fireEvent.blur(screen.getByLabelText(/^Phone number/));
    expect(screen.getByLabelText('Country code')).toHaveValue('SA');
    expect(screen.getByLabelText(/^Phone number/)).toHaveValue('050 123 4567');
    expect(screen.queryByText(/^Enter a valid phone number/)).not.toBeInTheDocument();
  });

  it('changing the country re-checks the number already typed', () => {
    renderSignup();
    phoneIn('EG', '0501234567');
    fireEvent.blur(screen.getByLabelText(/^Phone number/));
    fireEvent.change(screen.getByLabelText('Country code'), { target: { value: 'AE' } });
    expect(screen.queryByText(/^Enter a valid phone number/)).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/^Phone number/), { target: { value: '01012345678' } });
    fireEvent.change(screen.getByLabelText('Country code'), { target: { value: 'SA' } });
    expect(screen.getByText(/^Enter a valid phone number in Saudi Arabia/)).toBeInTheDocument();
  });

  it('says it in Arabic too', async () => {
    act(() => setLang('ar'));
    renderSignup();
    phoneIn('SA', '01012345678');
    fireEvent.blur(screen.getByLabelText(/^رقم الهاتف/));
    expect(await screen.findByText(/^أدخل رقم هاتف صحيحاً في المملكة العربية السعودية/)).toBeInTheDocument();
  });
});

describe('Arabic / RTL', () => {
  it('shows the whole form in Arabic, right-to-left, with emails and passwords kept left-to-right', async () => {
    act(() => setLang('ar'));
    renderSignup();
    expect(document.documentElement).toHaveAttribute('dir', 'rtl');
    expect(document.documentElement).toHaveAttribute('lang', 'ar');
    expect(screen.getByRole('heading', { name: 'أنشئ حسابك' })).toBeInTheDocument();
    expect(screen.getByLabelText(/^اسمك/)).toHaveAttribute('dir', 'auto');
    expect(screen.getByLabelText(/^البريد الإلكتروني/)).toHaveAttribute('dir', 'ltr');
    expect(screen.getByLabelText(/^كلمة المرور/)).toHaveAttribute('dir', 'ltr');
    expect(screen.getByLabelText(/^رقم الهاتف/)).toHaveAttribute('dir', 'ltr');
    expect(screen.getByLabelText('رمز الدولة')).toBeInTheDocument();
    // The code is isolated left-to-right, so the Arabic page shows "+20", not "20+" (#201).
    expect(screen.getByRole('option', { name: 'مصر (\u2066+20\u2069)' })).toBeInTheDocument();
    expect(screen.queryByText(/Your name|Create your account/)).not.toBeInTheDocument();
  });

  it('gives validation and server errors in Arabic', async () => {
    act(() => setLang('ar'));
    api.register.mockRejectedValue({ response: { status: 409, data: { error: 'Email already exists' } } });
    renderSignup();
    fireEvent.click(screen.getByRole('button', { name: /^إنشاء الحساب/ }));
    expect(await screen.findByText('الاسم مطلوب')).toBeInTheDocument();
    type(/^اسمك/, 'سارة منصور');
    type(/^البريد الإلكتروني/, 'sara@example.com');
    phoneIn('EG', '01012345678');
    type(/^كلمة المرور/, 'Str0ngPass!');
    fireEvent.click(screen.getByRole('button', { name: /^إنشاء الحساب/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent('يوجد حساب بهذا البريد الإلكتروني بالفعل.');
  });

  it('re-translates errors already on screen when the language is switched', async () => {
    renderSignup();
    submit();
    expect(await screen.findByText('Your name is required')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'التبديل إلى العربية' }));
    expect(await screen.findByText('الاسم مطلوب')).toBeInTheDocument();
    expect(screen.queryByText('Your name is required')).not.toBeInTheDocument();
  });

  it('moves between account types with the arrow keys in visual order', async () => {
    act(() => setLang('ar'));
    renderSignup();
    const user = userEvent.setup();
    const candidate = screen.getByRole('radio', { name: /مرشّح/ });
    candidate.focus();
    await user.keyboard('{ArrowLeft}'); // in RTL the next card is to the LEFT
    const recruiter = () => screen.getByRole('radio', { name: /مسؤول توظيف/ });
    await waitFor(() => expect(recruiter()).toHaveAttribute('aria-checked', 'true'), { timeout: 3000 });
    await waitFor(() => expect(recruiter()).toHaveFocus(), { timeout: 3000 });
  });
});

describe('when the code email does not go out', () => {
  it('a created account whose code was not sent says so on the code page', async () => {
    api.register.mockResolvedValue({ message: 'ok', id: 'u1', email: 'sara@example.com', emailSent: false });
    renderSignup();
    fill();
    submit();
    await screen.findByText('verify page');
    expect(lastVerifyState).toEqual(expect.objectContaining({ email: 'sara@example.com', notice: 'codeNotSent' }));
  });

  it('signing up again with an unconfirmed email sends a new code and goes to enter it (no dead end)', async () => {
    api.register.mockRejectedValue({ response: { status: 409, data: { pendingVerification: true, error: 'x' } } });
    api.resend.mockResolvedValue({ message: 'ok' });
    renderSignup();
    fill();
    submit();
    await screen.findByText('verify page');
    expect(api.resend).toHaveBeenCalledWith('sara@example.com');
    expect(lastVerifyState).toEqual(expect.objectContaining({ email: 'sara@example.com', notice: 'pendingAccount' }));
    // The password typed now may not be that account's: never used to sign in.
    expect(pendingSignInFor('sara@example.com')).toBeUndefined();
  });

  it('…and if even that code cannot be sent, the code page says so', async () => {
    api.register.mockRejectedValue({ response: { status: 409, data: { pendingVerification: true } } });
    api.resend.mockRejectedValue({ response: { status: 503, data: { code: 'EMAIL_NOT_SENT' } } });
    renderSignup();
    fill();
    submit();
    await screen.findByText('verify page');
    expect(lastVerifyState).toEqual(expect.objectContaining({ notice: 'codeNotSent' }));
  });
});

describe('Layoff (candidates)', () => {
  const layoffSwitch = () => screen.getByRole('switch', { name: /Layoff/ });

  it('is one switch, off; the details appear only when it is on', () => {
    renderSignup();
    expect(layoffSwitch()).toHaveAttribute('aria-checked', 'false');
    expect(screen.queryByLabelText('Company you left')).not.toBeInTheDocument();
    fireEvent.click(layoffSwitch());
    expect(layoffSwitch()).toHaveAttribute('aria-checked', 'true');
    for (const l of ['Company you left', 'Your last job title', 'Layoff month', 'Reason']) expect(screen.getByLabelText(l)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Now' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByLabelText('Available from')).not.toBeInTheDocument();
  });

  it('switched on with nothing else: sends Layoff, available now', async () => {
    renderSignup();
    fill();
    fireEvent.click(layoffSwitch());
    submit();
    await waitFor(() => expect(api.register).toHaveBeenCalled());
    expect(api.register.mock.calls[0][0]).toMatchObject({ role: 'candidate', layoff: { availableFrom: 'now' } });
  });

  it('sends the details given', async () => {
    renderSignup();
    fill();
    fireEvent.click(layoffSwitch());
    type('Company you left', ' Globex ');
    type('Your last job title', 'qa eng');
    fireEvent.click(screen.getByRole('option', { name: 'QA Engineer' }));
    pickDate('Layoff month', '2025-10');
    fireEvent.change(screen.getByLabelText('Reason'), { target: { value: 'RESTRUCTURING' } });
    fireEvent.click(screen.getByRole('button', { name: 'From a date' }));
    const from = new Date(Date.now() + 10 * 86400000);
    const ymd = `${from.getFullYear()}-${String(from.getMonth() + 1).padStart(2, '0')}-${String(from.getDate()).padStart(2, '0')}`;
    pickDate('Available from', ymd);
    submit();
    await waitFor(() => expect(api.register).toHaveBeenCalled());
    expect(api.register.mock.calls[0][0].layoff).toEqual({ company: 'Globex', jobTitle: 'QA Engineer', date: '2025-10', reason: 'RESTRUCTURING', availableFrom: ymd });
  });

  it('the last job title is picked from the list, not typed', async () => {
    renderSignup();
    fill();
    fireEvent.click(layoffSwitch());
    const field = screen.getByLabelText('Your last job title');
    expect(field).toHaveAttribute('role', 'combobox');
    // A misspelt title is not taken: leaving the field puts the chosen one back.
    fireEvent.focus(field);
    fireEvent.change(field, { target: { value: 'Sofware Engneer' } });
    expect(screen.getByText('No title matches. Try a shorter or different word.')).toBeInTheDocument();
    fireEvent.blur(field);
    expect(field).toHaveValue('');
    expect(screen.getByRole('status')).toHaveTextContent('Pick a title from the list.');
    // Typing the exact title is the same as picking it.
    fireEvent.focus(field);
    fireEvent.change(field, { target: { value: 'software engineer' } });
    fireEvent.blur(field);
    expect(field).toHaveValue('Software Engineer');
    submit();
    await waitFor(() => expect(api.register).toHaveBeenCalled());
    expect(api.register.mock.calls[0][0].layoff).toMatchObject({ jobTitle: 'Software Engineer' });
  });

  it('a future month is stopped before sending', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-06-15T12:00:00Z'));
    renderSignup();
    fill();
    fireEvent.click(layoffSwitch());
    // Next year isn't offered at all; a later month of this year is stopped.
    expect(screen.queryByRole('option', { name: '2027' })).not.toBeInTheDocument();
    pickDate('Layoff month', '2026-09');
    submit();
    expect(await screen.findByText('Pick a month that has passed.')).toBeInTheDocument();
    expect(api.register).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.getByLabelText('Layoff month')).toHaveFocus());
    vi.useRealTimers();
  });

  it('off: nothing about Layoff is sent', async () => {
    renderSignup();
    fill();
    submit();
    await waitFor(() => expect(api.register).toHaveBeenCalled());
    expect(api.register.mock.calls[0][0].layoff).toBeUndefined();
  });

  it('the invitation link from a company opens it on, with the email', () => {
    renderSignup('/register?email=sara%40example.com&layoff=1');
    expect(layoffSwitch()).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByLabelText(/^Email/)).toHaveValue('sara@example.com');
  });

  it('an account waiting to be confirmed: the Layoff details go on to the code page', async () => {
    api.register.mockRejectedValue({ response: { status: 409, data: { pendingVerification: true } } });
    renderSignup();
    fill();
    fireEvent.click(layoffSwitch());
    type('Company you left', 'Globex');
    submit();
    await screen.findByText('verify page');
    expect(lastVerifyState).toEqual(expect.objectContaining({ layoff: expect.objectContaining({ company: 'Globex', availableFrom: 'now' }) }));
  });

  it('an email that already has an account: says to switch Layoff on from the profile', async () => {
    api.register.mockRejectedValue({ response: { status: 409, data: { error: 'Email already exists' } } });
    renderSignup();
    fill();
    fireEvent.click(layoffSwitch());
    submit();
    expect(await screen.findByRole('alert')).toHaveTextContent('This email already has an account. Sign in, then switch on Layoff from your profile.');
  });

  it('a company and a recruiter are not offered Layoff', () => {
    renderSignup('/register?role=company&layoff=1');
    expect(screen.queryByRole('switch', { name: /Layoff/ })).not.toBeInTheDocument();
  });

  it('a server refusal of the details reads plainly', async () => {
    api.register.mockRejectedValueOnce({ response: { status: 400, data: { code: 'LAYOFF_INVALID', error: 'Layoff date must be a past month (YYYY-MM).' } } });
    renderSignup();
    fill();
    fireEvent.click(layoffSwitch());
    submit();
    expect(await screen.findByText('Check the Layoff details and try again.')).toBeInTheDocument();
  });

  it('reads in Arabic, the name stays "Layoff"', () => {
    act(() => setLang('ar'));
    try {
      renderSignup();
      fireEvent.click(screen.getByRole('switch', { name: /Layoff/ }));
      expect(screen.getByLabelText('الشركة التي غادرتها')).toBeInTheDocument();
      expect(screen.getByRole('option', { name: 'إعادة هيكلة' })).toBeInTheDocument();
    } finally {
      act(() => setLang('en'));
    }
  });
});

describe('the sign-up funnel (admin console + GA4) hears each step, and nothing personal', () => {
  let beacons: Array<Record<string, string>> = [];
  const gaEvents = () => ((window.dataLayer ?? []) as unknown[]).map((a) => Array.from(a as ArrayLike<unknown>)).filter((a) => a[0] === 'event');
  beforeEach(async () => {
    vi.stubEnv('VITE_TRACKING', 'on');
    const { __resetAnalyticsForTests } = await import('../utils/analytics');
    __resetAnalyticsForTests();
    __resetMetaPixelForTests();
    window.dataLayer = [];
    delete window.gtag;
    beacons = [];
    Object.defineProperty(navigator, 'sendBeacon', {
      configurable: true,
      value: vi.fn((url: string, blob: Blob) => {
        expect(url).toMatch(/\/funnel\/events$/);
        // jsdom's Blob has no .text(); FileReader reads it.
        const fr = new FileReader();
        fr.onload = () => beacons.push(JSON.parse(String(fr.result)));
        fr.readAsText(blob);
        return true;
      }),
    });
  });
  afterEach(() => { vi.unstubAllEnvs(); });
  const steps = () => beacons.map((b) => [b.step, b.role, b.detail].filter(Boolean).join(':'));

  it('a candidate: view → start (once) → submit → created, to the API and to GA4', async () => {
    renderSignup();
    fill();
    submit();
    await screen.findByText('verify page');
    await waitFor(() => expect(steps()).toEqual(['view:candidate:direct.desktop', 'start:candidate', 'submit:candidate', 'created:candidate']));
    const sids = new Set(beacons.map((b) => b.sid));
    expect(sids.size).toBe(1);
    expect([...sids][0]).toMatch(/^[a-f0-9]{24}$/);
    const names = gaEvents().map((e) => e[1]);
    expect(names).toEqual(expect.arrayContaining(['sign_up_view', 'sign_up_start', 'sign_up_submit', 'sign_up']));
    expect(gaEvents().find((e) => e[1] === 'sign_up')?.[2]).toMatchObject({ method: 'email', account_type: 'candidate' });
    // Never what they typed.
    const sent = JSON.stringify([beacons, gaEvents()]);
    for (const typed of ['sara@example.com', 'Sara Mansour', 'Str0ngPass!', '1012345678']) expect(sent).not.toContain(typed);
  });

  it('a company on a free email goes through, and the email never reaches analytics', async () => {
    renderSignup('/register?role=company');
    fill({ company: 'Tie Apps', name: 'Mahmoud Hashim', email: 'someone@gmail.com' });
    submit();
    await waitFor(() => expect(steps()).toContain('submit:company'));
    expect(steps()).not.toContain('invalid:company:email_free_domain');
    expect(JSON.stringify(beacons)).not.toContain('gmail');
  });

  it('clicking into an empty field and leaving is not an error they met; an empty field on "Create account" is', async () => {
    renderSignup();
    const name = screen.getByLabelText(/^Your name/);
    fireEvent.focus(name);
    fireEvent.blur(name);
    await waitFor(() => expect(steps()).toContain('view:candidate:direct.desktop'));
    expect(steps().some((s) => s.startsWith('invalid'))).toBe(false);
    submit();
    await waitFor(() => expect(steps()).toContain('invalid:candidate:name_missing'));
  });

  it("the API's refusal code, when the server says no", async () => {
    api.register.mockRejectedValue({ response: { status: 400, data: { error: 'Bad', code: 'PHONE_INVALID' } } });
    renderSignup();
    fill();
    submit();
    await waitFor(() => expect(steps()).toContain('error:candidate:PHONE_INVALID'));
    expect(steps()).not.toContain('created:candidate');
  });

  it('off the live site, nothing at all', async () => {
    vi.stubEnv('VITE_TRACKING', 'off');
    renderSignup();
    fill();
    submit();
    await screen.findByText('verify page');
    expect(navigator.sendBeacon).not.toHaveBeenCalled();
    expect(gaEvents()).toEqual([]);
  });
});
