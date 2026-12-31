import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Maximize2 } from "lucide-react";
import { Link } from "../../navigation";
import { ButtonLink, Eyebrow, TextLink, usePageMeta } from "../../ui/kit";
import Reveal from "../../ui/Reveal";
import { BrowserFrame, PhoneFrame, pub } from "../../ui/Media";
import ScreenSwitcher from "../../ui/ScreenSwitcher";
import NotFound from "../NotFound";
import { useCases, useGrace } from "./projectContent";
import { Img, useLightbox, useScrollVar } from "./parts";
import { trackCta, trackProjectView } from "../../analytics/tracker";
import { ProjectDetailSkeleton } from "../../ui/Skeleton";
import "../Home/home.css";
import "./projects.css";
import "./projectDetail.css";

export default function ProjectDetail({ id: fixedId }) {
  const params = useParams();
  const { cases, caseById, fromApi } = useCases();
  const waiting = useGrace();
  const p = caseById[fixedId || params.id];
  if (!p) {
    // A project added in the admin arrives with the API response; wait briefly before a 404.
    if (!fromApi && waiting) return <ProjectDetailSkeleton />;
    return <NotFound />;
  }
  return <ProjectPage key={p.id} p={p} cases={cases} />;
}

/** The id of the chapter currently crossing the middle of the viewport (drives the sticky rail). */
function useActiveChapter(ids) {
  const key = ids.join("|");
  const [active, setActive] = useState(ids[0] || "");
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return undefined;
    const els = key
      .split("|")
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (!els.length) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-30% 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [key]);
  return active;
}

function renderHost(host) {
  if (!host) return null;
  const parts = String(host).split(".");
  return parts.map((part, idx) => (
    <span key={`${part}-${idx}`}>
      {idx > 0 && (
        <>
          .<wbr />
        </>
      )}
      {part}
    </span>
  ));
}

