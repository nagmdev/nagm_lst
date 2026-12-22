import React, { useEffect, useMemo, useRef, useState } from 'react';
import { allJobTitles, findJobTitle, suggestJobTitles } from '../../utils/jobTitleSuggest';
import type { Lang } from '../../i18n/lang';

interface Props {
  id: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  lang: Lang;
  placeholder: string;
  pickFromList: string;
  noMatch: string;
  /** The list's accessible name (the field's label); the placeholder if not given. */
  listLabel?: string;
  style: React.CSSProperties;
}

const list: React.CSSProperties = {
  position: 'absolute', insetInline: 0, top: 'calc(100% + 4px)', zIndex: 30, margin: 0, padding: 4, listStyle: 'none',
  maxHeight: 260, overflowY: 'auto', borderRadius: 12, border: '1px solid var(--line)', background: 'var(--panel)',
  boxShadow: '0 10px 30px rgba(15, 23, 42, .12)',
};
const opt = (on: boolean): React.CSSProperties => ({
  padding: '9px 12px', borderRadius: 8, cursor: 'pointer', fontSize: 14, textAlign: 'start',
  background: on ? 'var(--brandSoft)' : 'transparent', color: on ? 'var(--brandInk)' : 'var(--ink)',
});

/**
 * A job title picked from the list, never typed freely, so there are no
 * spelling mistakes. Typing only searches; leaving the field with text that
 * isn't a title puts the last chosen one back. Same list as the app's profile.
 */
const JobTitlePicker: React.FC<Props> = ({ id, name, value, onChange, lang, placeholder, pickFromList, noMatch, listLabel, style }) => {
  const [query, setQuery] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [warn, setWarn] = useState(false);
  const searching = query !== null && query.trim() !== '';
  const options = useMemo(
    () => (!open ? [] : searching ? suggestJobTitles(query as string, 60, lang) : allJobTitles(lang)),
    [open, searching, query, lang],
  );
  const listId = `${id}-list`;
  const listRef = useRef<HTMLUListElement>(null);

  // The highlighted title stays in view while the arrows move through a long list.
  useEffect(() => {
    if (!open || active < 0) return;
    const el = listRef.current?.children[active] as HTMLElement | undefined;
    el?.scrollIntoView?.({ block: 'nearest' });
  }, [open, active]);

  const choose = (title: string) => { onChange(title); setQuery(null); setOpen(false); setActive(-1); setWarn(false); };
  const settle = () => {
    if (query === null) return;
    const text = query.trim();
    if (!text) { onChange(''); setQuery(null); return; }
    const match = findJobTitle(text);
    if (match) { choose(lang === 'ar' ? match.ar : match.en); return; }
    setQuery(null);
    setWarn(true);
  };

  return (
    <div style={{ position: 'relative' }}>
      <input
        id={id} name={name} type="text" dir="auto" autoComplete="off"
        role="combobox" aria-autocomplete="list" aria-expanded={open} aria-controls={listId}
        aria-activedescendant={open && active >= 0 && active < options.length ? `${listId}-${active}` : undefined}
        aria-describedby={warn ? `${id}-warn` : undefined}
        placeholder={placeholder}
        value={query ?? value}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); setActive(e.target.value.trim() ? 0 : -1); setWarn(false); }}
        onFocus={(e) => { setOpen(true); e.target.select(); }}
        onClick={() => setOpen(true)}
        onBlur={() => { settle(); setOpen(false); setActive(-1); }}
        onKeyDown={(e) => {
          // A closed list (after Escape) opens again on the down arrow (sheet #206).
          if (e.key === 'ArrowDown' && !open) { e.preventDefault(); setOpen(true); setActive(0); }
          else if (e.key === 'ArrowDown' && options.length) { e.preventDefault(); setActive((i) => (i + 1) % options.length); }
          else if (e.key === 'ArrowUp' && options.length) { e.preventDefault(); setActive((i) => (i <= 0 ? options.length - 1 : i - 1)); }
          else if (e.key === 'Enter' && open) {
            e.preventDefault();
            if (active >= 0 && options[active]) choose(options[active]); else settle();
          } else if (e.key === 'Escape' && open) { e.preventDefault(); setQuery(null); setOpen(false); }
        }}
        // The arrow sits at the page's inline end, but the field is dir="auto"
        // (an empty one can resolve to left-to-right): room for the arrow is
        // kept on the page's side, and the Arabic placeholder starts on the
        // right, clear of it (sheet #228).
        style={{
          ...style, backgroundImage: 'none',
          ...(lang === 'ar' ? { paddingLeft: 32, textAlign: 'right' as const } : { paddingRight: 32 }),
        }}
      />
      <span aria-hidden="true" style={{ position: 'absolute', insetInlineEnd: 12, top: 21, transform: 'translateY(-50%)', color: 'var(--ink3)', fontSize: 11, pointerEvents: 'none' }}>▼</span>
      <ul ref={listRef} id={listId} role="listbox" aria-label={listLabel || placeholder} hidden={!open} style={open ? list : { display: 'none' }}>
        {options.map((title, i) => (
          <li
            key={title} id={`${listId}-${i}`} role="option" dir="auto" aria-selected={i === active}
            onMouseDown={(e) => e.preventDefault()} onClick={() => choose(title)} onMouseEnter={() => setActive(i)}
            style={{ ...opt(i === active), fontWeight: title === value ? 700 : 500 }}
          >
            {title}
          </li>
        ))}
        {open && searching && options.length === 0 && (
          <li role="presentation" style={{ padding: '10px 12px', fontSize: 13, color: 'var(--ink3)' }}>{noMatch}</li>
        )}
      </ul>
      {warn && <div id={`${id}-warn`} role="status" style={{ fontSize: 12, color: 'var(--danger)', marginTop: 4 }}>{pickFromList}</div>}
    </div>
  );
};

export default JobTitlePicker;
