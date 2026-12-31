import { useRef, useState } from "react";
import { Link } from "../../navigation";
import { ButtonLink, Eyebrow, TextLink, usePageMeta } from "../../ui/kit";
import { trackCta } from "../../analytics/tracker";
import Reveal from "../../ui/Reveal";
import { BrowserFrame, PhoneFrame } from "../../ui/Media";
import ScreenSwitcher from "../../ui/ScreenSwitcher";
import { useCases } from "./projectContent";
import { useSection } from "../../data/content";
import { PROJECTS_PAGE } from "../../data/pages";
import { BuiltReveal, Chips, Img, useLightbox, useScrollVar } from "./parts";
import "../Home/home.css";
import "./projects.css";

const DESCRIPTION =
  "AiMantra's work: AyurMuni, the Business Development Portal, HRMS, the DPR Portal, the PMS Portal and Consult AI. Live products designed and built by our team, shown with real screens.";

const LAYOUTS = { feature: FeatureCase, wide: WideCase, compact: CompactCase, split: SplitCase, stage: StageCase };
/** Projects page copy from Admin -> Content -> Projects page, with the bundled copy filling any gap. */
function useProjectsPage() {
  const c = useSection("projectsPage");
  const D = PROJECTS_PAGE;
  const ind = { ...D.industries, ...(c.industries || {}) };
  if (!Array.isArray(ind.items)) ind.items = D.industries.items;
  return {
    hero: { ...D.hero, ...(c.hero || {}) },
    work: { ...D.work, ...(c.work || {}) },
    labels: { ...D.labels, ...(c.labels || {}) },
    industries: ind,
  };
}

export default function ProjectsPage() {
  usePageMeta("Projects", DESCRIPTION, "projects");
  const { cases, caseById } = useCases();
  const { work } = useProjectsPage();
  const workTitle = work.titleSuffix ? `${work.titleSuffix[0].toUpperCase()}${work.titleSuffix.slice(1)}` : "Products,";
  return (
    <main id="main" className="pjx">
      <Hero cases={cases} />
      <section className="pjx-work" id="work" aria-labelledby="pjx-work-title">
        <div className="wrap pjx-work__head">
          <Reveal>
            <Eyebrow>{work.eyebrow}</Eyebrow>
          </Reveal>
          <Reveal delay={1} as="h2" id="pjx-work-title" className="pjx-h2">
            {workTitle} <em>{work.titleAccent}</em>
          </Reveal>
          <Reveal delay={2} as="p" className="pjx-work__aside">
            {work.aside}
          </Reveal>
        </div>
        {cases.map((p, i) => {
          const Layout = LAYOUTS[p.layout] || CompactCase;
          return <Layout key={p.id} p={p} n={String(i + 1).padStart(2, "0")} reverse={i % 2 === 1} />;
        })}
      </section>
      <Industries caseById={caseById} />
    </main>
  );
}

