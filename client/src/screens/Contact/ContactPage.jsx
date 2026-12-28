import { useEffect, useRef, useState } from "react";
import { Check, Clock, Copy, Mail, MapPin, Phone } from "lucide-react";
import { useLocation } from "../../navigation";
import { useCmsSite } from "../../data/cms";
import { Arrow, Eyebrow, TextLink, usePageMeta } from "../../ui/kit";
import Reveal from "../../ui/Reveal";
import ContactForm from "./ContactForm";
import { HOURS, NEXT_STEPS as DEFAULT_NEXT_STEPS, SOCIAL_LABELS, START_POINTS as DEFAULT_START_POINTS, TOPICS, goToForm, verifiedPhone } from "./contactData";
import { useSection } from "../../data/content";
import { CONTACT_PAGE } from "../../data/pages";
import "./contact.css";

function useContactContent() {
  const c = useSection("contact");
  return { START_POINTS: c.startPoints || DEFAULT_START_POINTS, NEXT_STEPS: c.nextSteps || DEFAULT_NEXT_STEPS };
}

const mergeIn = (d, c) => ({ ...d, ...(c && typeof c === "object" ? c : {}) });
/** Contact page headings and labels from Admin -> Content -> Contact page (copy), with the bundled copy filling any gap. */
function useContactPage() {
  const c = useSection("contactPage");
  const D = CONTACT_PAGE;
  const topics = mergeIn(D.topics, c.topics);
  if (!Array.isArray(topics.items)) topics.items = TOPICS;
  return {
    hero: mergeIn(D.hero, c.hero),
    rail: mergeIn(D.rail, c.rail),
    inquiry: mergeIn(D.inquiry, c.inquiry),
    start: mergeIn(D.start, c.start),
    topics,
    location: mergeIn(D.location, c.location),
  };
}

const DESCRIPTION =
  "Tell AiMantra what you're planning: a website, web application, mobile app or custom software. Send a project inquiry or email us. Ocus Medley, Saptagon Office, 9th Floor.";

export default function ContactPage() {
  usePageMeta("Contact", DESCRIPTION, "contact");
  const { hash } = useLocation();
  const site = useCmsSite();
  const phone = verifiedPhone(site);
  const [prefill, setPrefill] = useState(null);

  useEffect(() => {
    if (hash !== "#inquiry") return undefined;
    const t = window.setTimeout(() => {
      const first = document.getElementById("ctx-name") || document.getElementById("ctx-done");
      first?.focus({ preventScroll: true });
    }, 350);
    return () => window.clearTimeout(t);
  }, [hash]);

  const discuss = (topic) => (e) => {
    setPrefill({ key: `${topic.key}-${Date.now()}`, text: `I'd like to talk about ${topic.title.toLowerCase()}. ` });
    goToForm(e);
  };

  return (
    <main id="main" className="ctx">
      <Hero site={site} phone={phone} />
      <Inquiry site={site} prefill={prefill} />
      <StartAnywhere />
      <Topics onDiscuss={discuss} />
      <Location site={site} />
    </main>
  );
}

