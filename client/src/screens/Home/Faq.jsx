import { useState } from "react";
import Reveal from "../../ui/Reveal";
import { TextLink } from "../../ui/kit";
import { DEFAULT_SECTIONS, useSection } from "../../data/content";

/* Homepage "08 / FAQ" section, last on the homepage. */
/* Heading and questions: Admin -> Content -> FAQ; hardcoded fallback in data/sections.js. */

const FAQ_DEFAULTS = DEFAULT_SECTIONS.faq || {};

export default function Faq({ index = "08" }) {
  // Only one item open at a time; the first is open by default. null = all closed.
  const [open, setOpen] = useState(0);
  const content = useSection("faq");
  // If the API is down or DB FAQ items are empty, keep the bundled questions visible.
  const FAQS = content.items?.length ? content.items : FAQ_DEFAULTS.items || [];
  const lines = content.titleLines?.length ? content.titleLines : FAQ_DEFAULTS.titleLines || [];
  const eyebrow = content.eyebrow || FAQ_DEFAULTS.eyebrow;
  const titleAccent = content.titleAccent || FAQ_DEFAULTS.titleAccent;

  return (
    <section id="faq" className="section faqh" aria-labelledby="faq-title">
      <div className="faqh__bg" aria-hidden="true" />
      <div className="wrap faqh__grid">
        <div className="faqh__aside">
          <Reveal className="faqh__eyebrow">
            <span className="faqh__rule" aria-hidden="true" />
            <b>{index}</b>
            <span aria-hidden="true">/</span>
            <span>{eyebrow}</span>
          </Reveal>
          <Reveal delay={1} as="h2" id="faq-title" className="t-h2 faqh__title">
            {lines.map((line, i) => (
              <span key={i}>
                {line}
                <br />
              </span>
            ))}
            <span className="faqh__accent">{titleAccent}</span>
          </Reveal>
          <Reveal delay={2} className="faqh__lead">
            <p>Straight answers on margins, tenders, billing and site visibility, the questions consultancy leaders ask before they switch.</p>
            <TextLink to="/contact">Still unsure? Talk to us</TextLink>
          </Reveal>
        </div>

        <div className="faqh__list">
          {FAQS.map((item, i) => {
            const isOpen = open === i;
            const btnId = `faq-q-${i + 1}`;
            const panelId = `faq-a-${i + 1}`;
            const num = String(i + 1).padStart(2, "0");
            return (
              <Reveal
                key={item.q}
                delay={Math.min(i + 1, 5)}
                className={`faqh__item${isOpen ? " is-open" : ""}`}
                onPointerEnter={(e) => {
                  if (e.pointerType !== "touch") setOpen(i);
                }}
              >
                <h3 className="faqh__q">
                  <button
                    type="button"
                    id={btnId}
                    className="faqh__btn"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? null : i)}
                  >
                    <span className="faqh__num" aria-hidden="true">
                      {num}
                    </span>
                    <span className="faqh__label">{item.q}</span>
                    <span className="faqh__icon" aria-hidden="true">
                      <i />
                      <i />
                    </span>
                  </button>
                </h3>
                <div id={panelId} role="region" aria-labelledby={btnId} className="faqh__panel" aria-hidden={!isOpen}>
                  <div className="faqh__panel-in">
                    <p className="faqh__a">{item.a}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
