import { useEffect, useRef, useState } from "react";
import { pub } from "../../ui/Media";
import { prefersReducedMotion } from "../../ui/observe";
import { useSection } from "../../data/content";
import { HERO } from "../../data/sections";

/**
 * Full-bleed cinematic background for the home hero.
 * Film: "aimantra-spark-hero-1080p-enhanced" (enhanced 1080p MP4 with music),
 * with posters taken from the spark-hero first frame.
 *
 * - Phones (<768px), reduced motion, Save-Data and slow connections get the still poster only.
 * - Autoplay starts muted (browser policy); a Sound control unlocks audio after a gesture.
 * - The film fades in from the poster once it can play, and pauses when it is
 *   off-screen or the tab is hidden.
 */
/* Film sources and posters: Admin -> Content -> Hero (defaults in data/sections.js). */
const FALLBACK_FILM = HERO.film;
const hasPoster = (film) =>
  Boolean(film.posterAvif || film.poster || film.posterJpg || film.posterSmall || film.posterSmallJpg);

function connection() {
  return typeof navigator !== "undefined" ? navigator.connection : undefined;
}

function wantsStill(film) {
  if (typeof window === "undefined") return false;
  if (prefersReducedMotion()) return true;
  const c = connection();
  if (c?.saveData) return true;
  if (/(^|-)(2g|3g)$/.test(c?.effectiveType || "")) return true;
  if (hasPoster(film) && !window.matchMedia?.("(min-width: 768px)").matches) return true;
  return false;
}

// Tablets and small laptops get the lighter 720p encodes.
function wantsSmall() {
  if (typeof window === "undefined") return false;
  return window.innerWidth * (window.devicePixelRatio || 1) < 1100;
}

export default function HeroFilm({ children }) {
  const FILM = { ...FALLBACK_FILM, ...(useSection("hero").film || {}) };
  const video = useRef(null);
  const [still] = useState(() => wantsStill(FILM));
  const [small] = useState(wantsSmall);
  const [ready, setReady] = useState(false);
  // Always start muted — browsers block unmuted autoplay until a click.
  const [wantSound, setWantSound] = useState(false);

  const webmSrc = small ? FILM.webmSmall : FILM.webm;
  const mp4Src = small ? FILM.mp4Small : FILM.mp4;

  useEffect(() => {
    const v = video.current;
    if (still || !v) return undefined;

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
          // Unmuted autoplay blocked — fall back to muted so the film still runs.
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
    if (v.readyState >= 2) {
      onReady();
    } else {
      if (v.networkState === 0) v.load?.();
      play();
    }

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
  }, [still, webmSrc, mp4Src, wantSound]);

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
      <div className="film" aria-hidden="true">
        <div className="film__media">
          {hasPoster(FILM) && (
            <picture>
              {FILM.posterSmall && <source media="(max-width: 767px)" srcSet={pub(FILM.posterSmall)} type="image/webp" />}
              {FILM.posterSmallJpg && <source media="(max-width: 767px)" srcSet={pub(FILM.posterSmallJpg)} type="image/jpeg" />}
              {FILM.posterAvif && <source srcSet={pub(FILM.posterAvif)} type="image/avif" />}
              {FILM.poster && <source srcSet={pub(FILM.poster)} type="image/webp" />}
              {(FILM.posterJpg || FILM.poster) && (
                <img className="film__poster" src={pub(FILM.posterJpg || FILM.poster)} alt="" fetchpriority="high" decoding="async" />
              )}
            </picture>
          )}
          {!still && (
            <video
              ref={video}
              className={`film__video${ready ? " is-ready" : ""}`}
              muted={!wantSound}
              loop
              playsInline
              autoPlay
              preload="auto"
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
