import { useEffect, useRef, useState } from "react";
import { pub } from "../../ui/Media";
import { prefersReducedMotion } from "../../ui/observe";
import { useSection } from "../../data/content";
import { HERO } from "../../data/sections";

/**
 * Full-bleed cinematic background for the home hero.
 *
 * Responsive film slots (one <video> at a time — never two playing):
 *   desktop  (>1024px)  — landscape cover framing (existing look)
 *   tablet   (768–1024) — full-frame contain, lighter encode when set
 *   mobile   (≤767px)   — full-frame contain, mobile encode when set
 *
 * Reduced motion / Save-Data / slow 2G–3G: still poster only.
 * Autoplay starts muted; the Sound control unlocks audio after a gesture.
 */
const FALLBACK_FILM = HERO.film;

const MQ = {
  mobile: "(max-width: 767px)",
  tablet: "(min-width: 768px) and (max-width: 1024px)",
};

const hasPoster = (film) =>
  Boolean(film.posterAvif || film.poster || film.posterJpg || film.posterSmall || film.posterSmallJpg);

function connection() {
  return typeof navigator !== "undefined" ? navigator.connection : undefined;
}

function wantsStill() {
  if (typeof window === "undefined") return false;
  if (prefersReducedMotion()) return true;
  const c = connection();
  if (c?.saveData) return true;
  if (/(^|-)(2g|3g)$/.test(c?.effectiveType || "")) return true;
  return false;
}

function filmSlot() {
  if (typeof window === "undefined") return "desktop";
  if (window.matchMedia(MQ.mobile).matches) return "mobile";
  if (window.matchMedia(MQ.tablet).matches) return "tablet";
  return "desktop";
}

/** Resolve the single encode pair for the active slot (fallback chain). */
function pickSources(film, slot) {
  if (slot === "mobile") {
    return {
      webm: film.webmMobile || film.webmSmall || film.webm || "",
      mp4: film.mp4Mobile || film.mp4Small || film.mp4 || "",
    };
  }
  if (slot === "tablet") {
    return {
      webm: film.webmTablet || film.webmSmall || film.webm || "",
      mp4: film.mp4Tablet || film.mp4Small || film.mp4 || "",
    };
  }
  return {
    webm: film.webm || "",
    mp4: film.mp4 || "",
  };
}

