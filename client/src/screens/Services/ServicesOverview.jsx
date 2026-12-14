import { Link } from "../../navigation";
import { Eyebrow } from "../../ui/kit";
import Reveal from "../../ui/Reveal";
import { useSection } from "../../data/content";
import ServiceArt from "./ServiceArt";
import "./services.css";

/*
 * "Four services. One team accountable for all of it." overview cards.
 * Lives on the Careers page; /career#services and /services redirect here.
 */
export default function ServicesOverview({ index = "02" }) {
  const content = useSection("servicesOverview");
  const cards = content.cards || [];
  return (
    <section id="services" className="section svx svx-overview" aria-labelledby="svx-ov-title">
      <div className="wrap">
        <header className="shead">
          <Reveal className="shead__label">
            <Eyebrow index={index}>{content.eyebrow}</Eyebrow>
          </Reveal>
          <Reveal delay={1} className="shead__title">
            <h2 id="svx-ov-title" className="t-h2">
              {content.title}
            </h2>
          </Reveal>
          <Reveal delay={2} className="shead__aside">
            <p>{content.aside}</p>
          </Reveal>
        </header>

        <ul className="svx-cards">
          {cards.map((s, i) => (
            <Reveal as="li" key={s.id} delay={i} className="svx-card-wrap">
              <Link className="svx-card" to="/#services-explorer" data-k={s.key} aria-labelledby={`${s.id}-card`}>
                <span className="svx-card__top">
                  <span className="svx-card__num">{s.num}</span>
                  <span className="svx-card__go" aria-hidden="true">
                    <svg viewBox="0 0 16 16" width="14" height="14">
                      <path d="M4 12L12 4M6 4h6v6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                    </svg>
                  </span>
                </span>
                <span className="svx-card__art">
                  <ServiceArt kind={s.key} />
                </span>
                <span className="svx-card__body">
                  <h3 id={`${s.id}-card`} className="svx-card__title">
                    {s.title}
                  </h3>
                  <span className="svx-card__text">{s.card}</span>
                </span>
                <span className="svx-card__tags">
                  {(s.tags || []).map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
