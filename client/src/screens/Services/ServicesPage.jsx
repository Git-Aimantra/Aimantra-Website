import { useId, useRef, useState } from "react";
import { Link } from "../../navigation";
import { ButtonLink, Eyebrow, TextLink, usePageMeta } from "../../ui/kit";
import Reveal from "../../ui/Reveal";
import { BrowserFrame, PhoneFrame } from "../../ui/Media";
import ScreenSwitcher from "../../ui/ScreenSwitcher";
import { byId } from "../../data/work";
import { SERVICE_DETAILS, STEPS, PILLARS, TECH_GROUPS } from "./serviceContent";
import { LineIcon } from "./ServiceArt";
import "../Home/home.css";
import "./services.css";

const DESCRIPTION =
  "Website development, web applications, mobile apps and custom software from AiMantra in Gurugram: one team from discovery to launch and support, with live products like AyurMuni, Consult AI, CIPL HRMS and the BD and DPR portals.";

const [WEB, APPS, MOBILE, SOFTWARE] = SERVICE_DETAILS;

export default function ServicesPage() {
  usePageMeta("Services", DESCRIPTION);
  return (
    <main id="main" className="svx">
      <Hero />
      <WebDive s={WEB} />
      <AppsDive s={APPS} />
      <MobileDive s={MOBILE} />
      <SoftwareDive s={SOFTWARE} />
      <ProcessSection />
      <WhySection />
      <TechSection />
    </main>
  );
}

