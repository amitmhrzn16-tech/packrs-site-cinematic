import { Link } from 'react-router-dom';
import pages from '../../../content/pages.json';

// Pages Laravel serves as plain HTML, which the React router doesn't know.
const isServerPage = (href) => /^\/(delivery|online-business-delivery|ne|privacy-policy)(\/|$)/.test(href);

const linkClass = 'text-packrs-teal underline underline-offset-4 hover:text-white';

export function SmartLink({ href, children, ...rest }) {
  return isServerPage(href)
    ? <a href={href} {...rest}>{children}</a>
    : <Link to={href} {...rest}>{children}</Link>;
}

/** The written sections and questions of a page, from resources/content/pages.json. */
export default function PageSections({ path, className = '' }) {
  const { sections = [], faqs = [] } = pages[path] ?? {};
  if (!sections.length && !faqs.length) return null;

  return (
    <div className={`space-y-12 ${className}`}>
      {sections.map((s) => (
        <section key={s.h}>
          <h2 className="font-display text-2xl font-bold">{s.h}</h2>
          {s.p?.map((p) => <p key={p} className="mt-3 leading-relaxed text-white/70">{p}</p>)}
          {s.steps && (
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-white/70">
              {s.steps.map((i) => <li key={i}>{i}</li>)}
            </ol>
          )}
          {s.list && (
            <ul className="mt-4 list-disc space-y-2 pl-5 text-white/70">
              {s.list.map((i) => <li key={i}>{i}</li>)}
            </ul>
          )}
          {s.links && (
            <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
              {s.links.map((l) => <SmartLink key={l.href} href={l.href} className={linkClass}>{l.label}</SmartLink>)}
            </p>
          )}
        </section>
      ))}
      {faqs.length > 0 && (
        <section>
          <h2 className="font-display text-2xl font-bold">Common questions</h2>
          {faqs.map((f) => (
            <div key={f.q} className="mt-5">
              <h3 className="font-semibold">{f.q}</h3>
              <p className="mt-1 leading-relaxed text-white/70">{f.a}</p>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
