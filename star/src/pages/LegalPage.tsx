import { Link } from '../i18n/links';
import { useLang } from '../i18n/lang';
import { LEGAL, type LegalDocKey } from '../i18n/legalText';
import { Shell, Eyebrow, usePageMeta } from '../design/ui';

/**
 * Emails and web addresses inside Arabic text are isolated left-to-right:
 * otherwise the sentence's full stop jumped to the front (".support@nagm.io")
 * (sheet #216). Subdomains too: app.nagm.io (sheet #235).
 */
const LTR_RUN = /([\w.+-]+@[\w-]+(?:\.[\w-]+)+|(?:https?:\/\/)?(?:[\w-]+\.)*nagm\.io(?:\/[\w/-]*)?)/g;
function withLtrRuns(text: string) {
  return text.split(LTR_RUN).map((part, i) => (i % 2 === 1 ? <bdi key={i} dir="ltr">{part}</bdi> : part));
}

/** /terms, /privacy and /refund: one reading column, a contents list, the other documents one click away. */
export default function LegalPage({ doc }: { doc: LegalDocKey }) {
  const lang = useLang();
  const d = LEGAL[doc][lang];
  const others = (['terms', 'privacy', 'refund'] as const).filter((k) => k !== doc);
  const ar = lang === 'ar';
  usePageMeta(`/${doc}`);

  return (
    <Shell>
      <section className="ns-hero" style={{ paddingBottom: 24 }}>
        <div className="ns-container" style={{ maxWidth: 820 }}>
          <Eyebrow>{ar ? 'قانوني' : 'Legal'}</Eyebrow>
          <h1 className="ns-h1" style={{ marginBottom: 12 }}>{d.title}</h1>
          <p className="ns-lede" style={{ maxWidth: '68ch', marginTop: 18 }}>{withLtrRuns(d.intro)}</p>
        </div>
      </section>

      <div className="ns-container" style={{ maxWidth: 820, paddingBottom: 72 }}>
        <nav aria-label={ar ? 'المحتويات' : 'Contents'} className="ns-card" style={{ padding: '16px 20px', marginBottom: 32 }}>
          <ol style={{ margin: 0, paddingInlineStart: 0, listStyle: 'none', display: 'grid', gap: 6, gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
            {d.sections.map((s) => (
              <li key={s.id}><a href={`#${s.id}`} style={{ color: 'var(--brandInk)', textDecoration: 'none', fontSize: 14 }}>{s.title}</a></li>
            ))}
          </ol>
        </nav>

        <article style={{ display: 'grid', gap: 28 }}>
          {d.sections.map((s) => (
            <section key={s.id} id={s.id} style={{ scrollMarginTop: 96 }}>
              <h2 style={{ fontSize: 20, margin: '0 0 10px', color: 'var(--ink)' }}>{s.title}</h2>
              {s.body.map((p) => <p key={p} className="ns-body" style={{ margin: '0 0 10px', maxWidth: '72ch' }}>{withLtrRuns(p)}</p>)}
              {s.list && (
                <ul className="ns-body" style={{ margin: 0, paddingInlineStart: 22, display: 'grid', gap: 6, maxWidth: '72ch' }}>
                  {s.list.map((li) => <li key={li}>{withLtrRuns(li)}</li>)}
                </ul>
              )}
            </section>
          ))}
        </article>

        <p className="ns-body" style={{ marginTop: 40, color: 'var(--ink3)' }}>
          {ar ? 'اقرأ أيضاً: ' : 'See also: '}
          {others.map((o, i) => (
            <span key={o}>
              {i > 0 && ' · '}
              <Link to={`/${o}`} style={{ color: 'var(--brandInk)', fontWeight: 600 }}>{LEGAL[o][lang].title}</Link>
            </span>
          ))}
        </p>
      </div>
    </Shell>
  );
}
