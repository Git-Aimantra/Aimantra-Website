import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Eyebrow, TextLink } from "../../ui/kit";
import Reveal from "../../ui/Reveal";
import { BrowserFrame } from "../../ui/Media";
import ScreenSwitcher from "../../ui/ScreenSwitcher";
import { observe, prefersReducedMotion } from "../../ui/observe";
import { useCmsProjects } from "../../data/cms";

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
      setOn(!!entry.isIntersecting);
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
            {(Array.isArray(p.built) ? p.built : []).slice(0, 5).map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={4} className="spread__links">
          {p.url ? (
            <TextLink href={p.url}>Visit {p.host || p.name}</TextLink>
          ) : (
            <TextLink to={p.caseStudy || `/projects/${p.id}`}>Visit {p.short || p.name}</TextLink>
          )}
          {p.note && <span className="spread__note">{p.note}</span>}
        </Reveal>
      </div>
    </article>
  );
}

function Portal({ p, isClone = false }) {
  /* Keep card copy short so three sit cleanly in one row. */
  const blurb = (p.summary || "").split(/(?<=\.)\s/)[0] || p.summary;
  const screens = p.screens;
  const preview = screens?.length ? (
    <ScreenSwitcher
      url={p.host}
      screens={screens}
      /* Shared wide frame so the visible portal cards stay identical in size. */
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
      /* Shared wide frame so the cards align; contain keeps dashboards uncropped. */
      ratio="2.2 / 1"
    />
  );
  return (
    <article
      className="portal"
      aria-labelledby={isClone ? undefined : `portal-${p.id}`}
      aria-hidden={isClone ? "true" : undefined}
    >
      <div className="portal__media zoom">
        <AuraFrame>{preview}</AuraFrame>
      </div>
      <div className="portal__body">
        <p className="portal__kind">{p.sector}</p>
        <h3 id={isClone ? undefined : `portal-${p.id}`} className="portal__title">
          {p.short || p.name}
        </h3>
        <p className="portal__text">{blurb}</p>
        <div className="portal__links">
          <TextLink to={p.caseStudy || `/projects/${p.id}`} tabIndex={isClone ? -1 : undefined}>
            {`Visit ${p.short || p.name}`}
          </TextLink>
        </div>
      </div>
    </article>
  );
}

const FEATURED = new Set(["ayurmuni", "consultai"]);
const PORTAL_INTERVAL = 2800;
const PORTAL_CLONES = 3;

