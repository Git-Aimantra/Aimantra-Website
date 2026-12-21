import { useEffect, useRef, useState } from "react";
import { observe, prefersReducedMotion } from "./observe";
import { useImageLoaded } from "./Skeleton";
import { asset } from "./asset";

// A site media path -> its URL (AWS S3 when REACT_APP_ASSET_BASE_URL is set, otherwise the site itself).
const pub = asset;

function saveData() {
  return typeof navigator !== "undefined" && !!navigator.connection?.saveData;
}

/**
 * Muted, looping product footage. Loads nothing until it is near the viewport,
 * plays while visible (and resumes if the browser pauses it), and falls back
 * to its poster for reduced motion or data-saver visitors.
 */
export function AutoVideo({ src, poster, alt, className = "", eager = false, rate = 1 }) {
  const ref = useRef(null);
  const inViewRef = useRef(!!eager);
  const [armed, setArmed] = useState(eager);
  const [inView, setInView] = useState(!!eager);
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
        const visible = !!entry.isIntersecting;
        inViewRef.current = visible;
        setInView(visible);
        if (visible) {
          setArmed(true);
          el.muted = true;
          el.defaultMuted = true;
          const p = el.play?.();
          if (p && p.catch) p.catch(() => {});
        } else if (!el.paused) {
          el.pause();
        }
      },
      { rootMargin: "280px 0px", threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* Keep the clip running while it is meant to be on screen. */
  useEffect(() => {
    const el = ref.current;
    if (!el || still || !armed) return undefined;

    el.muted = true;
    el.defaultMuted = true;
    el.playbackRate = speed;
    if (el.networkState === 0) el.load?.();

    const tryPlay = () => {
      if (!inViewRef.current || document.hidden) return;
      el.muted = true;
      if (el.ended) {
        try {
          el.currentTime = 0;
        } catch {
          /* ignore seek errors on unloaded media */
        }
      }
      const p = el.play?.();
      if (p && p.catch) p.catch(() => {});
    };

    if (inView) tryPlay();

    const onEnded = () => {
      if (!inViewRef.current) return;
      try {
        el.currentTime = 0;
      } catch {
        /* ignore */
      }
      tryPlay();
    };

    /* Some browsers pause muted videos after tab switches or IO glitches. */
    const onPause = () => {
      if (!inViewRef.current || document.hidden) return;
      window.setTimeout(tryPlay, 40);
    };

    const onVis = () => {
      if (!document.hidden) tryPlay();
    };

    el.addEventListener("loadeddata", tryPlay);
    el.addEventListener("canplay", tryPlay);
    el.addEventListener("ended", onEnded);
    el.addEventListener("pause", onPause);
    el.addEventListener("stalled", tryPlay);
    el.addEventListener("suspend", tryPlay);
    document.addEventListener("visibilitychange", onVis);

    return () => {
      el.removeEventListener("loadeddata", tryPlay);
      el.removeEventListener("canplay", tryPlay);
      el.removeEventListener("ended", onEnded);
      el.removeEventListener("pause", onPause);
      el.removeEventListener("stalled", tryPlay);
      el.removeEventListener("suspend", tryPlay);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [speed, armed, still, src, inView]);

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
      autoPlay={eager || inView}
      preload={armed ? "metadata" : "none"}
      aria-label={alt}
    >
      {armed && src && <source src={pub(src)} type="video/mp4" />}
    </video>
  );
}

/** Browser chrome around a real product screen (image or footage). */
export function BrowserFrame({ url, src, alt, video, poster, light = false, eager = false, className = "", position, ratio, rate, srcSet, sizes }) {
  const imgRef = useRef(null);
  const [imgLoaded, onImgLoaded] = useImageLoaded(imgRef, src);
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
          <>
            {!imgLoaded && <span className="skel skel-media-overlay" aria-hidden="true" />}
            <img
              ref={imgRef}
              src={pub(src)}
              srcSet={srcSet}
              sizes={srcSet ? sizes : undefined}
              alt={alt}
              loading={eager ? "eager" : "lazy"}
              decoding="async"
              onLoad={onImgLoaded}
              onError={onImgLoaded}
              style={position ? { objectPosition: position } : undefined}
            />
          </>
        )}
      </div>
    </figure>
  );
}

export function PhoneFrame({ src, alt, className = "", eager = false, position }) {
  const imgRef = useRef(null);
  const [imgLoaded, onImgLoaded] = useImageLoaded(imgRef, src);
  return (
    <figure className={`phone ${className}`.trim()} style={{ margin: 0 }}>
      <span className="phone__btn phone__btn--silent" aria-hidden="true" />
      <span className="phone__btn phone__btn--vol-up" aria-hidden="true" />
      <span className="phone__btn phone__btn--vol-down" aria-hidden="true" />
      <span className="phone__btn phone__btn--power" aria-hidden="true" />
      <div className="phone__bezel" aria-hidden="true" />
      <div className="phone__screen">
        {!imgLoaded && <span className="skel skel-media-overlay" aria-hidden="true" />}
        <img
          ref={imgRef}
          src={pub(src)}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onLoad={onImgLoaded}
          onError={onImgLoaded}
          style={position ? { objectPosition: position } : undefined}
        />
        <span className="phone__sheen" aria-hidden="true" />
      </div>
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
