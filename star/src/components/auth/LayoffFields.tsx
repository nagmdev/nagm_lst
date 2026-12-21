import React from 'react';
import JobTitlePicker from './JobTitlePicker';
import DateSelect from './DateSelect';
import { LAYOFF_REASONS, ymd, thisMonth, inAYear } from './layoffState';
import type { LayoffState } from './layoffState';
import type { useAuthText } from '../../i18n/authText';

type AuthText = ReturnType<typeof useAuthText>;

interface Props {
  t: AuthText;
  value: LayoffState;
  onChange: (next: LayoffState) => void;
  issues: Partial<Record<'month' | 'from', string>>;
}

const label: React.CSSProperties = { display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--ink2)', marginBottom: 4 };
const input = (bad?: boolean): React.CSSProperties => ({
  width: '100%', height: 46, borderRadius: 12, fontSize: 14, fontFamily: 'inherit', paddingInline: 12, paddingBlock: 0,
  border: `1px solid ${bad ? 'var(--danger)' : 'var(--line)'}`, background: 'var(--panel)', color: 'var(--ink)', outline: 'none',
  boxShadow: bad ? '0 0 0 3px var(--dangerSoft)' : 'none',
});
const errStyle: React.CSSProperties = { fontSize: 12, color: 'var(--danger)', marginTop: 4 };

/**
 * "Layoff" on the candidate sign-up: one switch; on, a few optional details
 * (company, last title, month, reason, when they can start). Everything stays
 * optional so the form is still a one-minute sign-up.
 */
const LayoffFields: React.FC<Props> = ({ t, value, onChange, issues }) => {
  const set = <K extends keyof LayoffState>(k: K, v: LayoffState[K]) => onChange({ ...value, [k]: v });
  const seg = (active: boolean): React.CSSProperties => ({
    flex: 1, height: 38, borderRadius: 9, border: 'none', fontFamily: 'inherit', fontSize: 13.5, fontWeight: 600, cursor: 'pointer',
    background: active ? 'var(--panel)' : 'transparent', color: active ? 'var(--brandInk)' : 'var(--ink2)',
    boxShadow: active ? '0 1px 3px rgba(0,0,0,.08)' : 'none',
  });
  return (
    // .ng-layoff (landing.css) gives these fields the sign-up form's own focus
    // ring and its 16px mobile text (no iOS zoom), sheet #184.
    <div className="ng-layoff" style={{ marginBottom: 16, border: `1px solid ${value.on ? 'var(--brandBorder)' : 'var(--line)'}`, borderRadius: 12, background: value.on ? 'var(--brandSoft)' : 'transparent', transition: 'background .15s, border-color .15s' }}>
      <button
        type="button"
        role="switch"
        id="layoff-switch"
        aria-checked={value.on}
        aria-describedby="layoff-hint"
        onClick={() => set('on', !value.on)}
        style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: '12px 14px', border: 'none', background: 'transparent', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'start', color: 'var(--ink)' }}
      >
        <span aria-hidden="true" style={{ flexShrink: 0, width: 38, height: 22, borderRadius: 11, background: value.on ? 'var(--brand)' : 'var(--line)', position: 'relative', transition: 'background .15s' }}>
          <span style={{ position: 'absolute', top: 3, insetInlineStart: value.on ? 19 : 3, width: 16, height: 16, borderRadius: 8, background: '#fff', transition: 'inset-inline-start .15s' }} />
        </span>
        <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ fontSize: 14, fontWeight: 700 }}>{t.layoffLabel}</span>
          <span id="layoff-hint" style={{ fontSize: 12.5, color: 'var(--ink2)', lineHeight: 1.4 }}>{t.layoffHint}</span>
        </span>
      </button>

      {value.on && (
        <div style={{ padding: '0 14px 14px' }}>
          <div style={{ fontSize: 12, color: 'var(--ink3)', marginBottom: 10 }}>{t.layoffOptional}</div>
          <div className="ng-layoff-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
            <div>
              <label htmlFor="layoffCompany" style={label}>{t.layoffCompany}</label>
              <input id="layoffCompany" name="layoffCompany" dir="auto" maxLength={120} autoComplete="organization" value={value.company} onChange={(e) => set('company', e.target.value)} style={input()} />
            </div>
            <div>
              <label htmlFor="layoffJobTitle" style={label}>{t.layoffJobTitle}</label>
              <JobTitlePicker
                id="layoffJobTitle" name="layoffJobTitle" lang={t.lang} value={value.jobTitle} onChange={(v) => set('jobTitle', v)}
                placeholder={t.jobTitlePh} pickFromList={t.jobTitlePickFromList} noMatch={t.jobTitleNoMatch} style={input()}
              />
            </div>
            <div>
              <label htmlFor="layoffMonth" style={label}>{t.layoffMonth}</label>
              <DateSelect
                id="layoffMonth" name="layoffMonth" mode="month" minYear={2000} maxYear={Number(thisMonth().slice(0, 4))} value={value.month}
                aria-invalid={Boolean(issues.month) || undefined} aria-describedby={issues.month ? 'layoffMonth-error' : undefined}
                onChange={(v) => set('month', v)} words={t.dateWords} selectStyle={input(Boolean(issues.month))}
              />
              {issues.month && <div id="layoffMonth-error" style={errStyle}>{issues.month}</div>}
            </div>
            <div>
              <label htmlFor="layoffReason" style={label}>{t.layoffReason}</label>
              <select id="layoffReason" name="layoffReason" value={value.reason} onChange={(e) => set('reason', e.target.value)} style={input()}>
                <option value="">{t.layoffReasonPick}</option>
                {LAYOFF_REASONS.map((r) => <option key={r} value={r}>{t.layoffReasons[r]}</option>)}
              </select>
            </div>
          </div>
          <div role="group" aria-labelledby="layoff-available" style={{ marginTop: 12 }}>
            <div id="layoff-available" style={label}>{t.layoffAvailable}</div>
            <div style={{ display: 'flex', gap: 4, padding: 3, borderRadius: 11, background: 'var(--hover)' }}>
              <button type="button" aria-pressed={value.availability === 'now'} onClick={() => set('availability', 'now')} style={seg(value.availability === 'now')}>{t.layoffNow}</button>
              <button type="button" aria-pressed={value.availability === 'from'} onClick={() => set('availability', 'from')} style={seg(value.availability === 'from')}>{t.layoffFrom}</button>
            </div>
            {value.availability === 'from' && (
              <div style={{ marginTop: 10 }}>
                <label htmlFor="layoffFrom" style={label}>{t.layoffFromDate}</label>
                <DateSelect
                  id="layoffFrom" name="layoffFrom" mode="date" minYear={Number(ymd(new Date()).slice(0, 4))} maxYear={Number(inAYear().slice(0, 4))} value={value.from}
                  aria-invalid={Boolean(issues.from) || undefined} aria-describedby={issues.from ? 'layoffFrom-error' : undefined}
                  onChange={(v) => set('from', v)} words={t.dateWords} selectStyle={input(Boolean(issues.from))}
                />
                {issues.from && <div id="layoffFrom-error" style={errStyle}>{issues.from}</div>}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LayoffFields;
