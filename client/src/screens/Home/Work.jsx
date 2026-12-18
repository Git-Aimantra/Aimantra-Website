import { useEffect, useRef, useState } from "react";
import { Eyebrow, TextLink } from "../../ui/kit";
import Reveal from "../../ui/Reveal";
import { BrowserFrame } from "../../ui/Media";
import ScreenSwitcher from "../../ui/ScreenSwitcher";
import { observe, prefersReducedMotion } from "../../ui/observe";
import { mapAssets } from "../../ui/asset";
import { byId as STATIC_BY_ID } from "../../data/work";

const byId = mapAssets(STATIC_BY_ID);

/** Thin crimson→blue border; spin starts when this preview enters view. */
function AuraFrame({ children }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      setOn(true);
      return undefined;
    }
    let stop = () => {};
    stop = observe(el, (entry) => {
      if (entry.isIntersecting) {
        setOn(true);
        stop();
      }
    });
    return () => stop();
  }, []);

  return (
    <div ref={ref} className={`spread__aura${on ? " is-on" : ""}`}>
      <span className="spread__aura-spin" aria-hidden="true" />
      <div className="spread__aura-inner">{children}</div>
    </div>
  );
}

function Spread({ p, index, reverse = false }) {
  const screens = p.screens;
  /* Screenshots win over the reel when a project lists them (BD). */
  const useScreens = !!screens?.length;
  const preview = useScreens ? (
    <ScreenSwitcher url={p.host} screens={screens} ratio={p.screensRatio} label={`${p.name} screens`} />
  ) : p.reel ? (
    <BrowserFrame
      url={p.host}
      video={p.reel}
      poster={p.poster}
      src={p.desktop}
      alt={`${p.name}, recorded from the live site`}
      light
      rate={p.reelRate}
      ratio={p.reelRatio}
    />
  ) : (
    <BrowserFrame url={p.host} src={p.desktop} alt={p.alt} light />
  );

  return (
    <article
      id={p.id === "ayurmuni" ? "work-ayurmuni" : undefined}
      className={`spread${reverse ? " spread--rev" : ""}${useScreens ? " spread--screens" : ""}`}
      aria-labelledby={`spread-${p.id}`}
    >
      <Reveal mask className="spread__media zoom">
        <AuraFrame>{preview}</AuraFrame>
      </Reveal>
      <div className="spread__body">
        <Reveal>
          <p className="spread__meta">
            <span>{index}</span>
            {p.sector}
          </p>
        </Reveal>
        <Reveal delay={1}>
          <h3 id={`spread-${p.id}`} className="spread__title">
            {p.name}
          </h3>
        </Reveal>
        <Reveal delay={2}>
          <p className="spread__text">{p.summary}</p>
        </Reveal>
        <Reveal delay={3}>
          <ul className="ticks">
            {p.built.slice(0, 5).map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={4} className="spread__links">
          <TextLink href={p.url}>Visit {p.host}</TextLink>
          {p.note && <span className="spread__note">{p.note}</span>}
        </Reveal>
      </div>
    </article>
  );
}

function Portal({ p, i }) {
  /* Keep card copy short so three sit cleanly in one row. */
  const blurb = (p.summary || "").split(/(?<=\.)\s/)[0] || p.summary;
  const screens = p.screens;
  const preview = screens?.length ? (
    <ScreenSwitcher
      url={p.host}
      screens={screens}
      /* Shared wide frame so the three portal cards stay identical in size. */
      ratio="2.2 / 1"
      label={`${p.name} screens`}
    />
  ) : (
    <BrowserFrame
      url={p.host}
      src={p.desktop}
      alt={p.alt}
      light
      position="top center"
      /* Shared wide frame so the three cards align; contain keeps dashboards uncropped. */
      ratio="2.2 / 1"
    />
  );
  return (
    <article className="portal" aria-labelledby={`portal-${p.id}`}>
      <Reveal mask delay={i} className="portal__media zoom">
        <AuraFrame>{preview}</AuraFrame>
      </Reveal>
      <Reveal delay={i + 1} className="portal__body">
        <p className="portal__kind">{p.sector}</p>
        <h3 id={`portal-${p.id}`} className="portal__title">
          {p.short || p.name}
        </h3>
        <p className="portal__text">{blurb}</p>
        <div className="portal__links">
          {p.caseStudy && <TextLink to={p.caseStudy}>View project</TextLink>}
          <TextLink href={p.url} muted={!!p.caseStudy}>
            {p.caseStudy ? "Visit live site" : `Visit ${p.short || p.name}`}
          </TextLink>
        </div>
      </Reveal>
    </article>
  );
}

const PORTAL_ROW = [byId.hrms, byId.bd, byId.dpr];

export default function Work() {
  return (
    <section id="work" className="section work" aria-labelledby="work-title">
      <div className="wrap work__wrap">
        <header className="shead">
          <Reveal className="shead__label">
            <Eyebrow index="02">Our work</Eyebrow>
          </Reveal>
          <Reveal delay={1} className="shead__title">
            <h2 id="work-title" className="t-h2">
              Real products, in use today.
            </h2>
          </Reveal>
        </header>

        <div className="work__showcase">
          <Spread p={byId.ayurmuni} index="2.1" />
        </div>

        <Spread p={byId.consultai} index="2.2" reverse />

        <div className="portals">
          <header className="portals__head">
            <Reveal className="portals__meta">
              <p className="spread__meta">
                <span>2.3</span>Enterprise portals
              </p>
            </Reveal>
            <Reveal delay={1} className="portals__title">
              <h3 className="t-h3">HRMS, bidding and project reporting — live for teams every day.</h3>
            </Reveal>
            <Reveal delay={2} className="portals__aside">
              <p>Three production portals in one view. Open any project for the full walkthrough.</p>
            </Reveal>
          </header>
          <div className="portals__grid">
            {PORTAL_ROW.map((p, i) => (
              <Portal key={p.id} p={p} i={i} />
            ))}
          </div>
        </div>

        <Reveal className="work__more">
          <TextLink to="/projects">Explore every project</TextLink>
        </Reveal>
      </div>
    </section>
  );
}