/* ---------- Hero + contact rail ---------- */
function Hero({ site, phone }) {
  const { hero: h } = useContactPage();
  return (
    <section className="ctx-hero page-top" aria-labelledby="ctx-title">
      <div className="ctx-hero__bg" aria-hidden="true">
        <svg className="ctx-hero__lines" viewBox="0 0 1440 760" preserveAspectRatio="none">
          <path className="ctx-draw" d="M-10 560 C 280 560, 420 300, 760 300 S 1180 120, 1450 100" stroke="var(--crimson-500)" />
          <path className="ctx-draw ctx-draw--2" d="M-10 610 C 320 600, 470 370, 800 365 S 1200 210, 1450 190" stroke="var(--blue-500)" />
        </svg>
      </div>
      <div className="wrap ctx-hero__grid">
        <div className="ctx-hero__copy">
          <div className="enter" style={{ "--e": 0 }}>
            <Eyebrow>{h.eyebrow}</Eyebrow>
          </div>
          <h1 id="ctx-title" className="ctx-hero__title">
            <span className="line-mask">
              <span style={{ "--l": 0 }}>{h.titleLine1}</span>
            </span>
            <span className="line-mask">
              <span style={{ "--l": 1 }}>
                <em>{h.titleAccent}</em>
              </span>
            </span>
          </h1>
          <p className="ctx-hero__lead enter" style={{ "--e": 2 }}>
            {h.lead}
          </p>
          <div className="ctx-hero__ctas enter" style={{ "--e": 3 }}>
            <a className="btn btn--brand" href="#inquiry" onClick={goToForm}>
              {h.ctaLabel}
              <Arrow />
            </a>
            {site.email && (
              <TextLink href={`mailto:${site.email}`} data-track-loc="contact_hero">
                {site.email}
              </TextLink>
            )}
          </div>
        </div>
        <Conversation />
      </div>
      <div className="wrap">
        <ContactRail site={site} phone={phone} />
      </div>
    </section>
  );
}

/** Illustrative thread: the three ways people start, and our reply. Decorative only. */
function Conversation() {
  const { START_POINTS } = useContactContent();
  const { hero: h } = useContactPage();
  return (
    <div className="ctx-chat enter" style={{ "--e": 2 }} aria-hidden="true">
      <div className="ctx-chat__bar">
        <span className="ctx-chat__dot" />
        <span>{h.chatTitle}</span>
        <span className="ctx-chat__to">{h.chatTo}</span>
      </div>
      <ul className="ctx-chat__list">
        {START_POINTS.map((s, i) => (
          <li key={s.key} className="ctx-bub ctx-bub--you" style={{ "--d": i }}>
            <b>{s.label}</b>
            {s.line.replace(/[\u201c\u201d]/g, "")}
          </li>
        ))}
        <li className="ctx-bub ctx-bub--us" style={{ "--d": 3 }}>
          <b>{h.chatName || "AiMantra"}</b>
          {h.chatReply}
        </li>
        <li className="ctx-typing" style={{ "--d": 4 }}>
          <i />
          <i />
          <i />
        </li>
      </ul>
    </div>
  );
}

