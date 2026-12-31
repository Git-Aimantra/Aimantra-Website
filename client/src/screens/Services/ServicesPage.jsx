import { useEffect, useId, useRef, useState } from "react";
import { Link } from "../../navigation";
import { ButtonLink, Eyebrow, TextLink, usePageMeta } from "../../ui/kit";
import Reveal from "../../ui/Reveal";
import { BrowserFrame, PhoneFrame } from "../../ui/Media";
import ScreenSwitcher from "../../ui/ScreenSwitcher";
import { useCmsProjectMap } from "../../data/cms";
import { SERVICE_DETAILS } from "./serviceContent";
import { useSection } from "../../data/content";
import { shownItems } from "../../data/visibility";
import { SERVICES_PAGE } from "../../data/pages";
import { LineIcon } from "./ServiceArt";
import { trackCta, trackServiceView } from "../../analytics/tracker";
import "../Home/home.css";
import "./services.css";

const DESCRIPTION =
  "The AI Mantra platform in four layers: Business Development & Design, People Management, Finance Management, and Site Execution & Tracking, from the first opportunity to the final reimbursement.";

const listOr = (v, fallback) => (Array.isArray(v) ? v : fallback);
const LAYOUT_KEYS = ["web", "apps", "mobile", "software"];

function resolveService(s, i) {
  const original = SERVICE_DETAILS.find((d) => d.id === s.id);
  const merged = { ...(original || {}), ...s };
  const layout = LAYOUT_KEYS.includes(merged.key) ? merged.key : original?.key || "web";
  return { ...merged, id: merged.id || `service-${i + 1}`, layout };
}

/** Services page copy from Admin -> Content -> Services page, with the bundled copy filling any gap. */
function useServicesPage() {
  const c = useSection("servicesPage");
  const D = SERVICES_PAGE;
  const details = listOr(c.details, D.details);
  return {
    hero: { ...D.hero, ...(c.hero || {}) },
    labels: { ...D.labels, ...(c.labels || {}) },
    details: shownItems(details.filter((s) => s && typeof s === "object")).map(resolveService),
    process: { ...D.process, ...(c.process || {}), steps: listOr(c.process && c.process.steps, D.process.steps) },
    why: { ...D.why, ...(c.why || {}), pillars: listOr(c.why && c.why.pillars, D.why.pillars) },
    tech: { ...D.tech, ...(c.tech || {}), groups: listOr(c.tech && c.tech.groups, D.tech.groups) },
  };
}

export default function ServicesPage() {
  usePageMeta("Platform", DESCRIPTION, "services");
  const { details } = useServicesPage();
  const layouts = { web: WebDive, apps: AppsDive, mobile: MobileDive, software: SoftwareDive };
  const trackedKey = details.map((s) => `${s?.id || s?.key || ""}:${s?.title || s?.name || ""}`).join("|");
  useEffect(() => {
    if (!trackedKey) return;
    trackedKey.split("|").forEach((entry) => {
      const [id, title] = entry.split(":");
      if (id) trackServiceView(id, title || id);
    });
  }, [trackedKey]);
  return (
    <main id="main" className="svx">
      <Hero />
      {details.map((s, i) => {
        const Layout = layouts[s.layout];
        return <Layout key={s.id} s={s} index={String(i + 2).padStart(2, "0")} />;
      })}
      <ProcessSection />
      <WhySection />
      <TechSection />
    </main>
  );
}