/* ---------- Hero: headline + an expanding strip of the six live products ---------- */
function Hero({ cases }) {
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  const { hero: h } = useProjectsPage();
  useScrollVar(ref, { mode: "leave" });
  return (
    <section ref={ref} className="pjx-hero page-top" aria-labelledby="pjx-title">
      <div className="pjx-hero__bg" aria-hidden="true">
        <svg className="pjx-hero__lines" viewBox="0 0 1440 760" preserveAspectRatio="none">
          <path className="pjx-draw" d="M-10 610 C 300 600, 420 330, 760 320 S 1180 150, 1450 120" stroke="var(--crimson-500)" />
          <path
            className="pjx-draw pjx-draw--2"
            d="M-10 660 C 340 650, 480 400, 800 390 S 1200 240, 1450 220"
            stroke="var(--blue-500)"
          />
        </svg>
      </div>
      <div className="wrap pjx-hero__copy">
        <div className="enter" style={{ "--e": 0 }}>
          <Eyebrow>{h.eyebrow}</Eyebrow>
        </div>
        <h1 id="pjx-title" className="pjx-hero__title">
          <span className="line-mask">
            <span style={{ "--l": 0 }}>{h.titleLine1}</span>
          </span>
          <span className="line-mask">
            <span style={{ "--l": 1 }}>
              <em>{h.titleAccent}</em>
            </span>
          </span>
        </h1>
        <div className="pjx-hero__side enter" style={{ "--e": 2 }}>
          <p className="pjx-hero__lead">
            {h.lead}
          </p>
          <div className="pjx-hero__ctas">
            <ButtonLink to={h.ctaTo || "/contact"} onClick={() => trackCta(h.ctaLabel || "Projects CTA", "projects_hero")}>
              {h.ctaLabel}
            </ButtonLink>
            <a className="btn btn--ghost" href="#work">
              {h.secondaryLabel}
              <span className="pjx-down" aria-hidden="true">
                ↓
              </span>
            </a>
          </div>
        </div>
      </div>

      <div className="pjx-strip-wrap">
        <ul className="pjx-strip" aria-label="Featured projects">
          {cases.map((p, i) => (
            <li
              key={p.id}
              className={`pjx-strip__item${i === active ? " is-active" : ""}`}
              style={{ "--i": i }}
              onMouseEnter={() => setActive(i)}
            >
              <a
                href={`#case-${p.id}`}
                onFocus={() => setActive(i)}
                aria-label={`${p.name}${p.industry ? `, ${p.industry}` : ""}: jump to project`}
              >
                <Img src={p.hero.src} w={p.hero.w} h={p.hero.h} eager={i < 2} />
                <span className="pjx-strip__shade" aria-hidden="true" />
                <span className="pjx-strip__meta" aria-hidden="true">
                  <b>{String(i + 1).padStart(2, "0")}</b>
                  <span className="pjx-strip__name">{p.short || p.name}</span>
                  {p.industry && <span className="pjx-strip__ind">{p.industry}</span>}
                </span>
              </a>
            </li>
          ))}
        </ul>
        <p className="pjx-strip__hint" aria-hidden="true">
          <span /> {h.stripHint}
        </p>
      </div>
    </section>
  );
}

/* ---------- Shared text block for a case ---------- */
function CaseText({ p, n, titleId, dark = false }) {
  const { labels: L } = useProjectsPage();
  return (
    <div className={`pjx-case__text${dark ? " is-dark" : ""}`}>
      <p className="pjx-case__kicker">
        <span className="pjx-num">{n}</span>
        <span>{p.industry}</span>
      </p>
      <h3 id={titleId} className="pjx-case__name">
        {p.name}
      </h3>
      {p.tagline && <p className="pjx-case__tag">{p.tagline}</p>}
      <p className="pjx-case__desc">{p.card || p.overview}</p>
      {p.note && <p className="pjx-case__note">{p.note}</p>}
      {p.services.length > 0 && (
        <div className="pjx-case__contrib">
          <span className="pjx-mini">{L.contribution}</span>
          <Chips items={p.services} />
        </div>
      )}
      {p.built.length > 0 && <BuiltReveal items={p.built} />}
      <div className="pjx-case__ctas">
        <ButtonLink to={`/projects/${p.id}`} size="sm">
          {L.viewProject}
        </ButtonLink>
        {p.url && <TextLink href={p.url}>{p.host || "Live site"}</TextLink>}
      </div>
    </div>
  );
}

/** Screenshot that is itself a link to the project page, with a hover/focus "View project" reveal. */
function MediaLink({ p, children, className = "" }) {
  return (
    <Link to={`/projects/${p.id}`} className={`pjx-medialink ${className}`.trim()} aria-label={`View the ${p.name} project`}>
      {children}
      <span className="pjx-medialink__pill" aria-hidden="true">
        View project <span>→</span>
      </span>
    </Link>
  );
}

