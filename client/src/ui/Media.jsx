import { useEffect, useRef, useState } from "react";
import { observe, prefersReducedMotion } from "./observe";

const pub = (p) => `${process.env.PUBLIC_URL || ""}${p}`;

function saveData() {
  return typeof navigator !== "undefined" && !!navigator.connection?.saveData;
}

/**
 * Muted, looping product footage. Loads nothing until it is near the viewport,
 * plays only while visible, and falls back to its poster for reduced motion
 * or data-saver visitors.
 */
export function AutoVideo({ src, poster, alt, className = "", eager = false, rate = 1 }) {
  const ref = useRef(null);
  const [armed, setArmed] = useState(eager);
  const [still, setStill] = useState(false);
  const speed = typeof rate === "number" && rate > 0 ? rate : 1;

  useEffect(() => {
    if (prefersReducedMotion() || saveData()) {
      setStill(true);
      return undefined;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setArmed(true);
        } else if (!el.paused) {
          el.pause();
        }
      },
      { rootMargin: "200px 0px", threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* Play only after the <source> is mounted (armed), otherwise play() no-ops. */
  useEffect(() => {
    const el = ref.current;
    if (!el || still || !armed) return undefined;
    el.muted = true;
    el.defaultMuted = true;
    el.playbackRate = speed;
    if (el.networkState === 0) el.load?.();
    const tryPlay = () => {
      el.muted = true;
      const p = el.play?.();
      if (p && p.catch) p.catch(() => {});
    };
    tryPlay();
    el.addEventListener("loadeddata", tryPlay);
    el.addEventListener("canplay", tryPlay);
    return () => {
      el.removeEventListener("loadeddata", tryPlay);
      el.removeEventListener("canplay", tryPlay);
    };
  }, [speed, armed, still, src]);

  if (still) {
    return <img src={pub(poster)} alt={alt} className={className} loading={eager ? "eager" : "lazy"} decoding="async" />;
  }

  return (
    <video
      ref={ref}
      className={className}
      poster={pub(poster)}
      muted
      loop
      playsInline
      autoPlay={eager}
      preload={armed ? "auto" : "none"}
      aria-label={alt}
    >
      {armed && src && <source src={pub(src)} type="video/mp4" />}
    </video>
  );
}

/** Browser chrome around a real product screen (image or footage). */
export function BrowserFrame({ url, src, alt, video, poster, light = false, eager = false, className = "", position, ratio, rate, srcSet, sizes }) {
  return (
    <figure className={`frame ${light ? "frame--light" : ""} ${className}`.trim()} style={{ margin: 0 }}>
      <div className="frame__bar" aria-hidden="true">
        <span className="frame__dots">
          <i />
          <i />
          <i />
        </span>
        {url && <span className="frame__url">{url}</span>}
        <span style={{ width: 39 }} />
      </div>
      <div
        className="frame__media"
        data-fit={ratio ? "contain" : undefined}
        style={ratio ? { ["--frame-ar"]: ratio } : undefined}
      >
        {video ? (
          <AutoVideo src={video} poster={poster || src} alt={alt} eager={eager} rate={rate} />
        ) : (
          <img
            src={pub(src)}
            srcSet={srcSet}
            sizes={srcSet ? sizes : undefined}
            alt={alt}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            style={position ? { objectPosition: position } : undefined}
          />
        )}
      </div>
    </figure>
  );
}

export function PhoneFrame({ src, alt, className = "", eager = false, position }) {
  return (
    <figure className={`phone ${className}`.trim()} style={{ margin: 0 }}>
      <span className="phone__btn phone__btn--silent" aria-hidden="true" />
      <span className="phone__btn phone__btn--vol-up" aria-hidden="true" />
      <span className="phone__btn phone__btn--vol-down" aria-hidden="true" />
      <span className="phone__btn phone__btn--power" aria-hidden="true" />
      <div className="phone__bezel" aria-hidden="true" />
      <div className="phone__screen">
        <img
          src={pub(src)}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          style={position ? { objectPosition: position } : undefined}
        />
        <span className="phone__sheen" aria-hidden="true" />
      </div>
      <span className="phone__island" aria-hidden="true" />
      <span className="phone__home" aria-hidden="true" />
    </figure>
  );
}

/** Adds .is-in once the element is visible; used by scroll-aware sections. */
export function useSeen(ref) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let stop = () => {};
    stop = observe(el, (entry) => {
      if (entry.isIntersecting) {
        setSeen(true);
        stop();
      }
    });
    return () => stop();
  }, [ref]);
  return seen;
}

export { pub };
