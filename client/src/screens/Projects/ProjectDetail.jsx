import { useState } from "react";
import { useParams } from "react-router-dom";
import { Link } from "../../navigation";
import { ButtonLink, Eyebrow, TextLink, usePageMeta } from "../../ui/kit";
import Reveal from "../../ui/Reveal";
import { BrowserFrame, PhoneFrame, pub } from "../../ui/Media";
import ScreenSwitcher from "../../ui/ScreenSwitcher";
import NotFound from "../NotFound";
import { useCases, useGrace } from "./projectContent";
import { Chips, Img, useLightbox } from "./parts";
import "../Home/home.css";
import "./projects.css";

export default function ProjectDetail({ id: fixedId }) {
  const params = useParams();
  const { cases, caseById, fromApi } = useCases();
  const waiting = useGrace();
  const p = caseById[fixedId || params.id];
  if (!p) {
    // A project added in the admin arrives with the API response; wait briefly before a 404.
    if (!fromApi && waiting) return <main id="main" className="pjd pjd--loading page-top" aria-busy="true" />;
    return <NotFound />;
  }
  return <ProjectPage key={p.id} p={p} cases={cases} />;
}

function ProjectPage({ p, cases }) {
  usePageMeta(p.name, `${p.name} by AiMantra: ${p.tagline ? `${p.tagline} ` : ""}${p.overview}`.slice(0, 300));
  const at = Math.max(
    0,
    cases.findIndex((x) => x.id === p.id),
  );
  const next = cases.length > 1 ? cases[(at + 1) % cases.length] : null;
  const gallery = galleryFor(p);
  const { open, node } = useLightbox(gallery);

  return (
    <main id="main" className="pjd">
      {/* Hero */}
      <section className="pjd-hero page-top" aria-labelledby="pjd-title">
        <div className="pjx-hero__bg" aria-hidden="true" />
        <div className="wrap">
          <nav className="pjd-crumb enter" style={{ "--e": 0 }} aria-label="Breadcrumb">
            <Link to="/projects">Projects</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{p.name}</span>
          </nav>
          <div className="pjd-hero__grid">
            <div>
              <div className="enter" style={{ "--e": 0 }}>
                <Eyebrow index={String(at + 1).padStart(2, "0")}>{p.industry}</Eyebrow>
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
                <ButtonLink to="/contact" variant="ghost">
                  Start Your Project
                </ButtonLink>
              </div>
            </div>
            <dl className="pjd-facts enter" style={{ "--e": 2 }}>
              <div>
                <dt>Sector</dt>
                <dd>{p.sector}</dd>
              </div>
              <div>
                <dt>Type</dt>
                <dd>{p.type}</dd>
              </div>
              <div>
                <dt>AiMantra's contribution</dt>
                <dd>{p.services.join(", ")}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>
                  <span className="pjd-live" aria-hidden="true" />
                  Live at{" "}
                  <a href={p.url} target="_blank" rel="noopener noreferrer">
                    {p.host}
                  </a>
                </dd>
              </div>
              {p.note && (
                <div>
                  <dt>Note</dt>
                  <dd>{p.note}</dd>
                </div>
              )}
            </dl>
          </div>
          <div className="pjd-hero__media enter" style={{ "--e": 3 }}>
            {p.screens ? (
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
      </section>

      {/* Story */}
      <section className="section pjd-story" aria-label="Project story">
        <div className={`wrap${p.screens && p.phone ? " pjd-story--phone" : ""}`}>
          {p.screens && p.phone && (
            <Reveal className="pjd-story__phone">
              <PhoneFrame src={p.phone.src} alt={p.phone.alt} />
            </Reveal>
          )}
          {[
            ["Overview", p.overview],
            ["The challenge", p.challenge],
            ["Our approach", p.approach],
            ["The solution", p.solution],
          ]
            .filter(([, text]) => text)
            .map(([title, text], i) => (
              <Reveal key={title} className="pjd-chapter">
                <span className="pjd-chapter__num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h2 className="pjd-chapter__title">{title}</h2>
                <p className="pjd-chapter__text">{text}</p>
              </Reveal>
            ))}
          {p.privateNote && <p className="pjx-case__private pjd-private">{p.privateNote}</p>}
        </div>
      </section>

      {/* What we built */}
      {p.built.length > 0 && (
        <section className="section pjd-built" aria-labelledby="pjd-built-title">
          <div className="wrap">
            <div className="pjd-built__head">
              <Reveal>
                <Eyebrow>What we built</Eyebrow>
              </Reveal>
              <Reveal delay={1} as="h2" id="pjd-built-title" className="pjx-h2">
                Inside <em>{p.short || p.name}</em>
              </Reveal>
            </div>
            <ol className="pjd-built__list">
              {p.built.map((b, i) => (
                <Reveal as="li" key={b} delay={i % 3}>
                  <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  {b}
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Screens */}
      {(gallery.length > 0 || p.workflow) && (
        <section className="section pjd-screens" aria-labelledby="pjd-screens-title">
          <div className="wrap">
            <div className="pjd-built__head">
              <Reveal>
                <Eyebrow>Screens</Eyebrow>
              </Reveal>
              <Reveal delay={1} as="h2" id="pjd-screens-title" className="pjx-h2">
                Captured from <em>the live product.</em>
              </Reveal>
            </div>
            <ul className="pjd-gallery">
              {gallery.map((g, i) => (
                <Reveal as="li" key={g.src} delay={i % 2}>
                  <button type="button" className="pjd-shot" onClick={() => open(i)} aria-label={`Enlarge: ${g.label}`}>
                    <Img src={g.src} w={g.w} h={g.h} alt={g.alt} />
                  </button>
                  <span className="pjd-shot__label">{g.label}</span>
                </Reveal>
              ))}
            </ul>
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

      {(p.reel || p.preview) && <Motion p={p} />}

      {/* Tech + live link */}
      <section className="section pjd-tech" aria-labelledby="pjd-tech-title">
        <div className="wrap">
          <div className="pjd-tech__grid">
            {p.stack?.length > 0 && (
              <Reveal>
                <h2 id="pjd-tech-title" className="pjx-mini">
                  Front-end technology
                </h2>
                <Chips items={p.stack} className="pjx-chips--lg" />
                <p className="pjd-tech__note">Detected from the live site's public front-end code.</p>
              </Reveal>
            )}
            {p.url && (
              <Reveal delay={1} className="pjd-visit">
                <span className="pjx-mini">See it for yourself</span>
                <a className="pjd-visit__link" href={p.url} target="_blank" rel="noopener noreferrer">
                  {p.host}
                  <span aria-hidden="true">↗</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </Reveal>
            )}
          </div>
        </div>
      </section>

      {/* Next project */}
      <section className="pjd-next" aria-label="Next project">
        <div className="wrap">
          {next && (
            <Link className="pjd-next__card zoom" to={`/projects/${next.id}`}>
              <span className="pjd-next__copy">
                <span className="pjx-mini">Next project</span>
                <span className="pjd-next__name">{next.name}</span>
                <span className="pjd-next__ind">{next.industry}</span>
              </span>
              <span className="pjd-next__img">
                <Img src={next.hero.src} w={next.hero.w} h={next.hero.h} alt="" />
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
  const list = [...p.screens];
  if (p.extra) list.push(p.extra);
  return list;
}

/** Recorded footage, plus AyurMuni's interactive preview, loaded only on request. */
function Motion({ p }) {
  const [live, setLive] = useState(false);
  return (
    <section className="section pjd-motion tone-crimson" data-tone="dark" aria-labelledby="pjd-motion-title">
      <div className="wrap">
        <div className="pjd-built__head">
          <Reveal>
            <Eyebrow>Screen recording</Eyebrow>
          </Reveal>
          <Reveal delay={1} as="h2" id="pjd-motion-title" className="pjx-h2">
            See it <em>in motion.</em>
          </Reveal>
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
          ) : (
            <BrowserFrame url={p.host} video={p.reel.src} poster={p.reel.poster} src={p.reel.poster} alt={p.reel.alt} />
          )}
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
