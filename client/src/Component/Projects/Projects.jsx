import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ButtonLink, Eyebrow, Arrow, usePageMeta } from "../../ui/kit";
import Reveal from "../../ui/Reveal";
import { scrollToElement } from "../../ui/observe";
import { BrowserFrame, pub } from "../../ui/Media";
import ScreenSwitcher from "../../ui/ScreenSwitcher";
import { CONCEPTS } from "../../data/work";
import { useCmsProjectMap } from "../../data/cms";
import "../../screens/Home/home.css";
import "./projects.css";

const DESCRIPTION =
  "AiMantra's work: AyurMuni, Consult AI, CIPL HRMS, the Business Development Portal and the DPR Portal. Real products, live in production.";
const PREVIEW_SRC = "/ayurmuni-preview/index.html";
const ALIASES = { "consult-ai": "consultai", "ayur-muni": "ayurmuni", "business-development": "bd", "bd-portal": "bd", "dpr-portal": "dpr" };

function Hero({ projects }) {
  return (
    <section className="pj-hero page-top" aria-labelledby="pj-title">
      <div className="pj-hero__atmosphere" aria-hidden="true" />
      <div className="wrap pj-hero__grid">
        <div className="pj-hero__text">
          <Reveal>
            <Eyebrow>Selected work</Eyebrow>
          </Reveal>
          <Reveal delay={1}>
            <h1 id="pj-title" className="t-h1 pj-hero__title">
              Products in production, <span className="t-soft">not concepts on a slide.</span>
            </h1>
          </Reveal>
          <Reveal delay={2}>
            <p className="pj-hero__lead">
              Every product below was designed and built by AiMantra and is live today. Screens and recordings were
              captured from the live sites — not mock-ups.
            </p>
          </Reveal>
        </div>
        <Reveal delay={2} className="pj-hero__index">
          <p className="pj-hero__count">
            <span>{String(projects.length).padStart(2, "0")}</span>
            <em>live products</em>
          </p>
          <ol className="pj-idx">
            {projects.map((p, i) => (
              <li key={p.id}>
                <a href={`#${p.id}`} className="pj-idx__row row-fx">
                  <span className="pj-idx__n">{String(i + 1).padStart(2, "0")}</span>
                  <span className="pj-idx__name">{p.short || p.name}</span>
                  <span className="pj-idx__sector">{p.sector}</span>
                  <Arrow size={14} />
                </a>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}

function Facts({ project }) {
  return (
    <dl className="pj-facts">
      <div>
        <dt>Sector</dt>
        <dd>{project.sector}</dd>
      </div>
      <div>
        <dt>Type</dt>
        <dd>{project.type}</dd>
      </div>
      <div>
        <dt>What we did</dt>
        <dd>{project.services.join(", ")}</dd>
      </div>
      <div>
        <dt>Status</dt>
        <dd>
          <span className="chip chip--live">Live</span>
        </dd>
      </div>
    </dl>
  );
}

function Built({ project }) {
  return (
    <div className="pj-built">
      <p className="pj-built__label">What we built</p>
      <ul>
        {project.built.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
    </div>
  );
}

function Links({ project }) {
  return (
    <div className="pj-links">
      {project.caseStudy && (
        <ButtonLink to={project.caseStudy} variant="brand" size="sm">
          View project
        </ButtonLink>
      )}
      <ButtonLink href={project.url} variant={project.caseStudy ? "ghost" : "brand"} size="sm">
        Visit {project.host}
      </ButtonLink>
    </div>
  );
}

function ChapterHead({ project, n }) {
  return (
    <header className="pj-ch__head">
      <Reveal className="pj-ch__label">
        <Eyebrow index={String(n).padStart(2, "0")}>{project.sector}</Eyebrow>
      </Reveal>
      <Reveal delay={1} className="pj-ch__title">
        <h2 id={`${project.id}-title`} className="t-h2">
          {project.name}
        </h2>
        {project.note && <p className="pj-ch__note">{project.note}</p>}
      </Reveal>
      <Reveal delay={2} className="pj-ch__summary">
        <p className="t-lead">{project.summary}</p>
      </Reveal>
    </header>
  );
}

function AyurMuni({ livePreview, project: p }) {
  const [live, setLive] = useState(false);
  if (!p) return null;
  return (
    <section id={p.id} className="section pj-ch pj-ch--stage tone-night grain" data-tone="dark" aria-labelledby={`${p.id}-title`}>
      <div className="wrap">
        <ChapterHead project={p} n={1} />
        <div className="pj-stage">
          <Reveal mask className="pj-stage__main">
            {live ? (
              <div className="frame pj-live">
                <div className="frame__bar">
                  <span className="frame__dots" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className="frame__url">{p.host} · interactive preview</span>
                </div>
                <iframe className="pj-live__frame" src={pub(PREVIEW_SRC)} title="AyurMuni interactive preview" referrerPolicy="no-referrer" sandbox="allow-scripts allow-same-origin" />
              </div>
            ) : (
              <BrowserFrame url={p.host} video={p.reel} poster={p.poster} src={p.desktop} alt={p.alt} />
            )}
          </Reveal>
        </div>
        {livePreview && (
          <div className="pj-live__toggle">
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setLive((v) => !v)} aria-pressed={live}>
              {live ? "Back to the recording" : "Try an interactive preview"}
            </button>
          </div>
        )}
        <div className="pj-ch__body">
          <Reveal>
            <Facts project={p} />
          </Reveal>
          <Reveal delay={1}>
            <Built project={p} />
          </Reveal>
          <Reveal delay={2} className="pj-details">
            <figure>
              <img src={pub("/about/ayurmuni-04.jpg")} alt="AyurMuni doctor profiles with qualifications and specialities" loading="lazy" decoding="async" />
            </figure>
            <figure>
              <img src={pub("/about/ayurmuni-03.jpg")} alt="AyurMuni medicines catalogue" loading="lazy" decoding="async" />
            </figure>
          </Reveal>
        </div>
        <Reveal>
          <Links project={p} />
        </Reveal>
      </div>
    </section>
  );
}

function ConsultAI({ project: p }) {
  if (!p) return null;
  return (
    <section id={p.id} className="section pj-ch pj-ch--split" aria-labelledby={`${p.id}-title`}>
      <div className="wrap">
        <ChapterHead project={p} n={2} />
        <div className="pj-split">
          <Reveal mask className="pj-split__media zoom">
            <BrowserFrame url={p.host} video={p.reel} poster={p.poster} src={p.desktop} alt={p.alt} light />
          </Reveal>
          <div className="pj-split__side">
            <Reveal>
              <Built project={p} />
            </Reveal>
            <Reveal delay={1}>
              <Facts project={p} />
            </Reveal>
          </div>
        </div>
        <Reveal className="pj-flow">
          <figure>
            <div className="pj-flow__img">
              <img src={pub(p.workflow)} alt="Consult AI workflow: from discovery to bid strategy, in one workspace" width="1301" height="358" loading="lazy" decoding="async" />
            </div>
            <figcaption>
              <span>Workflow</span> From discovery to bid strategy in one workspace: discover tenders, extract criteria,
              prepare documentation, then analyse the outcome.
            </figcaption>
          </figure>
        </Reveal>
        <Reveal>
          <Links project={p} />
        </Reveal>
      </div>
    </section>
  );
}

function Portal({ project, n, tone, flip }) {
  const p = project;
  return (
    <section
      id={p.id}
      className={`section pj-ch pj-ch--portal${flip ? " is-flip" : ""} ${tone}`.trim()}
      data-tone={tone.includes("night") || tone.includes("blue") ? "dark" : undefined}
      aria-labelledby={`${p.id}-title`}
    >
      <div className="wrap pj-portal">
        <div className="pj-portal__text">
          <Reveal>
            <Eyebrow index={String(n).padStart(2, "0")}>{p.sector}</Eyebrow>
          </Reveal>
          <Reveal delay={1}>
            <h2 id={`${p.id}-title`} className="t-h2">
              {p.name}
            </h2>
          </Reveal>
          <Reveal delay={2}>
            <p className="pj-portal__summary">{p.summary}</p>
          </Reveal>
          <Reveal delay={3}>
            <Built project={p} />
          </Reveal>
          <Reveal delay={4}>
            <Links project={p} />
          </Reveal>
        </div>
        <div className={`pj-portal__media${p.cropped ? " is-cropped" : ""}${p.screens ? " has-screens" : ""}`}>
          {p.screens?.length ? (
            <Reveal mask className="zoom">
              <ScreenSwitcher url={p.host} screens={p.screens} ratio={p.screensRatio} label={`${p.name} screens`} />
            </Reveal>
          ) : (
            <Reveal mask className="zoom">
              {p.cropped ? (
                <figure className="pj-crop">
                  <img src={pub(p.desktop)} alt={p.alt} width="750" height="670" loading="lazy" decoding="async" />
                </figure>
              ) : (
                <BrowserFrame url={p.host} src={p.desktop} alt={p.alt} light />
              )}
            </Reveal>
          )}
          {p.caption && <p className="pj-portal__caption">{p.caption}</p>}
        </div>
      </div>
    </section>
  );
}


function LiveScreens({ project, n, tone = "" }) {
  const p = project;
  /* Show the recording and the still screens together when a project has both (BD). */
  const stills = p.screens;
  return (
    <section id={p.id} className={`section pj-ch pj-ch--screens ${tone}`.trim()} aria-labelledby={`${p.id}-title`}>
      <div className="wrap">
        <ChapterHead project={p} n={n} />
        {p.reel && !stills?.length && (
          <Reveal mask className="pj-screens__reel zoom">
            <BrowserFrame
              url={p.host}
              video={p.reel}
              poster={p.poster}
              src={p.desktop}
              alt={p.alt}
              light
              rate={p.reelRate}
              ratio={p.reelRatio}
            />
          </Reveal>
        )}
        {stills?.length ? (
          <Reveal mask className="pj-screens zoom">
            <ScreenSwitcher url={p.host} screens={stills} ratio={p.screensRatio} label={`${p.name} screens`} />
          </Reveal>
        ) : null}
        <div className="pj-ch__body pj-ch__body--two">
          <Reveal>
            <Facts project={p} />
          </Reveal>
          <Reveal delay={1}>
            <Built project={p} />
          </Reveal>
        </div>
        <Reveal>
          <Links project={p} />
        </Reveal>
        {p.caption && <p className="pj-screens__caption">{p.caption}</p>}
      </div>
    </section>
  );
}

function Concepts() {
  return (
    <section id="concepts" className="section pj-concepts tone-paper2" aria-labelledby="concepts-title">
      <div className="wrap">
        <header className="shead">
          <Reveal className="shead__label">
            <Eyebrow>Concepts</Eyebrow>
          </Reveal>
          <Reveal delay={1} className="shead__title">
            <h2 id="concepts-title" className="t-h2">
              Concept layouts.
            </h2>
          </Reveal>
          <Reveal delay={2} className="shead__aside">
            <p className="t-small t-dim">
              Demonstration designs, not client projects. They show how we'd approach a few common product types.
            </p>
          </Reveal>
        </header>
        <ul className="pj-concepts__grid">
          {CONCEPTS.map((c, i) => (
            <Reveal as="li" key={c.id} delay={i} className="pj-concept">
              <div className="pj-concept__img">
                <span className="pj-concept__tag">Concept</span>
                <img src={pub(c.image)} alt={`${c.name} concept layout`} loading="lazy" decoding="async" />
              </div>
              <h3>{c.name}</h3>
              <p>{c.text}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

const Projects = ({ livePreview = false }) => {
  usePageMeta("Projects", DESCRIPTION);
  const { id } = useParams();
  const { projects, byId } = useCmsProjectMap();

  useEffect(() => {
    const key = ALIASES[id] || id;
    if (!key || key === "hrms") return undefined;
    let tries = 0;
    let t;
    let undo = () => {};
    const go = () => {
      const el = document.getElementById(key);
      if (el) undo = scrollToElement(el);
      else if (tries++ < 20) t = setTimeout(go, 100);
    };
    t = setTimeout(go, 80);
    return () => {
      clearTimeout(t);
      undo();
    };
  }, [id]);

  return (
    <main id="main" className="projects">
      <Hero projects={projects} />
      <AyurMuni livePreview={livePreview} project={byId.ayurmuni} />
      <ConsultAI project={byId.consultai} />
      {byId.hrms && <Portal project={byId.hrms} n={3} tone="tone-paper2" />}
      {byId.bd && <LiveScreens project={byId.bd} n={4} />}
      {byId.dpr && <LiveScreens project={byId.dpr} n={5} />}
      <Concepts />
    </main>
  );
};

export default Projects;
