import { Eyebrow } from "../../ui/kit";
import Reveal from "../../ui/Reveal";
import ScrollWords from "../../ui/ScrollWords";
import { useCmsSite, useSection } from "../../data/cms";

/* Phrases, pillars and labels: Admin -> Content -> Statement (defaults in data/sections.js). */

export default function Statement() {
  const site = useCmsSite();
  const content = useSection("statement");
  const PHRASES = content.phrases || [];
  const PILLARS = content.pillars || [];
  return (
    <section id="statement" className="section statement" aria-labelledby="statement-title">
      <div className="statement__bg" aria-hidden="true" />
      <div className="wrap">
        <div className="statement__grid">
          <div className="statement__railwrap">
            <aside className="statement__rail">
              <Reveal>
                <Eyebrow index="01">{content.eyebrow}</Eyebrow>
              </Reveal>
              <span className="statement__read" aria-hidden="true">
                <span />
              </span>
              <Reveal delay={2} as="p" className="statement__tag">
                {site.tagline}
              </Reveal>
            </aside>
          </div>

          <ScrollWords phrases={PHRASES} className="statement__text" id="statement-title" sectionSelector=".statement" />

          <Reveal as="p" className="statement__sub">
            {content.subheading}
          </Reveal>
          <ol className="pillars">
            {PILLARS.map((p, i) => (
              <Reveal as="li" key={p.title} delay={i} className="pillars__item">
                <span className="pillars__n">0{i + 1}</span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
