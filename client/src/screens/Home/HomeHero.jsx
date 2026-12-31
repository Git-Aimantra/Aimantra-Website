import { lazy, Suspense } from "react";
import { TextLink } from "../../ui/kit";
import { useCmsProjectMap, useSection } from "../../data/cms";
import { sectionShown } from "../../data/visibility";
import HeroFilm from "./HeroFilm";
import NewYearCountdown from "./NewYearCountdown";
import { Link } from "../../navigation";

const DeckPlayer = lazy(() => import("./DeckPlayer"));

export default function HomeHero() {
  const { projects: PROJECTS } = useCmsProjectMap();
  const heroContent = useSection("hero");
  const layout = useSection("homepage");
  // Missing (older saved content) counts as on, like the other homepage switches.
  const deck = useSection("deck");
  const showHero = sectionShown(heroContent);
  // New Year countdown: on unless Admin -> Content -> Hero switches it off.
  const newYear = heroContent.newYear && typeof heroContent.newYear === "object" ? heroContent.newYear : {};
  const servicesPage = useSection("servicesPage");
  const showShowreel = sectionShown(deck) && layout.showShowreel !== false && (!Array.isArray(deck.slides) || deck.slides.length > 0);

  return (
    <>
      {showHero && (
      <section className="hero tone-night" data-tone="dark" aria-label="AiMantra hero">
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
        <NewYearCountdown enabled={newYear.enabled !== false} label={newYear.label} />
      </section>
      )}

      {showShowreel && (
      <section id="showreel" className="reelsec" aria-label="The AI Mantra presentation">
        <div className="wrap reelsec__head">
          <p className="reelsec__label">
            <span>Presentation</span> The AI Mantra story, from first lead to final reimbursement.
          </p>
          {sectionShown(servicesPage) && <TextLink to="/services">The platform</TextLink>}
        </div>
        <div className="wrap hero__stagewrap">
          <div className="hero__stage">
            <div className="hero__rig">
              <div className="hero__main">
                <Suspense fallback={<div className="hero__deck-skel" aria-hidden="true" />}>
                  <DeckPlayer />
                </Suspense>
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