/* 01: text left, layered desktop + phone, three real "peek" crops */
function FeatureCase({ p, n, reverse = false }) {
  const { open, node } = useLightbox(p.peeks);
  const titleId = `case-${p.id}-title`;
  return (
    <article id={`case-${p.id}`} className={`pjx-case pjx-case--feature${reverse ? " pjx-case--rev" : ""}`} aria-labelledby={titleId}>
      <div className="wrap pjx-feature">
        <Reveal className="pjx-feature__text">
          <CaseText p={p} n={n} titleId={titleId} />
        </Reveal>
        <div className="pjx-feature__media">
          <Reveal mask className="pjx-feature__desk">
            <MediaLink p={p} className="zoom">
              <BrowserFrame url={p.host} src={p.hero.src} alt={p.alt} light />
            </MediaLink>
          </Reveal>
          {p.phone?.src && (
            <Reveal delay={2} className="pjx-feature__phone">
              <PhoneFrame src={p.phone.src} alt={p.phone.alt} />
            </Reveal>
          )}
          <ul className="pjx-peeks" aria-label={`More ${p.name} screens`}>
            {p.peeks.map((k, i) => (
              <Reveal as="li" key={k.src} delay={i + 1}>
                <button type="button" className="pjx-peek" onClick={() => open(i)}>
                  <Img src={k.src} w={k.w} h={k.h} alt={k.alt} />
                  <span>{k.label}</span>
                </button>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
      {node}
    </article>
  );
}

/* 02: header row, full-width switcher, footer row */
function WideCase({ p, n }) {
  const { labels: L } = useProjectsPage();
  const titleId = `case-${p.id}-title`;
  return (
    <article id={`case-${p.id}`} className="pjx-case pjx-case--wide" aria-labelledby={titleId}>
      <div className="wrap">
        <div className="pjx-wide__head">
          <Reveal>
            <p className="pjx-case__kicker">
              <span className="pjx-num">{n}</span>
              <span>{p.industry}</span>
            </p>
            <h3 id={titleId} className="pjx-case__name">
              {p.name}
            </h3>
          </Reveal>
          <Reveal delay={1}>
            <p className="pjx-case__tag">{p.tagline}</p>
            <p className="pjx-case__desc">{p.card || p.overview}</p>
          </Reveal>
        </div>
        <Reveal mask className="pjx-wide__media">
          {p.screens?.length ? (
            <ScreenSwitcher
              url={p.host}
              screens={p.screens}
              ratio={p.screensRatio || `${p.screens[0].w} / ${p.screens[0].h}`}
              label={`${p.name} screens`}
            />
          ) : (
            <BrowserFrame url={p.host} src={p.hero.src} alt={p.alt} light />
          )}
        </Reveal>
        <Reveal className="pjx-wide__foot">
          <div className="pjx-case__contrib">
            <span className="pjx-mini">{L.contribution}</span>
            <Chips items={p.services} />
          </div>
          <BuiltReveal items={p.built} />
          <div className="pjx-case__ctas">
            <ButtonLink to={`/projects/${p.id}`} size="sm">
              {L.viewProject}
            </ButtonLink>
            <TextLink href={p.url}>{p.host}</TextLink>
          </div>
        </Reveal>
      </div>
    </article>
  );
}

/* 02 & 03: copy left/right alternating, live screen switcher opposite */
function CompactCase({ p, n, reverse = false }) {
  const titleId = `case-${p.id}-title`;
  return (
    <article id={`case-${p.id}`} className={`pjx-case pjx-case--compact${reverse ? " pjx-case--rev" : ""}`} aria-labelledby={titleId}>
      <div className="wrap">
        <div className="pjx-compact">
          <Reveal className="pjx-compact__text">
            <CaseText p={p} n={n} titleId={titleId} />
            {p.privateNote && <p className="pjx-case__private">{p.privateNote}</p>}
          </Reveal>
          <div className="pjx-compact__media">
            <Reveal mask className="pjx-compact__desk">
              {p.screens?.length ? (
                <ScreenSwitcher
                  url={p.host}
                  screens={p.screens}
                  ratio={p.screensRatio || `${p.screens[0].w} / ${p.screens[0].h}`}
                  label={`${p.name} screens`}
                />
              ) : (
                <MediaLink p={p} className="zoom">
                  <BrowserFrame url={p.host} src={p.hero.src} alt={p.alt} light />
                </MediaLink>
              )}
            </Reveal>
          </div>
        </div>
      </div>
    </article>
  );
}

/* 04: alternating copy + switcher */
function SplitCase({ p, n, reverse = false }) {
  const titleId = `case-${p.id}-title`;
  return (
    <article id={`case-${p.id}`} className={`pjx-case pjx-case--split${reverse ? " pjx-case--rev" : ""}`} aria-labelledby={titleId}>
      <div className="wrap pjx-split">
        <Reveal mask className="pjx-split__media">
          {p.screens?.length ? (
            <ScreenSwitcher
              url={p.host}
              screens={p.screens}
              ratio={p.screensRatio || `${p.screens[0].w} / ${p.screens[0].h}`}
              label={`${p.name} screens`}
            />
          ) : (
            <MediaLink p={p} className="zoom">
              <BrowserFrame url={p.host} src={p.hero.src} alt={p.alt} light />
            </MediaLink>
          )}
        </Reveal>
        <Reveal delay={1} className="pjx-split__text">
          <CaseText p={p} n={n} titleId={titleId} />
        </Reveal>
      </div>
    </article>
  );
}

/* 05: light stage matching 01–04, recorded footage + workflow */
function StageCase({ p, n, reverse = false }) {
  const { labels: L } = useProjectsPage();
  const titleId = `case-${p.id}-title`;
  return (
    <article id={`case-${p.id}`} className={`pjx-case pjx-case--stage${reverse ? " pjx-case--rev" : ""}`} aria-labelledby={titleId}>
      <div className="wrap pjx-stage">
        <Reveal className="pjx-stage__text">
          <CaseText p={p} n={n} titleId={titleId} />
        </Reveal>
        <div className="pjx-stage__media">
          <div className="pjx-stage__visual">
            <Reveal mask className="pjx-stage__desk">
              {p.reel?.src ? (
                <BrowserFrame url={p.host} video={p.reel.src} poster={p.reel.poster} src={p.reel.poster} alt={p.reel.alt} light />
              ) : (
                <BrowserFrame url={p.host} src={p.hero.src} alt={p.alt} light />
              )}
            </Reveal>
            {p.phone && (
              <Reveal delay={2} className="pjx-stage__phone">
                <PhoneFrame src={p.phone.src} alt={p.phone.alt} />
              </Reveal>
            )}
          </div>
          <Reveal delay={2} className="pjx-stage__flow">
            <span className="pjx-mini">{L.workflow}</span>
            <ol className="pjx-steps">
              {p.steps.map((s, i) => (
                <li key={s} style={{ "--s": i }}>
                  <b>{String(i + 1).padStart(2, "0")}</b>
                  {s}
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </div>
    </article>
  );
}

/* ---------- Industries: an index with a live screen that follows the row ---------- */
function Industries({ caseById }) {
  const { industries: I } = useProjectsPage();
  return (
    <section className="section pjx-ind" aria-labelledby="pjx-ind-title">
      <div className="wrap pjx-ind__grid">
        <div className="pjx-ind__head">
          <Reveal>
            <Eyebrow>{I.eyebrow}</Eyebrow>
          </Reveal>
          <Reveal delay={1} as="h2" id="pjx-ind-title" className="pjx-h2">
            {I.titleLead} <em>{I.titleAccent}</em>
          </Reveal>
          <Reveal delay={2} as="p" className="pjx-ind__aside">
            {I.aside}
          </Reveal>
        </div>
        <ol className="pjx-ind__list">
          {I.items.map((ind, i) => {
            const ids = (Array.isArray(ind.ids) ? ind.ids : String(ind.ids || "").split(",")).map((x) => String(x).trim()).filter((id) => caseById[id]);
            const lead = caseById[ids[0]];
            if (!lead) return null;
            return (
              <Reveal as="li" key={ind.key || i} delay={i} className="pjx-ind__row">
                <span className="pjx-ind__num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="pjx-ind__body">
                  <h3 className="pjx-ind__name">{ind.name}</h3>
                  <p className="pjx-ind__line">{ind.line}</p>
                  <ul className="pjx-ind__links" aria-label={`${ind.name} projects`}>
                    {ids.map((id) => (
                      <li key={id}>
                        <Link to={`/projects/${id}`}>{caseById[id].short || caseById[id].name}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <span className="pjx-ind__peek" aria-hidden="true">
                  <Img src={lead.hero.src} w={lead.hero.w} h={lead.hero.h} />
                </span>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