function PortalCarousel({ items }) {
  const count = items.length;
  const trackItems = count > PORTAL_CLONES ? [...items, ...items.slice(0, PORTAL_CLONES)] : items;
  const [pos, setPos] = useState(0);
  const [instant, setInstant] = useState(false);
  const [tick, setTick] = useState(0);
  const posRef = useRef(0);
  const resetTimerRef = useRef(null);
  const rafRef = useRef(null);

  posRef.current = pos;

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const snapTo = useCallback((target) => {
    setInstant(true);
    setPos(target);
    posRef.current = target;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = requestAnimationFrame(() => {
        setInstant(false);
      });
    });
  }, []);

  const advance = useCallback(() => {
    if (count <= PORTAL_CLONES) return;
    if (resetTimerRef.current) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    const cur = posRef.current;
    if (cur >= count) {
      // Safety unwrap if a previous reset was missed, then step to 1 on the next frame.
      setInstant(true);
      setPos(0);
      posRef.current = 0;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = requestAnimationFrame(() => {
          setInstant(false);
          setPos(1);
          posRef.current = 1;
        });
      });
      return;
    }
    const nextPos = cur + 1;
    setInstant(false);
    setPos(nextPos);
    posRef.current = nextPos;
    if (nextPos >= count) {
      resetTimerRef.current = window.setTimeout(() => {
        resetTimerRef.current = null;
        snapTo(nextPos % count);
      }, 760);
    }
  }, [count, snapTo]);

  const prev = useCallback(() => {
    if (count <= PORTAL_CLONES) return;
    if (resetTimerRef.current) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    setTick((t) => t + 1);
    const cur = posRef.current;
    if (cur <= 0) {
      setInstant(true);
      setPos(count);
      posRef.current = count;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = requestAnimationFrame(() => {
          setInstant(false);
          setPos(count - 1);
          posRef.current = count - 1;
        });
      });
    } else {
      setInstant(false);
      setPos(cur - 1);
      posRef.current = cur - 1;
    }
  }, [count]);

  const next = useCallback(() => {
    setTick((t) => t + 1);
    advance();
  }, [advance]);

  const goTo = useCallback((idx) => {
    if (resetTimerRef.current) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    setTick((t) => t + 1);
    setInstant(false);
    setPos(idx);
    posRef.current = idx;
  }, []);

  // Always auto-advance the slideshow smoothly (reset timer on manual click).
  useEffect(() => {
    if (count <= PORTAL_CLONES) return undefined;
    const id = window.setInterval(advance, PORTAL_INTERVAL);
    return () => window.clearInterval(id);
  }, [count, tick, advance]);

  const active = ((pos % count) + count) % count;

  return (
    <div
      className="portals__carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Enterprise portals"
    >
      <div className="portals__stage">
        {count > PORTAL_CLONES && (
          <button
            type="button"
            className="portals__arrow portals__arrow--prev"
            onClick={prev}
            aria-label="Previous portal"
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
        )}

        <div className="portals__viewport">
          <div
            className={`portals__track${instant ? " is-instant" : ""}`}
            style={{ "--pos": pos }}
          >
            {trackItems.map((p, idx) => (
              <div className="portals__slide" key={idx >= count ? `${p.id}-clone-${idx}` : p.id}>
                <Portal p={p} isClone={idx >= count} />
              </div>
            ))}
          </div>
        </div>

        {count > PORTAL_CLONES && (
          <button
            type="button"
            className="portals__arrow portals__arrow--next"
            onClick={next}
            aria-label="Next portal"
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        )}
      </div>

      {count > PORTAL_CLONES && (
        <div className="portals__controls">
          <div className="portals__dots" role="tablist" aria-label="Choose first portal">
            {items.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={idx === active}
                aria-label={`Show ${p.short || p.name} first`}
                title={p.short || p.name}
                className={`portals__dot${idx === active ? " is-active" : ""}`}
                onClick={() => goTo(idx)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Work() {
  const { data } = useCmsProjects();
  const projects = data.filter((p) => p && p.id && p.desktop);
  const featured = projects.filter((p) => FEATURED.has(p.id));
  const portals = projects.filter((p) => !FEATURED.has(p.id));
  if (!projects.length) return null;

  const originalPortals = portals.length === 4 && portals.every((p) => ["hrms", "bd", "dpr", "pms"].includes(p.id));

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

        {featured.map((p, i) =>
          p.id === "ayurmuni" ? (
            <div className="work__showcase" key={p.id}>
              <Spread p={p} index={`2.${i + 1}`} reverse={i % 2 === 1} />
            </div>
          ) : (
            <Spread key={p.id} p={p} index={`2.${i + 1}`} reverse={i % 2 === 1 || featured.length === 1} />
          )
        )}

        {portals.length > 0 && (
        <div className="portals">
          <header className="portals__head">
            <Reveal className="portals__meta">
              <p className="spread__meta">
                <span>{`2.${featured.length + 1}`}</span>Enterprise portals
              </p>
            </Reveal>
            <Reveal delay={1} className="portals__title">
              <h3 className="t-h3">HRMS, bidding and project reporting — live for teams every day.</h3>
            </Reveal>
            <Reveal delay={2} className="portals__aside">
              <p>
                {originalPortals
                  ? "Four production portals in one view."
                  : `${portals.length} production ${portals.length === 1 ? "portal" : "portals"} in one view.`}{" "}
                Open any project for the full walkthrough.
              </p>
              <TextLink to="/projects">Explore projects</TextLink>
            </Reveal>
          </header>
          <PortalCarousel key={portals.map((p) => p.id).join("|")} items={portals} />
        </div>
        )}
      </div>
    </section>
  );
}
