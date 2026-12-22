import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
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

const PORTAL_ROW = [byId.hrms, byId.bd, byId.dpr, byId.pms];
const PORTAL_INTERVAL = 3500;
const PORTAL_CLONES = 3;

function PortalCarousel({ items }) {
  const count = items.length;
  const trackItems = count > PORTAL_CLONES ? [...items, ...items.slice(0, PORTAL_CLONES)] : items;
  const [pos, setPos] = useState(0);
  const [instant, setInstant] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [hidden, setHidden] = useState(false);
  const rootRef = useRef(null);
  const jumpRef = useRef(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    return () => {
      if (jumpRef.current) cancelAnimationFrame(jumpRef.current);
    };
  }, []);

  const resetToMod = useCallback(
    (target) => {
      setInstant(true);
      setPos(target);
      if (jumpRef.current) cancelAnimationFrame(jumpRef.current);
      jumpRef.current = requestAnimationFrame(() => {
        jumpRef.current = requestAnimationFrame(() => setInstant(false));
      });
    },
    []
  );

  // Fallback in case transitionend is skipped (e.g. background tab or reduced-motion override).
  useEffect(() => {
    if (pos < count) return undefined;
    const t = window.setTimeout(() => resetToMod(pos % count), 850);
    return () => window.clearTimeout(t);
  }, [pos, count, resetToMod]);

  const next = useCallback(() => {
    setInstant(false);
    setPos((p) => (p >= count ? count : p + 1));
  }, [count]);

  const prev = useCallback(() => {
    if (pos <= 0) {
      setInstant(true);
      setPos(count);
      if (jumpRef.current) cancelAnimationFrame(jumpRef.current);
      jumpRef.current = requestAnimationFrame(() => {
        jumpRef.current = requestAnimationFrame(() => {
          setInstant(false);
          setPos(count - 1);
        });
      });
    } else {
      setInstant(false);
      setPos((p) => p - 1);
    }
  }, [pos, count]);

  const goTo = useCallback((idx) => {
    setInstant(false);
    setPos(idx);
  }, []);

  const onTransitionEnd = useCallback(
    (e) => {
      if (e.target !== e.currentTarget || e.propertyName !== "transform") return;
      if (pos >= count) {
        resetToMod(pos % count);
      }
    },
    [pos, count, resetToMod]
  );

  const running = count > 3 && playing && !paused && inView && !hidden;

  useEffect(() => {
    if (!running) return undefined;
    const t = window.setTimeout(next, PORTAL_INTERVAL);
    return () => window.clearTimeout(t);
  }, [running, pos, next]);

  const active = ((pos % count) + count) % count;

  return (
    <div
      ref={rootRef}
      className="portals__carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Enterprise portals"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={(e) => {
        if (e.target.matches?.(":focus-visible")) setPaused(true);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false);
      }}
    >
      <div className="portals__viewport">
        <div
          className={`portals__track${instant ? " is-instant" : ""}`}
          style={{ "--pos": pos }}
          onTransitionEnd={onTransitionEnd}
        >
          {trackItems.map((p, idx) => (
            <div className="portals__slide" key={idx >= count ? `${p.id}-clone-${idx}` : p.id}>
              <Portal p={p} isClone={idx >= count} />
            </div>
          ))}
        </div>
      </div>

      {count > 3 && (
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
          <div className="portals__arrows">
            <button
              type="button"
              className="portals__arrow"
              onClick={() => setPlaying((v) => !v)}
              aria-pressed={!playing}
              aria-label={playing ? "Pause auto-scroll" : "Resume auto-scroll"}
              title={playing ? "Pause" : "Play"}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
            </button>
            <button type="button" className="portals__arrow" onClick={prev} aria-label="Previous portal">
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <button type="button" className="portals__arrow" onClick={next} aria-label="Next portal">
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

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
              <p>Four production portals in one view. Open any project for the full walkthrough.</p>
              <TextLink to="/projects">Explore projects</TextLink>
            </Reveal>
          </header>
          <PortalCarousel items={PORTAL_ROW} />
        </div>
      </div>
    </section>
  );
}
