import React, { useEffect, useMemo, useState } from 'react';

export type DateSelectMode = 'year' | 'month' | 'date';

interface Props {
  /** On the first list, so the field's <label htmlFor> names it. */
  id: string;
  name?: string;
  /** '' | 'YYYY-MM' (month) | 'YYYY-MM-DD' (date) | 'YYYY' (year). */
  value: string;
  onChange: (value: string) => void;
  mode?: DateSelectMode;
  minYear?: number;
  maxYear?: number;
  words: { day: string; month: string; year: string; months: readonly string[] };
  selectStyle: React.CSSProperties;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
}

const pad = (n: number) => String(n).padStart(2, '0');
const daysIn = (y: number, m: number) => (y && m ? new Date(y, m, 0).getDate() : 31);
type Parts = { y: string; m: string; d: string };
const split = (value: string): Parts => {
  const [y = '', m = '', d = ''] = (value || '').split('-');
  return { y: /^\d{4}$/.test(y) ? y : '', m: /^\d{1,2}$/.test(m) ? String(Number(m)) : '', d: /^\d{1,2}$/.test(d) ? String(Number(d)) : '' };
};
const compose = (p: Parts, mode: DateSelectMode): string => {
  if (mode === 'year') return p.y;
  if (!p.y || !p.m) return '';
  if (mode === 'month') return `${p.y}-${pad(Number(p.m))}`;
  return p.d ? `${p.y}-${pad(Number(p.m))}-${pad(Number(p.d))}` : '';
};

/**
 * A date picked from lists (day, month, year) instead of the browser's
 * calendar: the year is one tap away and it looks the same everywhere. Same
 * behaviour as the app's DateSelect.
 */
const DateSelect: React.FC<Props> = ({
  id, name, value, onChange, mode = 'month', minYear = 1950, maxYear = new Date().getFullYear(), words, selectStyle, ...aria
}) => {
  const [parts, setParts] = useState<Parts>(() => split(value));
  useEffect(() => {
    setParts((p) => (compose(p, mode) === (value || '') ? p : split(value)));
  }, [value, mode]);

  const years = useMemo(() => {
    const out: number[] = [];
    for (let y = Math.max(maxYear, minYear); y >= minYear; y -= 1) out.push(y);
    const saved = Number(parts.y);
    if (saved && !out.includes(saved)) out.push(saved);
    return out;
  }, [minYear, maxYear, parts.y]);

  const update = (k: keyof Parts, v: string) => {
    const next = { ...parts, [k]: v };
    const max = daysIn(Number(next.y), Number(next.m));
    if (next.d && Number(next.d) > max) next.d = String(max);
    setParts(next);
    const out = compose(next, mode);
    if (out !== (value || '')) onChange(out);
  };

  const first: keyof Parts = mode === 'date' ? 'd' : mode === 'month' ? 'm' : 'y';
  const idOf = (k: keyof Parts) => (k === first ? id : `${id}-${k}`);
  const nameOf = (k: keyof Parts) => (name ? (k === first ? name : `${name}-${k}`) : undefined);
  const common = { 'aria-invalid': aria['aria-invalid'] || undefined, 'aria-describedby': aria['aria-describedby'], style: { ...selectStyle, flex: '1 1 0', minWidth: 0, paddingInline: 8 } };

  return (
    // No unnamed role="group" (a screen reader said only "group", sheet #218):
    // each list carries its own name, the first one the field's label.
    <div data-mode={mode} className="ng-datesel" style={{ display: 'flex', gap: 6, width: '100%' }}>
      {mode === 'date' && (
        <select id={idOf('d')} name={nameOf('d')} aria-label={first === 'd' ? undefined : words.day} value={parts.d} onChange={(e) => update('d', e.target.value)} {...common} style={{ ...common.style, flex: '0.8 1 0' }}>
          <option value="">{words.day}</option>
          {Array.from({ length: daysIn(Number(parts.y), Number(parts.m)) }, (_, i) => i + 1).map((d) => <option key={d} value={String(d)}>{d}</option>)}
        </select>
      )}
      {mode !== 'year' && (
        <select id={idOf('m')} name={nameOf('m')} aria-label={first === 'm' ? undefined : words.month} value={parts.m} onChange={(e) => update('m', e.target.value)} {...common} style={{ ...common.style, flex: '1.8 1 0' }}>
          <option value="">{words.month}</option>
          {words.months.map((label, i) => <option key={label} value={String(i + 1)}>{label}</option>)}
        </select>
      )}
      <select id={idOf('y')} name={nameOf('y')} aria-label={first === 'y' ? undefined : words.year} value={parts.y} onChange={(e) => update('y', e.target.value)} {...common}>
        <option value="">{words.year}</option>
        {years.map((y) => <option key={y} value={String(y)}>{y}</option>)}
      </select>
    </div>
  );
};

export default DateSelect;
