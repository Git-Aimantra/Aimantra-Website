import { useEffect, useRef } from "react";
import { TextLink } from "../../ui/kit";
import { prefersReducedMotion } from "../../ui/observe";
import { useCmsProjectMap, useSection } from "../../data/cms";
import HeroFilm from "./HeroFilm";
import DeckPlayer from "./DeckPlayer";
import { Link } from "../../navigation";

export default function HomeHero() {
  const { projects: PROJECTS } = useCmsProjectMap();
  const heroContent = useSection("hero");
  const layout = useSection("homepage");
  // Missing (older saved content) counts as on, like the other homepage switches.
  const showShowreel = layout.showShowreel !== false;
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
        <HeroFilm>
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
        </HeroFilm>
      </section>

      {showShowreel && (
      <section id="showreel" className="reelsec" aria-label="The AI Mantra presentation">
        <div className="wrap reelsec__head">
          <p className="reelsec__label">
            <span>Presentation</span> The AI Mantra story, from first lead to final reimbursement.
          </p>
          <TextLink to="/services">The platform</TextLink>
        </div>
        <div className="wrap hero__stagewrap">
          <div className="hero__stage" ref={stage}>
            <div className="hero__rig">
              <div className="hero__main">
                <DeckPlayer />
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