export default function HeroFilm({ children }) {
  const FILM = { ...FALLBACK_FILM, ...(useSection("hero").film || {}) };
  const video = useRef(null);
  const [still] = useState(() => wantsStill());
  const [slot, setSlot] = useState(() => filmSlot());
  const [ready, setReady] = useState(false);
  const [armed, setArmed] = useState(false);
  // Always start muted — browsers block unmuted autoplay until a click.
  const [wantSound, setWantSound] = useState(false);

  const { webm: webmSrc, mp4: mp4Src } = pickSources(FILM, slot);
  const sourceKey = `${slot}|${webmSrc}|${mp4Src}`;

  // Paint the poster first, then attach the film once the main thread is free.
  useEffect(() => {
    if (still) return undefined;
    let idle = 0;
    let timer = 0;
    const arm = () => setArmed(true);
    if (typeof window.requestIdleCallback === "function") {
      idle = window.requestIdleCallback(arm, { timeout: 700 });
    } else {
      timer = window.setTimeout(arm, 180);
    }
    return () => {
      if (idle && typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle);
      if (timer) window.clearTimeout(timer);
    };
  }, [still]);

  // Keep the active slot in sync with the viewport (debounced via rAF).
  useEffect(() => {
    if (still || typeof window === "undefined" || !window.matchMedia) return undefined;
    let frame = 0;
    const sync = () => {
      frame = 0;
      const next = filmSlot();
      setSlot((cur) => (cur === next ? cur : next));
    };
    const onChange = () => {
      if (!frame) frame = requestAnimationFrame(sync);
    };
    const mobileMq = window.matchMedia(MQ.mobile);
    const tabletMq = window.matchMedia(MQ.tablet);
    sync();
    mobileMq.addEventListener?.("change", onChange);
    tabletMq.addEventListener?.("change", onChange);
    window.addEventListener("resize", onChange);
    return () => {
      mobileMq.removeEventListener?.("change", onChange);
      tabletMq.removeEventListener?.("change", onChange);
      window.removeEventListener("resize", onChange);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [still]);

  // When the slot/source changes, reload the single <video> (no parallel playback).
  useEffect(() => {
    setReady(false);
  }, [sourceKey]);

  useEffect(() => {
    const v = video.current;
    if (still || !armed || !v) return undefined;

    let inView = true;
    const applyMute = () => {
      v.muted = !wantSound;
      v.defaultMuted = !wantSound;
      if (wantSound) v.volume = 1;
    };

    const play = () => {
      if (!inView || document.hidden) return;
      applyMute();
      const p = v.play?.();
      if (p && p.catch) {
        p.catch(() => {
          if (wantSound) {
            v.muted = true;
            v.play?.()?.catch?.(() => {});
          }
        });
      }
    };

    const onReady = () => {
      setReady(true);
      play();
    };

    v.addEventListener("loadeddata", onReady);
    v.addEventListener("canplay", onReady);
    v.addEventListener("playing", onReady);

    applyMute();
    // Force the browser to pick up new <source> children after a slot swap.
    try {
      v.load?.();
    } catch (e) {
      /* ignore */
    }
    if (v.readyState >= 2) onReady();
    else play();

    let io = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        ([e]) => {
          inView = e.isIntersecting;
          if (inView) play();
          else if (!v.paused) v.pause();
        },
        { threshold: 0.02 }
      );
      io.observe(v);
    }

    const onVis = () => (document.hidden ? v.pause() : play());
    document.addEventListener("visibilitychange", onVis);

    return () => {
      v.removeEventListener("loadeddata", onReady);
      v.removeEventListener("canplay", onReady);
      v.removeEventListener("playing", onReady);
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [still, armed, sourceKey, wantSound]);

  const toggleSound = () => {
    const next = !wantSound;
    setWantSound(next);
    const v = video.current;
    if (!v) return;
    v.muted = !next;
    v.defaultMuted = !next;
    if (next) {
      v.volume = 1;
      v.play?.()?.catch?.(() => {
        v.muted = true;
        setWantSound(false);
      });
    }
  };

  return (
    <>
      <div className="film" aria-hidden="true" data-film-slot={slot}>
        <div className="film__media">
          {hasPoster(FILM) && (
            <picture>
              {FILM.posterSmall && (
                <source media="(max-width: 767px)" srcSet={pub(FILM.posterSmall)} type="image/webp" />
              )}
              {FILM.posterSmallJpg && (
                <source media="(max-width: 767px)" srcSet={pub(FILM.posterSmallJpg)} type="image/jpeg" />
              )}
              {FILM.posterAvif && <source srcSet={pub(FILM.posterAvif)} type="image/avif" />}
              {FILM.poster && <source srcSet={pub(FILM.poster)} type="image/webp" />}
              {(FILM.posterJpg || FILM.poster) && (
                <img
                  className="film__poster"
                  src={pub(FILM.posterJpg || FILM.poster)}
                  alt=""
                  fetchpriority="high"
                  decoding="async"
                />
              )}
            </picture>
          )}
          {!still && armed && (webmSrc || mp4Src) && (
            <video
              key={sourceKey}
              ref={video}
              className={`film__video${ready ? " is-ready" : ""}`}
              data-film-src={mp4Src || webmSrc}
              muted={!wantSound}
              loop
              playsInline
              autoPlay
              preload="metadata"
              disablePictureInPicture
            >
              {webmSrc && <source src={pub(webmSrc)} type="video/webm" />}
              {mp4Src && <source src={pub(mp4Src)} type="video/mp4" />}
            </video>
          )}
        </div>
        <div className="film__shade" />
      </div>
      <div className="hero__foot hero-in" style={{ "--i": 6 }}>
        <div className="wrap hero__foot-in">
          {children}
          {!still && (
            <button
              type="button"
              className={`film__sound${wantSound ? " is-on" : ""}`}
              onClick={toggleSound}
              aria-pressed={wantSound}
              aria-label={wantSound ? "Mute hero film" : "Unmute hero film"}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
                {wantSound ? (
                  <path
                    fill="currentColor"
                    d="M4 9v6h3.2L12 19.8V4.2L7.2 9H4zm12.5 3a4.5 4.5 0 0 0-2.3-3.9v7.8a4.5 4.5 0 0 0 2.3-3.9zm-2.3-8.1v2.1a6.6 6.6 0 0 1 0 12v2.1a8.7 8.7 0 0 0 0-16.2z"
                  />
                ) : (
                  <path
                    fill="currentColor"
                    d="M4 9v6h3.2L12 19.8V4.2L7.2 9H4zm16.1-2.1-1.4-1.4-2.2 2.2-2.2-2.2-1.4 1.4 2.2 2.2-2.2 2.2 1.4 1.4 2.2-2.2 2.2 2.2 1.4-1.4-2.2-2.2 2.2-2.2z"
                  />
                )}
              </svg>
              <span>{wantSound ? "Sound on" : "Sound off"}</span>
            </button>
          )}
        </div>
      </div>
    </>
  );
}
