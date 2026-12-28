import { Link } from "../navigation";
import { Eyebrow, usePageMeta } from "../ui/kit";
import { useCmsSite, useSection } from "../data/cms";
import { LEGAL, fillTokens } from "../data/pages";
import "./pages.css";

/*
 * Privacy, Terms and Cookie pages. The copy lives in Admin -> Content -> Legal pages
 * (fallback: data/pages.js). {company} and {email} are filled in from Site & contact details.
 * Starter copy: have it reviewed by counsel before relying on it.
 */

const slug = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const ROUTES = { privacy: "/privacy", terms: "/terms", cookies: "/cookies" };

export default function Legal({ kind = "privacy" }) {
  const content = useSection("legal");
  const site = useCmsSite();
  const pages = (Array.isArray(content.pages) ? content.pages : LEGAL.pages).filter((p) => p && p.key);
  const page = pages.find((p) => p.key === kind);
  const sections = ((page && page.sections) || []).filter((s) => s && s.heading);
  const title = page ? page.title : "Page unavailable";
  usePageMeta(title, page ? `${page.title} for the AiMantra website.` : "This page is currently unavailable.", kind);
  if (!page) {
    return (
      <main id="main" className="legal page-top">
        <div className="wrap">
          <article className="legal__doc">
            <header className="legal__head">
              <h1 className="t-h1">Page unavailable</h1>
            </header>
            <Link to="/">Back to home</Link>
          </article>
        </div>
      </main>
    );
  }
  return (
    <main id="main" className="legal page-top">
      <div className="wrap legal__grid">
        <aside className="legal__side">
          <Eyebrow>{content.eyebrow || "Legal"}</Eyebrow>
          <nav aria-label="Legal pages" className="legal__nav">
            {pages
              .filter((p) => ROUTES[p.key])
              .map((p) => (
                <Link key={p.key} to={ROUTES[p.key]} aria-current={p.key === kind ? "page" : undefined}>
                  {p.title}
                </Link>
              ))}
          </nav>
          <nav aria-label="On this page" className="legal__toc">
            <p>{content.tocLabel || "On this page"}</p>
            {sections.map(({ heading }) => (
              <a key={heading} href={`#${slug(heading)}`}>
                {heading}
              </a>
            ))}
          </nav>
        </aside>
        <article className="legal__doc">
          <header className="legal__head">
            <h1 className="t-h1">{page.title}</h1>
            <p className="legal__date">
              {content.updatedLabel || "Last updated:"} {content.updated || new Date().getFullYear()}
            </p>
          </header>
          {sections.map(({ heading, text }, i) => (
            <section key={heading} id={slug(heading)} className="legal__sec">
              <span className="legal__n">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h2>{heading}</h2>
                <p>{fillTokens(text, site)}</p>
              </div>
            </section>
          ))}
        </article>
      </div>
    </main>
  );
}