/* ---------- A. Hero ---------- */
function Hero() {
  return (
    <section className="svx-hero page-top" aria-labelledby="svx-title">
      <HeroBackdrop />
      <div className="wrap svx-hero__grid">
        <div className="svx-hero__copy">
          <div className="enter" style={{ "--e": -3 }}>
            <Eyebrow>Services · Software studio, Gurugram</Eyebrow>
          </div>
          <h1 id="svx-title" className="svx-hero__title">
            <span className="line-mask">
              <span style={{ "--l": 0 }}>From the first click</span>
            </span>
            <span className="line-mask">
              <span style={{ "--l": 1 }}>
                to the <em className="svx-hero__em">systems behind it.</em>
              </span>
            </span>
          </h1>
          <p className="svx-hero__lead enter" style={{ "--e": 1 }}>
            Websites, web applications, mobile apps and custom software, designed and engineered by one team that
            learns how your business works before it writes a line of code.
          </p>
          <div className="svx-hero__ctas enter" style={{ "--e": 2 }}>
            <ButtonLink to="/contact">Let's Discuss Your Project</ButtonLink>
            <a className="btn btn--ghost" href="#svx-overview">
              Explore services
            </a>
          </div>
          <ul className="svx-hero__index enter" style={{ "--e": 3 }} aria-label="Our services">
            {SERVICE_DETAILS.map((s) => (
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
            <PhoneFrame src="/work/ayurmuni-mobile.webp" alt="AyurMuni on a phone" eager />
          </div>
          <span className="svx-tag svx-tag--a" aria-hidden="true">
            <i /> Web application
          </span>
          <span className="svx-tag svx-tag--b" aria-hidden="true">
            <i /> Mobile-first
          </span>
          <span className="svx-tag svx-tag--c" aria-hidden="true">
            <i /> Applied AI
          </span>
          <p className="svx-hero__caption">
            <span className="chip chip--live">Live</span> Real screens from Consult AI and AyurMuni.
          </p>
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

function TechRow({ items, label = "Technologies & capabilities" }) {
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

function OfferList({ items, cols = 2 }) {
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

function Proof({ proof, to }) {
  const p = byId[proof.id];
  return (
    <p className="svx-proof">
      <span className="chip chip--live">Live</span>
      <span>
        <b>{proof.label}.</b> {proof.text}
      </span>
      <TextLink to={to || (p?.caseStudy ?? `/projects#${proof.id}`)}>See the project</TextLink>
    </p>
  );
}

/* 01: Website: text left, live reel right, then before → after rows. */
function WebDive({ s }) {
  const p = byId[s.proof.id];
  return (
    <section id={s.id} className="section svx-dive svx-web" data-k={s.key} aria-labelledby={`${s.id}-title`}>
      <div className="wrap">
        <div className="svx-web__grid">
          <div className="svx-web__copy">
            <DiveHead s={s} index="02" />
            <Reveal delay={2}>
              <h3 className="svx-mini">What we offer</h3>
              <OfferList items={s.offer} />
            </Reveal>
          </div>
          <Reveal mask delay={1} className="svx-web__visual zoom">
            <BrowserFrame url={p.host} src={p.desktop} video={p.reel} poster={p.poster} alt={p.alt || "AyurMuni home page"} light />
          </Reveal>
        </div>

        <div className="svx-shift">
          <Reveal className="svx-shift__intro">
            <Eyebrow>Problems we solve</Eyebrow>
            <h3 className="svx-shift__title">From friction to a site that works.</h3>
          </Reveal>
          <div className="svx-shift__compare" role="table" aria-label="Before versus with AiMantra">
            <Reveal className="svx-shift__cols" role="row">
              <span className="svx-shift__leg" aria-hidden="true" />
              <span className="svx-shift__leg svx-shift__leg--before">Before</span>
              <span className="svx-shift__leg svx-shift__leg--after">With AiMantra</span>
            </Reveal>
            <ul className="svx-shift__body">
              {s.problems.map((r, i) => (
                <Reveal as="li" key={r.before} delay={i} className="svx-shift__row row-fx" role="row">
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
              ))}
            </ul>
          </div>
        </div>

        <div className="svx-dive__foot">
          <Reveal className="svx-approach">
            <h3 className="svx-mini">Our approach</h3>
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
function AppsDive({ s }) {
  const dpr = byId.dpr;
  return (
    <section id={s.id} className="section svx-dive svx-apps" data-k={s.key} aria-labelledby={`${s.id}-title`}>
      <div className="wrap">
        <div className="svx-apps__grid">
          <Reveal mask className="svx-apps__visual">
            <ScreenSwitcher url={dpr.host} screens={dpr.screens} ratio={dpr.screensRatio} label="DPR Portal screens" />
          </Reveal>
          <div className="svx-apps__copy">
            <DiveHead s={s} index="03" />
            <Reveal delay={2}>
              <OfferList items={s.offer} />
              <p className="svx-apps__note">
                Also live: <Link to="/projects#consultai">Consult AI</Link> and <Link to="/projects#bd">BD Portal</Link>
              </p>
            </Reveal>
          </div>
        </div>

        <div className="svx-value">
          {s.value.map((v, i) => (
            <Reveal key={v.title} delay={i} className="svx-value__item">
              <span className="svx-value__n">{String(i + 1).padStart(2, "0")}</span>
              <h3>{v.title}</h3>
              <p>{v.text}</p>
            </Reveal>
          ))}
        </div>

        <div className="svx-dive__foot">
          <Reveal className="svx-approach">
            <h3 className="svx-mini">Our approach</h3>
            <ol className="svx-flow" aria-label="How we build web applications">
              {s.steps.map((st, i) => (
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
function MobileDive({ s }) {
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
        <DiveHead s={s} index="04" align="center" />

        <div className="svx-mobile__stage">
          <Reveal className="svx-mobile__col">
            <h3 className="svx-mini">What we offer</h3>
            <OfferList items={s.offer} cols={1} />
          </Reveal>

          <div className="svx-mobile__phones">
            {s.phones.map((ph, i) => (
              <Reveal key={ph.src} delay={i + 1} className={`svx-mobile__slot svx-mobile__slot--${i}`}>
                <PhoneFrame src={ph.src} alt={ph.alt} />
                <span className="svx-mobile__label">{ph.label}</span>
              </Reveal>
            ))}
          </div>

          <Reveal delay={2} className="svx-mobile__col svx-mobile__col--right">
            <h3 className="svx-mini">Problems we solve</h3>
            <ul className="svx-plist">
              {s.problems.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </Reveal>
        </div>

        <div className="svx-mobile__value">
          {s.value.map((v, i) => (
            <Reveal key={v.title} delay={i} className="svx-mobile__vitem">
              <h3>{v.title}</h3>
              <p>{v.text}</p>
            </Reveal>
          ))}
        </div>

        <Reveal className="svx-mobile__foot">
          <TechRow items={s.tech} />
          <p className="svx-mobile__caption">Phone screens captured from the live Consult AI, AyurMuni and CIPL HRMS products.</p>
        </Reveal>
      </div>
    </section>
  );
}

/* 04: Custom software: a bento of screen, problems, value and approach. */
function SoftwareDive({ s }) {
  const bd = byId.bd;
  return (
    <section id={s.id} className="section svx-dive svx-soft" data-k={s.key} aria-labelledby={`${s.id}-title`}>
      <div className="wrap">
        <div className="svx-soft__head">
          <DiveHead s={s} index="05" />
          <Reveal delay={2} className="svx-soft__offer">
            <h3 className="svx-mini">What we offer</h3>
            <OfferList items={s.offer} cols={1} />
          </Reveal>
        </div>

        <div className="svx-bento">
          <div className="svx-bento__left">
            <Reveal mask className="svx-bento__screen">
              <ScreenSwitcher url={bd.host} screens={bd.screens} ratio={bd.screensRatio} label="BD Portal screens" />
            </Reveal>
            <Reveal className="svx-soft__proofs">
              <Proof proof={s.proof} />
              <ul className="svx-related" aria-label="More custom software we built">
                {s.related.map((r) => (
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
              <h3 className="svx-mini">Problems we solve</h3>
              <ul className="svx-plist">
                {s.problems.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={2} className="svx-bento__tile svx-bento__approach">
              <h3 className="svx-mini">Our approach</h3>
              <p>{s.approach}</p>
              <TechRow items={s.tech} />
            </Reveal>
          </div>

          {s.value.map((v, i) => (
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
  const [active, setActive] = useState(0);
  const tabs = useRef([]);
  const uid = useId();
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

  return (
    <section id="svx-process" className="section svx-process tone-crimson grain" data-tone="dark" aria-labelledby="svx-pr-title">
      <div className="wrap">
        <header className="shead">
          <Reveal className="shead__label">
            <Eyebrow index="06">How we work</Eyebrow>
          </Reveal>
          <Reveal delay={1} className="shead__title">
            <h2 id="svx-pr-title" className="t-h2">
              Seven steps, no surprises.
            </h2>
          </Reveal>
          <Reveal delay={2} className="shead__aside">
            <p>The same method for a website or an enterprise portal. Pick a step to see what happens and what you get.</p>
          </Reveal>
        </header>

        <Reveal className="svx-steps" style={{ "--p": active / (STEPS.length - 1) }}>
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
              <h4>What you get</h4>
              <ul>
                {step.outputs.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
              <h4>From you</h4>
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
  return (
    <section id="svx-why" className="section svx-why" aria-labelledby="svx-why-title">
      <div className="wrap svx-why__grid">
        <div className="svx-why__side">
          <Reveal>
            <Eyebrow index="07">Why AiMantra</Eyebrow>
          </Reveal>
          <Reveal delay={1}>
            <h2 id="svx-why-title" className="t-h2">
              Judged by what ships, not what's promised.
            </h2>
          </Reveal>
          <Reveal delay={2}>
            <p className="svx-why__lead">
              We would rather show you a product that's live than a number on a slide. Each reason below points to
              something you can open today.
            </p>
            <TextLink to="/projects">See all projects</TextLink>
          </Reveal>
        </div>
        <ol className="svx-why__list">
          {PILLARS.map((p, i) => (
            <Reveal as="li" key={p.id} delay={i % 3} className="svx-why__row row-fx">
              <span className="svx-why__icon" aria-hidden="true">
                <LineIcon name={p.id} />
              </span>
              <div>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </div>
              <p className="svx-why__proof">
                <span>Evidence</span>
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
  return (
    <section id="svx-tech" className="section svx-tech" aria-labelledby="svx-tech-title">
      <div className="wrap">
        <header className="shead">
          <Reveal className="shead__label">
            <Eyebrow index="08">Technology & expertise</Eyebrow>
          </Reveal>
          <Reveal delay={1} className="shead__title">
            <h2 id="svx-tech-title" className="t-h2">
              Modern technology, chosen for the problem.
            </h2>
          </Reveal>
          <Reveal delay={2} className="shead__aside">
            <p>Picked for the job rather than the trend, and kept to what we actually use in the products we ship.</p>
          </Reveal>
        </header>
        <div className="svx-tech__grid">
          {TECH_GROUPS.map((g, gi) => (
            <Reveal key={g.id} delay={gi} className="svx-tech__group card-fx">
              <h3 className="svx-tech__label">
                <span>{String(gi + 1).padStart(2, "0")}</span>
                {g.label}
              </h3>
              <ul>
                {g.items.map((it) => (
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
