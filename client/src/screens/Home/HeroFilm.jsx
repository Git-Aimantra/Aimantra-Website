import { useEffect, useRef, useState } from "react";
import { pub } from "../../ui/Media";
import { prefersReducedMotion } from "../../ui/observe";
import { useSection } from "../../data/content";
import { HERO } from "../../data/sections";

/**
 * Full-bleed cinematic background for the home hero.
 * Film: "aimantra-spark-hero" (46 s, with a music track in the original), re-encoded
 * without audio as VP9 WebM + H.264 MP4 at 1080p and 720p, faststart, with posters
 * taken from its first frame.
 *
 * - Phones (<768px), reduced motion, Save-Data and slow connections get the still poster only.
 * - Sources are in the markup from the first render (no waiting for window load / idle).
 * - Muted + playsInline so browsers allow autoplay.
 * - The film fades in from the poster once it can play, and pauses when it is
 *   off-screen or the tab is hidden.
 */
/* Film sources and posters: Admin -> Content -> Hero (defaults in data/sections.js). */
const FALLBACK_FILM = HERO.film;

// const FILM = {
//   webm: "",
//   mp4: "/media/aimantra-spark-hero-with-music (1).mp4",
//   webmSmall: "",
//   mp4Small: "/media/aimantra-spark-hero-with-music (1).mp4",
//   posterAvif: "/media/hero-glass-poster.avif",
//   poster: "/media/hero-glass-poster.webp",
//   posterJpg: "/media/hero-glass-poster.jpg",
//   posterSmall: "/media/hero-glass-poster-960.webp",
//   posterSmallJpg: "/media/hero-glass-poster-960.jpg",
// };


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

export default function HeroFilm() {
  const FILM = { ...FALLBACK_FILM, ...(useSection("hero").film || {}) };
  const video = useRef(null);
  const [still] = useState(() => wantsStill(FILM));
  const [small] = useState(wantsSmall);
  const [ready, setReady] = useState(false);

  const webmSrc = small ? FILM.webmSmall : FILM.webm;
  const mp4Src = small ? FILM.mp4Small : FILM.mp4;

  useEffect(() => {
    const v = video.current;
    if (still || !v) return undefined;

    // Browsers block unmuted autoplay on initial load before a user gesture.
    v.muted = true;
    v.defaultMuted = true;

    let inView = true;
    const play = () => {
      if (!inView || document.hidden) return;
      v.muted = true;
      const p = v.play?.();
      if (p && p.catch) p.catch(() => { });
    };
    const onReady = () => {
      setReady(true);
      play();
    };

    v.addEventListener("loadeddata", onReady);
    v.addEventListener("canplay", onReady);
    v.addEventListener("playing", onReady);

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
  }, [still, webmSrc, mp4Src]);

  return (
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
            muted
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
  );
}