/* ---------- A. Hero ---------- */
function Hero() {
  const { hero: h, details } = useServicesPage();
  return (
    <section className="svx-hero page-top" aria-labelledby="svx-title">
      <HeroBackdrop />
      <div className="wrap svx-hero__grid">
        <div className="svx-hero__copy">
          <div className="enter" style={{ "--e": -3 }}>
            <Eyebrow>{h.eyebrow}</Eyebrow>
          </div>
          <h1 id="svx-title" className="svx-hero__title">
            <span className="line-mask">
              <span style={{ "--l": 0 }}>{h.titleLine1}</span>
            </span>
            <span className="line-mask">
              <span style={{ "--l": 1 }}>
                {h.titleLine2} <em className="svx-hero__em">{h.titleAccent}</em>
              </span>
            </span>
          </h1>
          <p className="svx-hero__lead enter" style={{ "--e": 1 }}>
            {h.lead}
          </p>
          <div className="svx-hero__ctas enter" style={{ "--e": 2 }}>
            <ButtonLink to={(h.ctaTo || "/contact") === "/contact" ? "/contact#inquiry" : h.ctaTo} onClick={() => trackCta(h.ctaLabel || "Services CTA", "services_hero")}>
              {h.ctaLabel}
            </ButtonLink>
          </div>
          <ul className="svx-hero__index enter" style={{ "--e": 3 }} aria-label="The four platform layers">
            {details.map((s) => (
              <li key={s.id} data-k={s.key}>
                <a href={`#${s.id}`}>
                  <b>{s.num}</b>
                  {s.short}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="svx-hero__stage enter" style={{ "--e": 1 }}>
          <div className="svx-hero__desk">
            <BrowserFrame
              url="civilmantra.consult-ai.in"
              src="/work/consultai-desktop.webp"
              alt="Consult AI tender-intelligence workspace landing page"
              eager
              light
            />
          </div>
          <div className="svx-hero__phone">
            <PhoneFrame src="/work/bd-mobile.webp" alt="BD Portal on a phone" eager />
          </div>
          {(h.tags || []).slice(0, 3).map((t, i) => (
            <span key={t + i} className={`svx-tag svx-tag--${"abc"[i]}`} aria-hidden="true">
              <i /> {t}
            </span>
          ))}
          {h.caption && (
            <p className="svx-hero__caption">
              <span className="chip chip--live">Live</span> {h.caption}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function HeroBackdrop() {
  return (
    <div className="svx-hero__bg" aria-hidden="true">
      <svg className="svx-hero__lines" viewBox="0 0 1440 640" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="svx-lg" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="var(--crimson-500)" stopOpacity="0" />
            <stop offset=".34" stopColor="var(--crimson-500)" stopOpacity=".55" />
            <stop offset=".35" stopColor="var(--blue-500)" stopOpacity=".55" />
            <stop offset="1" stopColor="var(--blue-500)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="svx-draw" d="M-40 470 C 260 380, 420 560, 720 430 S 1180 250, 1500 330" stroke="url(#svx-lg)" />
        <path className="svx-draw svx-draw--2" d="M-40 540 C 300 470, 520 620, 820 500 S 1220 360, 1500 420" stroke="url(#svx-lg)" />
      </svg>
    </div>
  );
}

/* ---------- C. Deep dives ---------- */
function DiveHead({ s, index, align }) {
  return (
    <div className={`svx-dhead ${align ? `svx-dhead--${align}` : ""}`.trim()}>
      <Reveal>
        <Eyebrow index={index}>{s.title}</Eyebrow>
      </Reveal>
      <Reveal delay={1}>
        <h2 id={`${s.id}-title`} className="svx-dhead__title">
          {s.headline}
        </h2>
      </Reveal>
      <Reveal delay={2}>
        <p className="svx-dhead__intro">{s.intro}</p>
      </Reveal>
    </div>
  );
}

function TechRow({ items = [], label }) {
  const L = useServicesPage().labels;
  label = label || L.tech;
  return (
    <div className="svx-techrow">
      <span className="svx-techrow__label">{label}</span>
      <ul>
        {items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  );
}

function OfferList({ items = [], cols = 2 }) {
  return (
    <ul className={`svx-offer svx-offer--c${cols}`}>
      {items.map((o) => (
        <li key={o}>
          <span className="svx-offer__tick" aria-hidden="true">
            <LineIcon name="check" size={14} />
          </span>
          {o}
        </li>
      ))}
    </ul>
  );
}

function useProofProject(proof) {
  const { byId } = useCmsProjectMap();
  return proof && proof.id && Object.prototype.hasOwnProperty.call(byId, proof.id) ? byId[proof.id] : null;
}

function Proof({ proof, to }) {
  const L = useServicesPage().labels;
  const p = useProofProject(proof);
  if (!proof || (!proof.label && !proof.text && !proof.id)) return null;
  const target = to || (p ? p.caseStudy || `/projects#${proof.id}` : null);
  return (
    <p className="svx-proof">
      <span className="chip chip--live">Live</span>
      <span>
        <b>{proof.label}.</b> {proof.text}
      </span>
      {target && <TextLink to={target}>{L.seeProject}</TextLink>}
    </p>
  );
}

function ProjectScreens({ p, className }) {
  if (!p || (!p.desktop && !p.screens?.length)) return null;
  return (
    <Reveal mask className={className}>
      {p.screens?.length ? (
        <ScreenSwitcher url={p.host} screens={p.screens} ratio={p.screensRatio} label={`${p.name} screens`} />
      ) : (
        <BrowserFrame url={p.host} src={p.desktop} alt={p.alt || p.name} light />
      )}
    </Reveal>
  );
}

const problemText = (p) => (p && typeof p === "object" ? p.after || p.before || "" : p);

/* 01: Website: text left, live reel right, then before → after rows. */
function WebDive({ s, index }) {
  const L = useServicesPage().labels;
  const p = useProofProject(s.proof);
  return (
    <section id={s.id} className="section svx-dive svx-web" data-k={s.key} aria-labelledby={`${s.id}-title`}>
      <div className="wrap">
        <div className="svx-web__grid">
          <div className="svx-web__copy">
            <DiveHead s={s} index={index} />
            <Reveal delay={2}>
              <h3 className="svx-mini">{L.offer}</h3>
              <OfferList items={s.offer} />
            </Reveal>
          </div>
          {p && (p.desktop || p.reel) && (
            <Reveal mask delay={1} className="svx-web__visual zoom">
              <BrowserFrame url={p.host} src={p.desktop} video={p.reel} poster={p.poster} alt={p.alt || "AyurMuni home page"} light />
            </Reveal>
          )}
        </div>

        <div className="svx-shift">
          <Reveal className="svx-shift__intro">
            <Eyebrow>{L.shiftEyebrow}</Eyebrow>
            <h3 className="svx-shift__title">{L.shiftTitle}</h3>
          </Reveal>
          <div className="svx-shift__compare" role="table" aria-label="Before versus with AiMantra">
            <Reveal className="svx-shift__cols" role="row">
              <span className="svx-shift__leg" aria-hidden="true" />
              <span className="svx-shift__leg svx-shift__leg--before">{L.before}</span>
              <span className="svx-shift__leg svx-shift__leg--after">{L.after}</span>
            </Reveal>
            <ul className="svx-shift__body">
              {(s.problems || []).map((problem, i) => {
                const r = problem && typeof problem === "object" ? problem : { before: problem, after: "" };
                return (
                <Reveal as="li" key={(r.before || "") + i} delay={i} className="svx-shift__row row-fx" role="row">
                  <span className="svx-shift__idx" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="svx-shift__before" role="cell">
                    <span>{r.before}</span>
                  </p>
                  <p className="svx-shift__after" role="cell">
                    {r.after}
                  </p>
                </Reveal>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="svx-dive__foot">
          <Reveal className="svx-approach">
            <h3 className="svx-mini">{L.approach}</h3>
            <p>{s.approach}</p>
          </Reveal>
          <Reveal delay={1} className="svx-dive__side">
            <TechRow items={s.tech} />
            <Proof proof={s.proof} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* 02: Web apps: screens left (one switchable frame), copy right, value strip and a flow. */
function AppsDive({ s, index }) {
  const L = useServicesPage().labels;
  const live = useProofProject(s.proof);
  const also = s.related || [];
  return (
    <section id={s.id} className="section svx-dive svx-apps" data-k={s.key} aria-labelledby={`${s.id}-title`}>
      <div className="wrap">
        <div className="svx-apps__grid">
          <ProjectScreens p={live} className="svx-apps__visual" />
          <div className="svx-apps__copy">
            <DiveHead s={s} index={index} />
            <Reveal delay={2}>
              <OfferList items={s.offer} />
              {also.length > 0 && (
                <p className="svx-apps__note">
                  Also live:{" "}
                  {also.map((r, i) => (
                    <span key={r.label}>
                      {i > 0 && (i === also.length - 1 ? " and " : ", ")}
                      <Link to={r.to}>{r.label}</Link>
                    </span>
                  ))}
                </p>
              )}
            </Reveal>
          </div>
        </div>

        <div className="svx-value">
          {(s.value || []).map((v, i) => (
            <Reveal key={v.title} delay={i} className="svx-value__item">
              <span className="svx-value__n">{String(i + 1).padStart(2, "0")}</span>
              <h3>{v.title}</h3>
              <p>{v.text}</p>
            </Reveal>
          ))}
        </div>

        <div className="svx-dive__foot">
          <Reveal className="svx-approach">
            <h3 className="svx-mini">{L.approach}</h3>
            <ol className="svx-flow" aria-label="How people management works">
              {(s.steps || []).map((st, i) => (
                <li key={st}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  {st}
                </li>
              ))}
            </ol>
            <p>{s.approach}</p>
          </Reveal>
          <Reveal delay={1} className="svx-dive__side">
            <TechRow items={s.tech} />
            <Proof proof={s.proof} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* 03: Mobile: dark stage, three phones centred between offer and problems. */
function MobileDive({ s, index }) {
  const L = useServicesPage().labels;
  return (
    <section
      id={s.id}
      className="section svx-dive svx-mobile tone-deep grain"
      data-k={s.key}
      data-tone="dark"
      aria-labelledby={`${s.id}-title`}
    >
      <div className="svx-mobile__glow" aria-hidden="true" />
      <div className="wrap">
        <DiveHead s={s} index={index} align="center" />

        <div className="svx-mobile__stage">
          <Reveal className="svx-mobile__col">
            <h3 className="svx-mini">{L.offer}</h3>
            <OfferList items={s.offer} cols={1} />
          </Reveal>

          <div className="svx-mobile__phones">
            {(s.phones || []).map((ph, i) => (
              <Reveal key={ph.src} delay={i + 1} className={`svx-mobile__slot svx-mobile__slot--${i}`}>
                <PhoneFrame src={ph.src} alt={ph.alt} />
                <span className="svx-mobile__label">{ph.label}</span>
              </Reveal>
            ))}
          </div>

          <Reveal delay={2} className="svx-mobile__col svx-mobile__col--right">
            <h3 className="svx-mini">{L.problems}</h3>
            <ul className="svx-plist">
              {(s.problems || []).map((p, i) => (
                <li key={i}>{problemText(p)}</li>
              ))}
            </ul>
          </Reveal>
        </div>

        <div className="svx-mobile__value">
          {(s.value || []).map((v, i) => (
            <Reveal key={v.title} delay={i} className="svx-mobile__vitem">
              <h3>{v.title}</h3>
              <p>{v.text}</p>
            </Reveal>
          ))}
        </div>

        <Reveal className="svx-mobile__foot">
          <TechRow items={s.tech} />
          {L.mobileCaption && <p className="svx-mobile__caption">{L.mobileCaption}</p>}
        </Reveal>
      </div>
    </section>
  );
}

/* 04: Custom software: a bento of screen, problems, value and approach. */
function SoftwareDive({ s, index }) {
  const L = useServicesPage().labels;
  const live = useProofProject(s.proof);
  return (
    <section id={s.id} className="section svx-dive svx-soft" data-k={s.key} aria-labelledby={`${s.id}-title`}>
      <div className="wrap">
        <div className="svx-soft__head">
          <DiveHead s={s} index={index} />
          <Reveal delay={2} className="svx-soft__offer">
            <h3 className="svx-mini">{L.offer}</h3>
            <OfferList items={s.offer} cols={1} />
          </Reveal>
        </div>

        <div className="svx-bento">
          <div className="svx-bento__left">
            <ProjectScreens p={live} className="svx-bento__screen" />
            <Reveal className="svx-soft__proofs">
              <Proof proof={s.proof} />
              <ul className="svx-related" aria-label="More live portals on the platform">
                {(s.related || []).map((r) => (
                  <li key={r.label}>
                    <Link to={r.to}>
                      <b>{r.label}</b>
                      <span>{r.text}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <div className="svx-bento__right">
            <Reveal delay={1} className="svx-bento__tile svx-bento__problems">
              <h3 className="svx-mini">{L.problems}</h3>
              <ul className="svx-plist">
                {(s.problems || []).map((p, i) => (
                  <li key={i}>{problemText(p)}</li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={2} className="svx-bento__tile svx-bento__approach">
              <h3 className="svx-mini">{L.approach}</h3>
              <p>{s.approach}</p>
              <TechRow items={s.tech} />
            </Reveal>
          </div>

          {(s.value || []).map((v, i) => (
            <Reveal key={v.title} delay={i} className="svx-bento__tile svx-bento__value card-fx">
              <span className="svx-bento__icon" aria-hidden="true">
                <LineIcon name={["business", "quality", "scale"][i]} />
              </span>
              <h3>{v.title}</h3>
              <p>{v.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- D. Process ---------- */
function ProcessSection() {
  const { process: P } = useServicesPage();
  const STEPS = P.steps;
  const [storedActive, setActive] = useState(0);
  const tabs = useRef([]);
  const uid = useId();
  const active = STEPS[storedActive] ? storedActive : 0;
  const step = STEPS[active];

  const onKey = (e) => {
    const last = STEPS.length - 1;
    let next = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = active === last ? 0 : active + 1;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = active === 0 ? last : active - 1;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = last;
    if (next !== null) {
      e.preventDefault();
      setActive(next);
      tabs.current[next]?.focus();
    }
  };

  if (!step) return null;
  return (
    <section id="svx-process" className="section svx-process tone-crimson grain" data-tone="dark" aria-labelledby="svx-pr-title">
      <div className="wrap">
        <header className="shead">
          <Reveal className="shead__label">
            <Eyebrow index="06">{P.eyebrow}</Eyebrow>
          </Reveal>
          <Reveal delay={1} className="shead__title">
            <h2 id="svx-pr-title" className="t-h2">
              {P.title}
            </h2>
          </Reveal>
          <Reveal delay={2} className="shead__aside">
            <p>{P.aside}</p>
          </Reveal>
        </header>

        <Reveal className="svx-steps" style={{ "--p": active / Math.max(1, STEPS.length - 1) }}>
          <div className="svx-steps__rail" role="tablist" aria-label="Our delivery process" onKeyDown={onKey}>
            <span className="svx-steps__track" aria-hidden="true">
              <span />
            </span>
            {STEPS.map((st, i) => (
              <button
                key={st.id}
                ref={(el) => (tabs.current[i] = el)}
                type="button"
                role="tab"
                id={`${uid}-t${i}`}
                aria-selected={i === active}
                aria-controls={`${uid}-panel`}
                tabIndex={i === active ? 0 : -1}
                className={`svx-steps__tab ${i === active ? "is-active" : ""} ${i < active ? "is-done" : ""}`.trim()}
                onClick={() => setActive(i)}
                onMouseEnter={() => setActive(i)}
              >
                <span className="svx-steps__dot" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="svx-steps__name">{st.title}</span>
              </button>
            ))}
          </div>

          <div className="svx-steps__panel" role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-t${active}`} key={step.id}>
            <div className="svx-steps__main">
              <span className="svx-steps__big" aria-hidden="true">
                {String(active + 1).padStart(2, "0")}
              </span>
              <div>
                <p className="svx-steps__lead">{step.lead}</p>
                <h3 className="svx-steps__title">{step.title}</h3>
                <p className="svx-steps__text">{step.text}</p>
              </div>
            </div>
            <div className="svx-steps__out">
              <h4>{P.outputsLabel}</h4>
              <ul>
                {(step.outputs || []).map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
              <h4>{P.youLabel}</h4>
              <p>{step.you}</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- E. Why AiMantra ---------- */
function WhySection() {
  const { why: Y, labels: L } = useServicesPage();
  if (!Y.pillars.length) return null;
  return (
    <section id="svx-why" className="section svx-why" aria-labelledby="svx-why-title">
      <div className="wrap svx-why__grid">
        <div className="svx-why__side">
          <Reveal>
            <Eyebrow index="07">{Y.eyebrow}</Eyebrow>
          </Reveal>
          <Reveal delay={1}>
            <h2 id="svx-why-title" className="t-h2">
              {Y.title}
            </h2>
          </Reveal>
          <Reveal delay={2}>
            <p className="svx-why__lead">
              {Y.lead}
            </p>
            {Y.linkLabel && <TextLink to="/projects">{Y.linkLabel}</TextLink>}
          </Reveal>
        </div>
        <ol className="svx-why__list">
          {Y.pillars.map((p, i) => (
            <Reveal as="li" key={p.id} delay={i % 3} className="svx-why__row row-fx">
              <span className="svx-why__icon" aria-hidden="true">
                <LineIcon name={p.id} />
              </span>
              <div>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </div>
              <p className="svx-why__proof">
                <span>{L.evidence}</span>
                {p.proof}
              </p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- F. Technology ---------- */
function TechSection() {
  const { tech: TG } = useServicesPage();
  if (!TG.groups.length) return null;
  return (
    <section id="svx-tech" className="section svx-tech" aria-labelledby="svx-tech-title">
      <div className="wrap">
        <header className="shead">
          <Reveal className="shead__label">
            <Eyebrow index="08">{TG.eyebrow}</Eyebrow>
          </Reveal>
          <Reveal delay={1} className="shead__title">
            <h2 id="svx-tech-title" className="t-h2">
              {TG.title}
            </h2>
          </Reveal>
          <Reveal delay={2} className="shead__aside">
            <p>{TG.aside}</p>
          </Reveal>
        </header>
        <div className="svx-tech__grid">
          {TG.groups.map((g, gi) => (
            <Reveal key={g.id} delay={gi} className="svx-tech__group card-fx">
              <h3 className="svx-tech__label">
                <span>{String(gi + 1).padStart(2, "0")}</span>
                {g.label}
              </h3>
              <ul>
                {(g.items || []).map((it) => (
                  <li key={it.name}>
                    <span className="svx-tech__mono" aria-hidden="true">
                      {it.mark}
                    </span>
                    <span>
                      <b>{it.name}</b>
                      <small>{it.note}</small>
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
