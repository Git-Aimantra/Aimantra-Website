import { useEffect, useRef, useState } from "react";
import { TextLink } from "../../ui/kit";
import { pub } from "../../ui/Media";
import { prefersReducedMotion } from "../../ui/observe";
import { useCmsProjectMap, useSection } from "../../data/cms";
import HeroFilm from "./HeroFilm";
import { Link } from "../../navigation";

/**
 * Homepage product stage playlist — live-site reels from AyurMuni and Consult AI.
 */
const REEL_PLAYLIST = [
  { id: "ayurmuni", src: "/work/reel-ayurmuni.mp4", poster: "/work/reel-ayurmuni.webp" },
  { id: "consultai", src: "/work/reel-consultai.mp4", poster: "/work/reel-consultai.webp" },
];

/** Showreel from live AyurMuni + Consult AI. Address bar follows the active clip. */
function HeroReel() {
  const video = useRef(null);
  const [clip, setClip] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const { byId } = useCmsProjectMap();
  const active = REEL_PLAYLIST[clip] || REEL_PLAYLIST[0];
  const host = byId[active.id]?.host || byId.ayurmuni?.host || "ayurmuni.com";
  const showStill = reduceMotion || !active.src;

  useEffect(() => {
    if (prefersReducedMotion() || navigator.connection?.saveData) {
      setReduceMotion(true);
      return undefined;
    }
    if (!active.src) {
      const timer = window.setTimeout(() => setClip((i) => (i + 1) % REEL_PLAYLIST.length), active.holdMs || 5000);
      return () => window.clearTimeout(timer);
    }
    const v = video.current;
    if (!v) return undefined;
    let visible = true;
    const tryPlay = () => {
      if (!visible || document.hidden) return;
      v.muted = true;
      const q = v.play?.();
      if (q && q.catch) q.catch(() => {});
    };
    const onEnded = () => setClip((i) => (i + 1) % REEL_PLAYLIST.length);
    const onPause = () => {
      if (!visible || document.hidden) return;
      window.setTimeout(tryPlay, 40);
    };
    v.addEventListener("ended", onEnded);
    v.addEventListener("pause", onPause);
    v.addEventListener("canplay", tryPlay);
    tryPlay();
    const io = new IntersectionObserver(([e]) => {
      visible = !!e.isIntersecting;
      if (visible) tryPlay();
      else if (!v.paused) v.pause();
    }, { rootMargin: "280px 0px", threshold: 0.01 });
    io.observe(v);
    const onVis = () => {
      if (!document.hidden) tryPlay();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      v.removeEventListener("ended", onEnded);
      v.removeEventListener("pause", onPause);
      v.removeEventListener("canplay", tryPlay);
      document.removeEventListener("visibilitychange", onVis);
      io.disconnect();
    };
  }, [active.src, active.holdMs, clip]);

  return (
    <figure className="frame hero__reel" style={{ margin: 0 }}>
      <div className="frame__bar" aria-hidden="true">
        <span className="frame__dots">
          <i />
          <i />
          <i />
        </span>
        <span className="frame__url">{host}</span>
        <span className="hero__rec">Live site</span>
      </div>
      <div className="frame__media">
        {showStill ? (
          <img src={pub(active.poster)} alt={`${byId[active.id]?.name || "Product"} from the live site`} />
        ) : (
          <video
            key={active.src}
            ref={video}
            src={pub(active.src)}
            poster={pub(active.poster)}
            muted
            playsInline
            autoPlay
            preload="auto"
            loop={REEL_PLAYLIST.length < 2}
            aria-label="Showreel recorded from the live AyurMuni and Consult AI websites"
          />
        )}
      </div>
    </figure>
  );
}

/* Sections that can follow the hero, in page order, with the Homepage layout switch that hides each. */
const AFTER_HERO = [
  ["showStatement", "#statement"],
  ["showWork", "#work"],
  ["showServices", "#services"],
  ["showIndustries", "#industries"],
  ["showFounder", "#leadership"],
  ["showDifference", "#difference"],
  ["showFaq", "#faq"],
];

export default function HomeHero() {
  const { projects: PROJECTS } = useCmsProjectMap();
  const heroContent = useSection("hero");
  const layout = useSection("homepage");
  // Missing (older saved content) counts as on, like the other homepage switches.
  const showShowreel = layout.showShowreel !== false;
  const nextAfter = AFTER_HERO.find(([flag]) => layout[flag] !== false);
  const cueHref = showShowreel ? "#showreel" : nextAfter ? nextAfter[1] : null;

  const onCueClick = (e) => {
    // Everything below the hero is hidden: scroll to whatever follows the hero (normally the footer).
    if (cueHref) return;
    const next = hero.current && hero.current.nextElementSibling;
    if (!next) return;
    e.preventDefault();
    next.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  };
  const stage = useRef(null);
  const hero = useRef(null);

  // Scroll-linked: the film dims and drifts as the hero leaves; the product
  // stage straightens out of a slight tilt as it arrives. Transforms only.
  useEffect(() => {
    const el = stage.current;
    const h = hero.current;
    if (!el || !h || prefersReducedMotion()) {
      el?.style.setProperty("--p", "1");
      return undefined;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight || 1;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--p", Math.min(1, Math.max(0, 1 - (r.top - vh * 0.2) / (vh * 0.7))).toFixed(3));
      const hr = h.getBoundingClientRect();
      h.style.setProperty("--hp", Math.min(1, Math.max(0, -hr.top / Math.max(1, hr.height))).toFixed(3));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [showShowreel]);

  return (
    <>
      <section className="hero tone-night" data-tone="dark" aria-label="AiMantra hero" ref={hero}>
        <HeroFilm />

        <div className="hero__foot hero-in" style={{ "--i": 6 }}>
          <div className="wrap hero__foot-in">
            <p className="hero__foot-label">
              <span className="chip chip--live">{heroContent.liveLabel || "Live in production"}</span>
            </p>
            <ul className="hero__proof">
              {PROJECTS.map((p) => (
                <li key={p.id}>
                  <Link to={p.caseStudy || `/projects#${p.id}`}>{p.short || p.name}</Link>
                </li>
              ))}
            </ul>
            <a
              href={cueHref || "#main"}
              onClick={onCueClick}
              className="hero__cue"
              aria-label={showShowreel ? "Scroll to the showreel" : "Scroll to the next section"}
            >
              <span aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {showShowreel && (
      <section id="showreel" className="reelsec" aria-label="Showreel recorded from our live products">
        <div className="wrap reelsec__head">
          <p className="reelsec__label">
            <span>Showreel</span> Recorded from the live sites, not mock-ups.
          </p>
          <TextLink to="/projects">All projects</TextLink>
        </div>
        <div className="wrap hero__stagewrap">
          <div className="hero__stage" ref={stage}>
            <div className="hero__rig">
              <div className="hero__main">
                <HeroReel />
              </div>
              <div className="hero__aside" />
            </div>
          </div>
        </div>
      </section>
      )}
    </>
  );
}
