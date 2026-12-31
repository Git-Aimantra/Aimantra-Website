import { useEffect, useId, useRef, useState } from "react";
import { pub } from "./Media";
import { useImageLoaded } from "./Skeleton";

const INTERVAL = 3000;

/**
 * One browser frame that holds several product screens. Small labelled tabs
 * switch between them and auto-advance through all sections unless the visitor
 * hovers or keyboard-focuses the frame, or it is off-screen.
 * All screens share one frame ratio and use object-fit: contain (no cropping).
 */
const NO_SCREENS = [];

export default function ScreenSwitcher({ url, screens: items, ratio, light = true, label, className = "" }) {
  const screens = Array.isArray(items) ? items : NO_SCREENS;
  const [storedActive, setActive] = useState(0);
  const active = storedActive < screens.length ? storedActive : 0;
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const rootRef = useRef(null);
  const firstImgRef = useRef(null);
  const tabRefs = useRef([]);
  const [firstLoaded, onFirstLoaded] = useImageLoaded(firstImgRef, screens[0]?.src);
  const uid = useId();
  const count = screens.length;

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, [count > 0]);

  const auto = count > 1 && !paused && inView;

  useEffect(() => {
    if (!auto) return undefined;
    const t = setTimeout(() => setActive((i) => (i + 1) % count), INTERVAL);
    return () => clearTimeout(t);
  }, [auto, active, count]);

  const pick = (i, focus = false) => {
    setActive((i + count) % count);
    if (focus) tabRefs.current[(i + count) % count]?.focus();
  };

  const onKeyDown = (e) => {
    if (!count) return;
    const keys = { ArrowRight: active + 1, ArrowDown: active + 1, ArrowLeft: active - 1, ArrowUp: active - 1, Home: 0, End: count - 1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    pick(keys[e.key], true);
  };

  if (!count) return null;
  return (
    <figure
      ref={rootRef}
      className={`frame frame--switch ${light ? "frame--light" : ""} ${className}`.trim()}
      style={{ margin: 0 }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={(e) => {
        if (e.target.matches?.(":focus-visible")) setPaused(true);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false);
      }}
    >
      <div className="frame__bar" aria-hidden="true">
        <span className="frame__dots">
          <i />
          <i />
          <i />
        </span>
        {url && <span className="frame__url">{url}</span>}
        <span style={{ width: 39 }} />
      </div>
      <div className="frame__media frame__slides" data-fit="contain" style={{ ["--frame-ar"]: ratio }}>
        {!firstLoaded && <span className="skel skel-media-overlay" aria-hidden="true" />}
        {screens.map((s, i) => (
          <img
            key={s.src}
            ref={i === 0 ? firstImgRef : undefined}
            id={`${uid}-panel-${i}`}
            role="tabpanel"
            aria-labelledby={`${uid}-tab-${i}`}
            aria-hidden={i === active ? undefined : "true"}
            className={`frame__slide${i === active ? " is-active" : ""}`}
            src={pub(s.src)}
            alt={s.alt}
            loading="eager"
            decoding="async"
            onLoad={i === 0 ? onFirstLoaded : undefined}
            onError={i === 0 ? onFirstLoaded : undefined}
          />
        ))}
      </div>
      {count > 1 && (
        <div className="frame__tabs" role="tablist" aria-label={label || "Screens"} onKeyDown={onKeyDown}>
          {screens.map((s, i) => (
            <button
              key={s.src}
              ref={(el) => (tabRefs.current[i] = el)}
              id={`${uid}-tab-${i}`}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-controls={`${uid}-panel-${i}`}
              tabIndex={i === active ? 0 : -1}
              className={`frame__tab${i === active ? " is-active" : ""}`}
              onClick={() => pick(i)}
            >
              <span className="frame__tab-dot" aria-hidden="true" />
              <span>{s.tab || s.label}</span>
            </button>
          ))}
        </div>
      )}
    </figure>
  );
}
