import { useEffect, useRef, useState } from "react";
import { Eyebrow } from "../../ui/kit";
import Reveal from "../../ui/Reveal";
import { pub } from "../../ui/Media";
import { prefersReducedMotion } from "../../ui/observe";
import { Link } from "../../navigation";
import { useCmsProjectMap, useCmsSite, useSection } from "../../data/cms";
import { ArrowRight } from "lucide-react";

/** Phrase set in italic Mantra Blue inside the quote (Admin -> Content -> Founder; skipped if the quote doesn't contain it). */
function cleanQuote(text = "") {
  return text.replace(/^[“"'\s]+|[”"'\s]+$/g, "");
}

function QuoteText({ text = "", emphasis = "" }) {
  const plain = cleanQuote(text);
  const i = emphasis ? plain.indexOf(emphasis) : -1;
  if (i < 0) return plain;
  return (
    <>
      {plain.slice(0, i)}
      <em>{emphasis}</em>
      {plain.slice(i + emphasis.length)}
    </>
  );
}

export default function Leadership({ index = "06", link = true }) {
  const [failed, setFailed] = useState(false);
  const frame = useRef(null);
  const site = useCmsSite();
  const CEO = site.ceo;
  const founder = useSection("founder");
  const { projects } = useCmsProjectMap();
  const servicesPage = useSection("servicesPage");
  const SERVICES = Array.isArray(servicesPage.details) ? servicesPage.details : [];
  const FACTS = [
    { n: String(projects.length).padStart(2, "0"), l: "Live products" },
    { n: String(SERVICES.length).padStart(2, "0"), l: "Platform layers" },
    { n: "GGN", l: "Gurugram studio" },
  ];

  // Gentle parallax: the portrait drifts a few percent inside its frame as the section passes.
  useEffect(() => {
    const el = frame.current;
    if (!el || prefersReducedMotion()) return undefined;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const p = Math.max(-1, Math.min(1, ((r.top + r.height / 2) / vh - 0.5) * 2));
      el.style.setProperty("--lp", p.toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="leadership" className="section lead" aria-labelledby="lead-title">
      <div className="lead__bg" aria-hidden="true" />
      <div className="wrap lead__grid">
        <Reveal mask className="lead__photo">
          <figure ref={frame} className="lead__frame">
            <span className="lead__plate" aria-hidden="true" />
            <span className="lead__rule" aria-hidden="true" />
            <div className="lead__img">
              {failed ? (
                <div className="lead__fallback" aria-hidden="true">
                  SB
                </div>
              ) : (
                <div className="lead__par">
                  <img
                    src={pub(CEO.image)}
                    alt={`${CEO.name}, ${CEO.role} of AiMantra`}
                    width="954"
                    height="960"
                    loading="lazy"
                    decoding="async"
                    onError={() => setFailed(true)}
                  />
                </div>
              )}
              <span className="lead__vignette" aria-hidden="true" />
            </div>
            <figcaption className="lead__caption">
              <span className="lead__caption-name">{CEO.name}</span>
              <span className="lead__caption-role">{CEO.role}</span>
            </figcaption>
          </figure>
        </Reveal>

        <div className="lead__copy">
          <Reveal>
            <Eyebrow index={index}>{founder.eyebrow}</Eyebrow>
          </Reveal>
          <Reveal delay={1} className="lead__who">
            <h2 id="lead-title" className="lead__name">
              {CEO.name}
            </h2>
            <p className="lead__role">{CEO.role}</p>
          </Reveal>
          <Reveal delay={2}>
            <blockquote className="lead__quote">
              <span className="lead__mark" aria-hidden="true">
                “
              </span>
              <p>
                <QuoteText text={CEO.quote} emphasis={founder.emphasis} />
              </p>
            </blockquote>
          </Reveal>
          <Reveal delay={3}>
            <p className="lead__body">{CEO.body}</p>
          </Reveal>
          <Reveal delay={3} as="ul" className="lead__facts" aria-label="AiMantra at a glance">
            {FACTS.map((f) => (
              <li key={f.l}>
                <b>{f.n}</b>
                <span>{f.l}</span>
              </li>
            ))}
          </Reveal>
          {link && (
            <Reveal delay={4} className="lead__sign">
              <Link className="lead__link" to="/about">
                About AiMantra
                <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
              </Link>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