function ProjectPage({ p, cases }) {
  const navigate = useNavigate();
  const location = useLocation();
  const fromFlip = Boolean(location.state?.fromFlip);
  const [flipping, setFlipping] = useState(false);
  const flipTimer = useRef(null);
  usePageMeta(p.name, `${p.name} by AiMantra: ${p.tagline ? `${p.tagline} ` : ""}${p.overview}`.slice(0, 300));
  const heroRef = useRef(null);
  useScrollVar(heroRef, { name: "--p", mode: "leave" });
  useEffect(() => {
    trackProjectView(p.id, p.name);
    setFlipping(false);
    return () => {
      if (flipTimer.current) window.clearTimeout(flipTimer.current);
    };
  }, [p.id, p.name]);

  const at = Math.max(
    0,
    cases.findIndex((x) => x.id === p.id),
  );
  const next = cases.length > 1 ? cases[(at + 1) % cases.length] : null;
  const gallery = galleryFor(p);
  const { open, node } = useLightbox(gallery);

  const chapters = useMemo(
    () =>
      [
        ["overview", "Overview", p.overview],
        ["challenge", "The challenge", p.challenge],
        ["approach", "Our approach", p.approach],
        ["solution", "The solution", p.solution],
      ]
        .filter(([, , text]) => text)
        .map(([key, title, text]) => ({ key, title, text, id: `pjd-${key}` })),
    [p.overview, p.challenge, p.approach, p.solution],
  );
  const active = useActiveChapter(chapters.map((c) => c.id));
  const phoneInGallery = Boolean(p.screens?.length && p.phone);
  const index = String(at + 1).padStart(2, "0");

  return (
    <main id="main" className="pjd">
      {/* Hero */}
      <section ref={heroRef} className="pjd-hero page-top" aria-labelledby="pjd-title">
        <div className="pjx-hero__bg" aria-hidden="true" />
        <div className="pjd-hero__glow" aria-hidden="true" />
        <div className="wrap">
          <nav className="pjd-crumb enter" style={{ "--e": 0 }} aria-label="Breadcrumb">
            <Link to="/projects" className="pjd-crumb__back">
              <ArrowLeft size={14} aria-hidden="true" />
              All projects
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{p.name}</span>
          </nav>

          <div className="pjd-hero__grid">
            <div className="pjd-hero__copy">
              <div className="enter" style={{ "--e": 0 }}>
                <Eyebrow index={index}>{p.industry}</Eyebrow>
              </div>
              <h1 id="pjd-title" className="pjd-hero__title">
                <span className="line-mask">
                  <span style={{ "--l": 0 }}>{p.name}</span>
                </span>
              </h1>
              {p.tagline && (
                <p className="pjd-hero__tag enter" style={{ "--e": 1 }}>
                  {p.tagline}
                </p>
              )}
              <div className="pjd-hero__ctas enter" style={{ "--e": 2 }}>
                {p.url && <ButtonLink href={p.url}>Visit live site</ButtonLink>}
                <ButtonLink to="/contact" variant="ghost" onClick={() => trackCta("Start your project", "project_hero")}>
                  Start your project
                </ButtonLink>
              </div>
            </div>

            <aside className="pjd-card enter" style={{ "--e": 2 }} aria-label="Project facts">
              <div className="pjd-card__status">
                <span className="pjd-live" aria-hidden="true" />
                <span>Live in production</span>
                {p.url && (
                  <a href={p.url} target="_blank" rel="noopener noreferrer">
                    {renderHost(p.host)}
                    <ArrowUpRight size={13} aria-hidden="true" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
              </div>
              <dl>
                {p.sector && (
                  <div>
                    <dt>Sector</dt>
                    <dd>{p.sector}</dd>
                  </div>
                )}
                {p.type && (
                  <div>
                    <dt>Type</dt>
                    <dd>{p.type}</dd>
                  </div>
                )}
                {p.services?.length > 0 && (
                  <div>
                    <dt>AiMantra's contribution</dt>
                    <dd>
                      <ul className="pjd-tags">
                        {p.services.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                )}
              </dl>
            </aside>
          </div>

          <div className="pjd-hero__media enter" style={{ "--e": 3 }}>
            <div className={`pjd-hero__lift${fromFlip ? " is-flip-arrive" : ""}`}>
              {p.screens?.length ? (
                <ScreenSwitcher
                  url={p.host}
                  screens={p.screens}
                  ratio={p.screensRatio || `${p.screens[0].w} / ${p.screens[0].h}`}
                  label={`${p.name} screens`}
                />
              ) : (
                <div className={`pjd-hero__stage${p.phone ? " has-phone" : ""}`}>
                  <BrowserFrame url={p.host} src={p.hero.src} alt={p.alt} light eager />
                  {p.phone && <PhoneFrame src={p.phone.src} alt={p.phone.alt} className="pjd-hero__phone" eager />}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Story */}
      {chapters.length > 0 && (
        <section className="section pjd-story" aria-label="Project story">
          <div className="wrap pjd-story__grid">
            <aside className="pjd-rail" aria-label="Case study sections">
              <div className="pjd-rail__inner">
                <span className="pjx-mini">Case study</span>
                <p className="pjd-rail__name">{p.name}</p>
                <ol>
                  {chapters.map((c, i) => (
                    <li key={c.id}>
                      <a href={`#${c.id}`} className={active === c.id ? "is-active" : undefined} aria-current={active === c.id ? "location" : undefined}>
                        <b>{String(i + 1).padStart(2, "0")}</b>
                        {c.title}
                      </a>
                    </li>
                  ))}
                </ol>
                {p.url && (
                  <a className="pjd-rail__visit" href={p.url} target="_blank" rel="noopener noreferrer">
                    <span>
                      Visit {renderHost(p.host)}
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
              </div>
            </aside>

            <div className="pjd-chapters">
              {chapters.map((c, i) => (
                <Reveal
                  as="article"
                  key={c.id}
                  id={c.id}
                  className={`pjd-chapter${i === 0 ? " is-lead" : ""}`}
                >
                  <header className="pjd-chapter__head">
                    <span className="pjd-chapter__num" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h2 className="pjd-chapter__title">{c.title}</h2>
                  </header>
                  <p className="pjd-chapter__text">{c.text}</p>
                </Reveal>
              ))}
              {p.privateNote && <p className="pjx-case__private pjd-private">{p.privateNote}</p>}
            </div>
          </div>
        </section>
      )}

      {/* What we built */}
      {p.built.length > 0 && (
        <section className="section pjd-built" aria-labelledby="pjd-built-title">
          <div className="wrap">
            <div className="pjd-head">
              <div className="pjd-head__title">
                <Reveal>
                  <Eyebrow>What we built</Eyebrow>
                </Reveal>
                <Reveal delay={1} as="h2" id="pjd-built-title" className="pjx-h2">
                  Inside <em>{p.short || p.name}</em>
                </Reveal>
              </div>
              <Reveal delay={2} as="p" className="pjd-head__aside">
                <b>{String(p.built.length).padStart(2, "0")}</b>
                {p.built.length === 1 ? "capability" : "capabilities"}
              </Reveal>
            </div>
            <ol className="pjd-built__list">
              {p.built.map((b, i) => (
                <Reveal as="li" key={b} delay={i % 3} className="pjd-built__item card-fx">
                  <span className="pjd-built__n">{String(i + 1).padStart(2, "0")}</span>
                  <span className="pjd-built__t">{b}</span>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {(p.reel || p.preview) && <Motion p={p} />}

      {/* Screens */}
      {(gallery.length > 0 || p.workflow) && (
        <section className="section pjd-screens" aria-labelledby="pjd-screens-title">
          <div className="wrap">
            <div className="pjd-head">
              <div className="pjd-head__title">
                <Reveal>
                  <Eyebrow>Screens</Eyebrow>
                </Reveal>
                <Reveal delay={1} as="h2" id="pjd-screens-title" className="pjx-h2">
                  Captured from <em>the live product.</em>
                </Reveal>
              </div>
              {gallery.length > 0 && (
                <Reveal delay={2} as="p" className="pjd-head__aside">
                  Select any screen to enlarge it.
                </Reveal>
              )}
            </div>

            <div className={`pjd-screens__grid${phoneInGallery ? " has-phone" : ""}${phoneInGallery && gallery.length <= 2 ? " has-stacked" : ""}`}>
              {gallery.length > 0 && (
                <ul className={`pjd-gallery${phoneInGallery && gallery.length <= 2 ? " is-stacked" : ""}`}>
                  {gallery.map((g, i) => (
                    <Reveal as="li" key={g.src} delay={i % 2} className={i === 0 && gallery.length > 2 ? "is-wide" : undefined}>
                      <button type="button" className="pjd-shot" onClick={() => open(i)} aria-label={`Enlarge: ${g.label}`}>
                        <span className="pjd-shot__bar" aria-hidden="true">
                          <span className="pjd-shot__dots">
                            <i />
                            <i />
                            <i />
                          </span>
                          <em>{g.label}</em>
                        </span>
                        <span className="pjd-shot__media">
                          <Img src={g.src} w={g.w} h={g.h} alt={g.alt} />
                        </span>
                        <span className="pjd-shot__zoom" aria-hidden="true">
                          <Maximize2 size={14} />
                          Enlarge
                        </span>
                      </button>
                    </Reveal>
                  ))}
                </ul>
              )}
              {phoneInGallery && (
                <Reveal className="pjd-phone" delay={1}>
                  <div className="pjd-phone__stage">
                    <PhoneFrame src={p.phone.src} alt={p.phone.alt} />
                  </div>
                  <span className="pjd-phone__label">On a phone</span>
                </Reveal>
              )}
            </div>

            {p.workflow && (
              <Reveal className="pjd-flow">
                <span className="pjx-mini">Workflow</span>
                <Img src={p.workflow.src} w={p.workflow.w} h={p.workflow.h} alt={p.workflow.alt} />
              </Reveal>
            )}
          </div>
          {node}
        </section>
      )}

      {/* Live link + CTA */}
      <section className="section pjd-final tone-deep grain" data-tone="dark" aria-labelledby="pjd-final-title">
        <div className="pjd-final__glow" aria-hidden="true" />
        <div className="wrap pjd-final__inner">
          <div className="pjd-final__copy">
            <Reveal>
              <Eyebrow>Your turn</Eyebrow>
            </Reveal>
            <Reveal delay={1} as="h2" id="pjd-final-title" className="pjd-final__title">
              Have something like <em>{p.short || p.name}</em> in mind?
            </Reveal>
            <Reveal delay={2} className="pjd-final__ctas">
              <ButtonLink to="/contact" onClick={() => trackCta("Start your project", "project_footer")}>
                Start your project
              </ButtonLink>
              <ButtonLink to="/projects" variant="ghost">
                All projects
              </ButtonLink>
            </Reveal>
          </div>

          {p.url && (
            <div className="pjd-final__side">
              <Reveal delay={1} as="a" className="pjd-visit" href={p.url} target="_blank" rel="noopener noreferrer">
                <span className="pjd-visit__text">
                  <span className="pjx-mini">See it for yourself</span>
                  <span className="pjd-visit__host">{renderHost(p.host)}</span>
                </span>
                <span className="pjd-visit__go" aria-hidden="true">
                  <ArrowUpRight size={20} />
                </span>
                <span className="sr-only"> (opens in a new tab)</span>
              </Reveal>
            </div>
          )}
        </div>
      </section>

      {/* Next project */}
      <section className="pjd-next" aria-label="Next project">
        <div className="wrap">
          {next && (
            <Link
              className={`pjd-next__card${flipping ? " is-flipping" : ""}`}
              to={`/projects/${next.id}`}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0 || flipping) return;
                e.preventDefault();
                setFlipping(true);
                if (flipTimer.current) window.clearTimeout(flipTimer.current);
                flipTimer.current = window.setTimeout(() => {
                  navigate(`/projects/${next.id}`, { state: { fromFlip: true } });
                }, 420);
              }}
            >
              <span className="pjd-next__copy">
                <span className="pjx-mini">Next project</span>
                <span className="pjd-next__name">{next.name}</span>
                <span className="pjd-next__ind">{next.industry}</span>
                <span className="pjd-next__go" aria-hidden="true">
                  <ArrowUpRight size={20} />
                </span>
              </span>
              <span className="pjd-next__img">
                <span className="pjd-next__frame">
                  <span className="pjd-next__bar" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className="pjd-next__media">
                    <Img src={next.hero.src} w={next.hero.w} h={next.hero.h} alt="" />
                  </span>
                </span>
              </span>
            </Link>
          )}
          <p className="pjd-next__all">
            <TextLink to="/projects" muted>
              All projects
            </TextLink>
          </p>
        </div>
      </section>
    </main>
  );
}

function galleryFor(p) {
  // The hero already shows the main screen, so the gallery starts with the rest.
  if (p.gallery) return p.gallery.filter((g) => g.src !== p.hero.src && g.src !== p.workflow?.src);
  const list = [...(p.screens || [])];
  if (p.extra) list.push(p.extra);
  return list;
}

/** Recorded footage, plus AyurMuni's interactive preview, loaded only on request. */
function Motion({ p }) {
  const [live, setLive] = useState(false);
  return (
    <section className="section pjd-motion tone-crimson grain" data-tone="dark" aria-labelledby="pjd-motion-title">
      <div className="pjd-motion__glow" aria-hidden="true" />
      <div className="wrap pjd-motion__inner">
        <div className="pjd-head">
          <div className="pjd-head__title">
            <Reveal>
              <Eyebrow>Screen recording</Eyebrow>
            </Reveal>
            <Reveal delay={1} as="h2" id="pjd-motion-title" className="pjx-h2">
              See it <em>in motion.</em>
            </Reveal>
          </div>
        </div>
        <Reveal mask className="pjd-motion__frame">
          {live ? (
            <figure className="frame frame--light" style={{ margin: 0 }}>
              <div className="frame__bar" aria-hidden="true">
                <span className="frame__dots">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="frame__url">{p.host} · interactive preview</span>
                <span style={{ width: 39 }} />
              </div>
              <iframe
                className="pjd-motion__iframe"
                src={pub(p.preview)}
                title={`${p.name} interactive preview`}
                referrerPolicy="no-referrer"
              />
            </figure>
          ) : p.reel ? (
            <BrowserFrame url={p.host} video={p.reel.src} poster={p.reel.poster} src={p.reel.poster} alt={p.reel.alt} />
          ) : null}
        </Reveal>
        {p.preview && (
          <div className="pjd-motion__bar">
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setLive((v) => !v)} aria-pressed={live}>
              {live ? "Back to the recording" : "Try the interactive preview"}
            </button>
            <span>A working copy of the AyurMuni home page that you can scroll and click inside the frame.</span>
          </div>
        )}
      </div>
    </section>
  );
}
