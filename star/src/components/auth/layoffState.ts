import { LAYOFF_REASONS } from '../../auth';
import type { LayoffSignup } from '../../auth';
import type { useAuthText } from '../../i18n/authText';

type AuthText = ReturnType<typeof useAuthText>;

export { LAYOFF_REASONS };

export interface LayoffState {
  on: boolean;
  company: string;
  jobTitle: string;
  /** "YYYY-MM" */
  month: string;
  reason: string;
  availability: 'now' | 'from';
  /** "YYYY-MM-DD" */
  from: string;
}

export const emptyLayoff = (on = false): LayoffState => ({ on, company: '', jobTitle: '', month: '', reason: '', availability: 'now', from: '' });

export const pad2 = (n: number) => String(n).padStart(2, '0');
export const ymd = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
export const thisMonth = () => ymd(new Date()).slice(0, 7);
export const inAYear = () => ymd(new Date(Date.now() + 365 * 86400000));

/** What is wrong with the details, per field (empty: nothing). */
export function layoffIssues(s: LayoffState, t: AuthText): Partial<Record<'month' | 'from', string>> {
  if (!s.on) return {};
  const out: Partial<Record<'month' | 'from', string>> = {};
  if (s.month && s.month > thisMonth()) out.month = t.layoffMonthFuture;
  if (s.availability === 'from' && s.from && (s.from < ymd(new Date()) || s.from > inAYear())) out.from = t.layoffFromRange;
  return out;
}

/** The payload for the API: only what was filled in. */
export function layoffPayload(s: LayoffState): LayoffSignup | undefined {
  if (!s.on) return undefined;
  const p: LayoffSignup = {};
  if (s.company.trim()) p.company = s.company.trim();
  if (s.jobTitle.trim()) p.jobTitle = s.jobTitle.trim();
  if (s.month) p.date = s.month;
  if (s.reason) p.reason = s.reason as LayoffSignup['reason'];
  p.availableFrom = s.availability === 'from' && s.from ? s.from : 'now';
  return p;
}