function ContactRail({ site, phone }) {
  const [copied, setCopied] = useState(false);
  const { rail: R } = useContactPage();
  const socials = Object.entries(site.social || {}).filter(([, url]) => /^https?:\/\//i.test(url || ""));
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="ctx-rail enter" style={{ "--e": 4 }}>
      <h2 className="sr-only">Contact details</h2>
      <ul className="ctx-rail__list">
        {site.email && (
          <li>
            <Mail size={18} aria-hidden="true" />
            <span className="ctx-rail__label">{R.email}</span>
            <span className="ctx-rail__value">
              <a href={`mailto:${site.email}`} data-track-loc="contact_rail">{site.email}</a>
              {typeof navigator !== "undefined" && navigator.clipboard && (
                <button type="button" className="ctx-copy" onClick={copy} aria-label={copied ? "Email copied" : "Copy email address"}>
                  {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                  <span aria-hidden="true">{copied ? "Copied" : "Copy"}</span>
                </button>
              )}
              <span className="sr-only" aria-live="polite">
                {copied ? "Email address copied" : ""}
              </span>
            </span>
          </li>
        )}
        {phone && (
          <li>
            <Phone size={18} aria-hidden="true" />
            <span className="ctx-rail__label">{R.phone}</span>
            <span className="ctx-rail__value">
              <a href={`tel:${phone.href}`} data-track-loc="contact_rail">{phone.label}</a>
            </span>
          </li>
        )}
        {site.address && (
          <li>
            <MapPin size={18} aria-hidden="true" />
            <span className="ctx-rail__label">{R.office}</span>
            <span className="ctx-rail__value">
              <a href="#location">{site.address}</a>
            </span>
          </li>
        )}
        {(site.hours ?? HOURS) && (
        <li>
          <Clock size={18} aria-hidden="true" />
          <span className="ctx-rail__label">{R.hours}</span>
          <span className="ctx-rail__value">{site.hours ?? HOURS}</span>
        </li>
        )}
        {socials.length > 0 && (
          <li>
            <span className="ctx-rail__icon-txt" aria-hidden="true">
              in
            </span>
            <span className="ctx-rail__label">{R.follow}</span>
            <span className="ctx-rail__value ctx-rail__socials">
              {socials.map(([k, url]) => (
                <a key={k} href={url} target="_blank" rel="noopener noreferrer">
                  {SOCIAL_LABELS[k] || k}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ))}
            </span>
          </li>
        )}
      </ul>
    </div>
  );
}

/* ---------- Form ---------- */
function Inquiry({ site, prefill }) {
  const { NEXT_STEPS } = useContactContent();
  const { inquiry: Q } = useContactPage();
  return (
    <section className="section ctx-inq" id="inquiry" aria-labelledby="ctx-inq-title" tabIndex={-1}>
      <div className="wrap ctx-inq__grid">
        <div className="ctx-inq__aside">
          <Reveal>
            <Eyebrow index="01">{Q.eyebrow}</Eyebrow>
          </Reveal>
          <Reveal delay={1} as="h2" id="ctx-inq-title" className="ctx-h2">
            {Q.titleLead} <em>{Q.titleAccent}</em>
          </Reveal>
          <Reveal delay={2} as="p" className="ctx-inq__lead">
            {Q.lead}
          </Reveal>
          <ol className="ctx-steps">
            {NEXT_STEPS.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i + 2}>
                <span className="ctx-steps__num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>
                  <b>{s.title}</b>
                  {s.text}
                </span>
              </Reveal>
            ))}
          </ol>
          {site.email && (
            <Reveal delay={4} as="p" className="ctx-inq__alt">
              {Q.emailPrompt} <a href={`mailto:${site.email}`} data-track-loc="contact_faq">{site.email}</a>
            </Reveal>
          )}
        </div>
        <Reveal delay={1} className="ctx-card">
          <ContactForm siteEmail={site.email} prefill={prefill} />
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- Not sure where to start ---------- */
function StartAnywhere() {
  const { START_POINTS } = useContactContent();
  const { start: S } = useContactPage();
  if (!START_POINTS.length) return null;
  return (
    <section className="section ctx-start" aria-labelledby="ctx-start-title">
      <div className="wrap ctx-start__grid">
        <div className="ctx-start__head">
          <Reveal>
            <Eyebrow index="02">{S.eyebrow}</Eyebrow>
          </Reveal>
          <Reveal delay={1} as="h2" id="ctx-start-title" className="ctx-h2">
            {S.titleLead} <em>{S.titleAccent}</em>
          </Reveal>
          <Reveal delay={2} as="p" className="ctx-start__lead">
            {S.lead}
          </Reveal>
          <Reveal delay={3}>
            <a className="btn btn--ghost" href="#inquiry" onClick={goToForm}>
              {S.ctaLabel}
              <Arrow />
            </a>
          </Reveal>
        </div>
        <ul className="ctx-openers">
          {START_POINTS.map((s, i) => (
            <Reveal as="li" key={s.key} delay={i + 1} className={`ctx-opener ctx-opener--${i + 1}`}>
              <span className="ctx-opener__label">{s.label}</span>
              <p className="ctx-opener__line">{s.line}</p>
              <p className="ctx-opener__bring">
                <span>{S.bringLabel}</span> {s.bring}
              </p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- What we can discuss: a selectable map of topics ---------- */
const ring = (n) =>
  Array.from({ length: n }, (_, i) => {
    const a = (-90 + (i * 360) / Math.max(1, n)) * (Math.PI / 180);
    return { x: 160 + Math.cos(a) * 118, y: 160 + Math.sin(a) * 118 };
  });

const TOPIC_INTERVAL = 3000;

function Topics({ onDiscuss }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [hidden, setHidden] = useState(false);
  const stageRef = useRef(null);
  const { topics: TP, start: S } = useContactPage();
  const TOPICS = TP.items.map((x, i) => ({ ...x, key: x.key || "topic-" + i }));
  const count = TOPICS.length;
  const RING = ring(count);
  const selected = TOPICS[active] ? active : 0;
  const t = TOPICS[selected];

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, [count > 0]);

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const running = count > 1 && !paused && inView && !hidden;

  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setTimeout(() => setActive((cur) => (cur + 1) % count), TOPIC_INTERVAL);
    return () => window.clearTimeout(timer);
  }, [running, active, count]);

  const onKey = (e) => {
    const n = TOPICS.length;
    if (!n) return;
    let next = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (selected + 1) % n;
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (selected - 1 + n) % n;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = n - 1;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    document.getElementById(`ctx-topic-${TOPICS[next].key}`)?.focus();
  };
  if (!count) return null;
  return (
    <section className="section ctx-topics" aria-labelledby="ctx-topics-title">
      <div className="wrap">
        <div className="ctx-topics__head">
          <Reveal>
            <Eyebrow index="03">{TP.eyebrow}</Eyebrow>
          </Reveal>
          <Reveal delay={1} as="h2" id="ctx-topics-title" className="ctx-h2">
            {TP.titleLead} <em>{TP.titleAccent}</em>
          </Reveal>
        </div>
        <div
          ref={stageRef}
          className="ctx-topics__stage"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={(e) => {
            if (e.target.matches?.(":focus-visible")) setPaused(true);
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false);
          }}
        >
          <div className="ctx-topics__list" role="tablist" aria-label="Discussion topics" aria-orientation="vertical" onKeyDown={onKey}>
            {TOPICS.map((x, i) => (
              <button
                key={x.key}
                id={`ctx-topic-${x.key}`}
                type="button"
                role="tab"
                aria-selected={i === selected}
                aria-controls="ctx-topic-panel"
                tabIndex={i === selected ? 0 : -1}
                className={`ctx-topic${i === selected ? " is-active" : ""}`}
                onClick={() => setActive(i)}
                onPointerEnter={(e) => {
                  if (e.pointerType !== "touch") setActive(i);
                }}
              >
                <span className="ctx-topic__num">{String(i + 1).padStart(2, "0")}</span>
                <span className="ctx-topic__title">{x.title}</span>
              </button>
            ))}
          </div>
          <div className="ctx-topics__panel" id="ctx-topic-panel" role="tabpanel" aria-labelledby={`ctx-topic-${t.key}`}>
            <svg className="ctx-orbit" viewBox="0 0 320 320" aria-hidden="true">
              <circle className="ctx-orbit__ring" cx="160" cy="160" r="118" />
              <circle className="ctx-orbit__ring ctx-orbit__ring--in" cx="160" cy="160" r="64" />
              {RING.map((p, i) => (
                <g key={TOPICS[i].key} className={i === selected ? "is-on" : ""}>
                  <line className="ctx-orbit__spoke" x1="160" y1="160" x2={p.x} y2={p.y} />
                  <circle
                    className="ctx-orbit__node"
                    cx={p.x}
                    cy={p.y}
                    r={i === selected ? 11 : 6}
                    onClick={() => setActive(i)}
                  />
                </g>
              ))}
              <circle className="ctx-orbit__core" cx="160" cy="160" r="30" />
              <text x="160" y="165" textAnchor="middle" className="ctx-orbit__label">
                {TP.centerLabel}
              </text>
            </svg>
            <div className="ctx-topics__stack">
              {TOPICS.map((item, idx) => {
                const on = idx === selected;
                return (
                  <div
                    key={item.key}
                    className={`ctx-topics__copy${on ? " is-on" : ""}`}
                    aria-hidden={!on}
                  >
                    <span className="ctx-topics__index">
                      {String(idx + 1).padStart(2, "0")} / {String(TOPICS.length).padStart(2, "0")}
                    </span>
                    <h3 className="ctx-topics__title">{item.title}</h3>
                    <p className="ctx-topics__line">{item.line}</p>
                    <p className="ctx-topics__bring">
                      <span>{S.bringLabel}</span> {item.bring}
                    </p>
                    <a
                      className="btn btn--sm"
                      href="#inquiry"
                      tabIndex={on ? undefined : -1}
                      onClick={onDiscuss(item)}
                    >
                      {TP.buttonLabel}
                      <Arrow />
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Location: static preview, Google Maps only on request ---------- */
function Location({ site }) {
  const [live, setLive] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const { location: LC } = useContactPage();
  if (!site.address) return null;
  // Prefer exact coordinates so Google drops a pin on the office, not a vague area.
  const pin =
    site.mapLat != null && site.mapLng != null
      ? `${site.mapLat},${site.mapLng}`
      : "28.466706,76.969539";
  const embed = `https://maps.google.com/maps?q=${encodeURIComponent(pin)}&z=17&output=embed`;
  return (
    <section className="section ctx-loc" id="location" aria-labelledby="ctx-loc-title">
      <div className="wrap ctx-loc__grid">
        <Reveal mask className="ctx-map">
          {live ? (
            <>
              {!mapLoaded && <span className="skel ctx-map__skel" aria-hidden="true" />}
              <iframe
                className="ctx-map__frame"
                src={embed}
                title={`Map of ${site.address}`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                onLoad={() => setMapLoaded(true)}
              />
            </>
          ) : (
            <div className="ctx-map__preview">
              <svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <path className="ctx-map__water" d="M-10 330 C 120 300, 210 360, 330 330 S 520 250, 650 280 L 650 410 L -10 410 Z" />
                <g className="ctx-map__roads">
                  <path d="M-10 120 L 650 70" />
                  <path d="M-10 230 C 200 210, 420 250, 650 200" />
                  <path d="M120 -10 L 190 410" />
                  <path d="M330 -10 C 300 140, 360 260, 330 410" />
                  <path d="M520 -10 L 470 410" />
                </g>
                <g className="ctx-map__minor">
                  <path d="M-10 170 L 650 140" />
                  <path d="M-10 280 L 650 250" />
                  <path d="M250 -10 L 270 410" />
                  <path d="M420 -10 L 405 410" />
                  <path d="M60 -10 L 80 410" />
                  <path d="M590 -10 L 575 410" />
                </g>
              </svg>
              <span className="ctx-map__pin" aria-hidden="true">
                <MapPin size={22} />
              </span>
              <button type="button" className="btn btn--sm ctx-map__load" onClick={() => setLive(true)}>
                {LC.mapButton}
              </button>
            </div>
          )}
        </Reveal>
        <div className="ctx-loc__copy">
          <Reveal>
            <Eyebrow index="04">{LC.eyebrow}</Eyebrow>
          </Reveal>
          <Reveal delay={1} as="h2" id="ctx-loc-title" className="ctx-h2">
            {LC.titlePrefix} <em>{site.address.split(",")[0].trim()}.</em>
          </Reveal>
          <Reveal delay={2} as="address" className="ctx-loc__addr">
            {site.address}
          </Reveal>
          {(site.hours ?? HOURS) && (
          <Reveal delay={2} as="p" className="ctx-loc__hours">
            <Clock size={16} aria-hidden="true" /> {site.hours ?? HOURS}
          </Reveal>
          )}
          <Reveal delay={3} className="ctx-loc__links">
            {site.mapsUrl && <TextLink href={site.mapsUrl}>{LC.mapsLink}</TextLink>}
            {LC.note && <p className="ctx-loc__note">{LC.note}</p>}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
