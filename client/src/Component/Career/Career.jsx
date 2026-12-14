"use client";

import { useRef, useState } from "react";
import { Link } from "../../navigation";
import { Eyebrow, TextLink, usePageMeta } from "../../ui/kit";
import Reveal from "../../ui/Reveal";
import { BrowserFrame, PhoneFrame, pub } from "../../ui/Media";
import ScreenSwitcher from "../../ui/ScreenSwitcher";
import { byId } from "../../data/work";
import { useCmsCareers, useCmsSite } from "../../data/cms";
import JobCard from "./JobCard";
import ApplicationForm from "./ApplicationForm";
import ServicesOverview from "../../screens/Services/ServicesOverview";
import "./career.css";

const DESCRIPTION =
  "Careers at AiMantra, Gurugram. Build websites, web and mobile apps and custom software used every day, from AyurMuni and Consult AI to enterprise HR, bid and reporting portals. Send a general application.";

/* Why work with us: every line points at something real on this site. */
const REASONS = [
  {
    id: "projects",
    title: "Meaningful Projects",
    text: "Work on software people use every day: an Ayurveda consultation platform, a tender-intelligence workspace for civil contractors, and the HR, bid and project-reporting portals teams sign into each morning.",
    proof: "AyurMuni · Consult AI · CIPL HRMS · BD Portal · DPR Portal",
    visual: { kind: "browser", url: "ayurmuni.com", src: "/work/ayurmuni-desktop.webp", alt: "AyurMuni home page" },
  },
  {
    id: "learning",
    title: "Continuous Learning",
    text: "Every project is a new domain. Ayurveda one month, civil tenders, payroll or railway project reporting the next. You learn how a business really works, not just a new framework.",
    proof: "Consult AI turns long tender documents into structured criteria.",
    visual: { kind: "browser", url: "civilmantra.consult-ai.in", src: "/about/consultai-workflow.webp", alt: "Consult AI product workflow, from tender discovery to bid strategy", ratio: "1301 / 358" },
  },
  {
    id: "freedom",
    title: "Creative Freedom",
    text: "Problem before pixels. When a process doesn't fit a template, we design software that fits the process, so questioning the brief and proposing a better way is part of the job.",
    proof: "AyurMuni turns Ayurveda's Prakriti framework into a guided online assessment.",
    visual: { kind: "phone", src: "/work/ayurmuni-mobile.webp", alt: "AyurMuni on a phone" },
  },
  {
    id: "collab",
    title: "Collaborative Culture",
    text: "Strategy, design, engineering and support sit in one team, close to the people who will use the software. You hear the problem first-hand, not through layers.",
    proof: "One team designs and engineers every product on this site.",
    visual: {
      kind: "screens",
      url: "cipl.aimantrahrms.com",
      screens: byId.hrms.screens,
      ratio: byId.hrms.screensRatio,
      label: "CIPL HRMS screens",
    },
  },
  {
    id: "growth",
    title: "Professional Growth",
    text: "Own a surface, ship it, and take the next one. Short, visible cycles and regular demos mean your work reaches real users, and you see what it changes.",
    proof: "The BD Portal follows every bid from New Tenders to Financial.",
    visual: { kind: "browser", url: "businessdevelopment.aimantra.co", src: "/work/bd-tender-dashboard.png", alt: "BD Portal Tender Dashboard", ratio: "1355 / 586" },
  },
  {
    id: "innovation",
    title: "Innovation-Driven Environment",
    text: "AI, automation and new frameworks go in where they save someone real time, like pulling eligibility criteria out of a long tender document. Never as decoration.",
    proof: "Consult AI uses AI to extract eligibility criteria from tender documents.",
    visual: { kind: "browser", url: "civilmantra.consult-ai.in", src: "/work/consultai-desktop.webp", alt: "Consult AI landing page" },
  },
];

const DOMAINS = ["Ayurveda & wellness", "Civil tenders", "HR & payroll", "Railway projects", "Bid pipelines", "Highways & ropeways"];

export default function Career() {
  usePageMeta("Careers", DESCRIPTION);
  const formRef = useRef(null);
  const { data: openings, loading } = useCmsCareers();
  const hasOpenings = openings.length > 0;

  const applyFor = (job) => {
    formRef.current?.setPosition(job.title);
    const el = document.getElementById("apply");
    el?.scrollIntoView({ behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    window.setTimeout(() => document.querySelector("#apply input[name='fullName']")?.focus({ preventScroll: true }), 600);
  };

  return (
    <main id="main" className="crx">
      <Hero hasOpenings={hasOpenings} />
      <WhySection />
      <ServicesOverview />
      <LifeSection />
      <Openings openings={openings} loading={loading} hasOpenings={hasOpenings} onApply={applyFor} />
      <ApplySection formRef={formRef} openings={openings} />
    </main>
  );
}

/* ---------- 1. Hero ---------- */
function Hero({ hasOpenings }) {
  return (
    <section className="crx-hero page-top" aria-labelledby="crx-title">
      <div className="crx-hero__bg" aria-hidden="true" />
      <div className="wrap crx-hero__grid">
        <div className="crx-hero__copy">
          <div className="enter" style={{ "--e": -3 }}>
            <Eyebrow>Careers · Gurugram</Eyebrow>
          </div>
          <h1 id="crx-title" className="crx-hero__title">
            <span className="line-mask">
              <span style={{ "--l": 0 }}>Build Your Future.</span>
            </span>
            <span className="line-mask">
              <span style={{ "--l": 1 }} className="crx-hero__em">
                Create What's Next.
              </span>
            </span>
          </h1>
          <p className="crx-hero__lead enter" style={{ "--e": 1 }}>
            At AiMantra, we believe great technology starts with great people. Bring your ideas, curiosity, and ambition —
            and build meaningful digital experiences with us.
          </p>
          <div className="crx-hero__ctas enter" style={{ "--e": 2 }}>
            <a className="btn btn--brand" href={hasOpenings ? "#openings" : "#apply"}>
              Explore Opportunities
              <span className="btn__arrow" aria-hidden="true">
                ↓
              </span>
            </a>
            <a className="btn btn--ghost" href="#apply">
              Let's Connect
            </a>
          </div>
          <p className="crx-hero__work enter" style={{ "--e": 3 }}>
            <span>What you'd work on</span>
            <Link to="/projects#ayurmuni">AyurMuni</Link>
            <Link to="/projects#consultai">Consult AI</Link>
            <Link to="/projects/hrms">CIPL HRMS</Link>
            <Link to="/projects#bd">BD Portal</Link>
            <Link to="/projects#dpr">DPR Portal</Link>
          </p>
        </div>

        <div className="crx-hero__stage enter" style={{ "--e": 1 }} aria-hidden="true">
          <svg className="crx-path" viewBox="0 0 560 460" preserveAspectRatio="none">
            <defs>
              <linearGradient id="crx-pg" x1="0" x2="1" y1="1" y2="0">
                <stop offset="0" stopColor="var(--crimson-500)" />
                <stop offset="1" stopColor="var(--blue-500)" />
              </linearGradient>
            </defs>
            <path className="crx-path__line" d="M40 420 C 120 400, 110 300, 190 290 S 300 250, 320 170 S 430 60, 530 40" stroke="url(#crx-pg)" />
          </svg>
          <div className="crx-hero__desk">
            <BrowserFrame url="dpr.aimantra.co" src="/work/dpr-project-dashboard.png" alt="" ratio="1487 / 672" eager light />
          </div>
          <div className="crx-hero__phone">
            <PhoneFrame src="/work/consultai-mobile.webp" alt="" eager />
          </div>
          <span className="crx-node crx-node--1">
            <i>01</i> Curiosity
          </span>
          <span className="crx-node crx-node--2">
            <i>02</i> Ideas
          </span>
          <span className="crx-node crx-node--3">
            <i>03</i> Craft
          </span>
          <span className="crx-node crx-node--4">
            <i>04</i> Live in production
          </span>
        </div>
      </div>
    </section>
  );
}

/* ---------- 2. Why work with us: editorial list + sticky spotlight ---------- */
function WhySection() {
  const [active, setActive] = useState(0);
  const r = REASONS[active];
  return (
    <section id="why" className="section crx-why" aria-labelledby="crx-why-title">
      <div className="wrap">
        <header className="shead">
          <Reveal className="shead__label">
            <Eyebrow index="01">Why work with AiMantra</Eyebrow>
          </Reveal>
          <Reveal delay={1} className="shead__title">
            <h2 id="crx-why-title" className="t-h2">
              Real products, real users, and room to do your best work.
            </h2>
          </Reveal>
          <Reveal delay={2} className="shead__aside">
            <p>Six reasons, each one pointing at something you can open on this site today.</p>
          </Reveal>
        </header>

        <div className="crx-why__grid">
          <ol className="crx-why__list">
            {REASONS.map((item, i) => (
              <Reveal
                as="li"
                key={item.id}
                delay={i % 3}
                className={`crx-why__item row-fx ${i === active ? "is-on" : ""}`.trim()}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
              >
                <button type="button" className="crx-why__btn" aria-pressed={i === active} onClick={() => setActive(i)}>
                  <span className="crx-why__n">{String(i + 1).padStart(2, "0")}</span>
                  <span className="crx-why__title">{item.title}</span>
                  <span className="crx-why__plus" aria-hidden="true" />
                </button>
                <div className="crx-why__body">
                  <div className="crx-why__inner">
                    <p>{item.text}</p>
                    <p className="crx-why__proof">{item.proof}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>

          <Reveal delay={1} className="crx-why__spot" aria-hidden="true">
            <div className="crx-why__stage" key={r.id}>
              {r.visual.kind === "phone" ? (
                <div className="crx-why__phone">
                  <PhoneFrame src={r.visual.src} alt="" />
                </div>
              ) : r.visual.kind === "screens" ? (
                <ScreenSwitcher
                  url={r.visual.url}
                  screens={r.visual.screens}
                  ratio={r.visual.ratio}
                  label={r.visual.label}
                />
              ) : (
                <BrowserFrame url={r.visual.url} src={r.visual.src} alt="" ratio={r.visual.ratio} light />
              )}
            </div>
            <p className="crx-why__cap">
              <span>{String(active + 1).padStart(2, "0")}</span> {r.title}
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ---------- 3. Life at AiMantra: navy mosaic ---------- */
function LifeSection() {
  const CEO = useCmsSite().ceo;
  return (
    <section id="life" className="section crx-life tone-deep grain" data-tone="dark" aria-labelledby="crx-life-title">
      <div className="crx-life__glow" aria-hidden="true" />
      <div className="wrap">
        <header className="shead">
          <Reveal className="shead__label">
            <Eyebrow index="03">Life at AiMantra</Eyebrow>
          </Reveal>
          <Reveal delay={1} className="shead__title">
            <h2 id="crx-life-title" className="t-h2">
              How the work actually happens.
            </h2>
          </Reveal>
          <Reveal delay={2} className="shead__aside">
            <p>The way we work, shown through the products it has produced.</p>
          </Reveal>
        </header>

        <div className="crx-mosaic">
          <Reveal className="crx-tile crx-tile--build">
            <div className="crx-tile__text">
              <span className="crx-tile__k">Building real-world solutions</span>
              <h3>Five platforms, live in production.</h3>
              <p>AyurMuni, Consult AI, CIPL HRMS, the BD Portal and the DPR Portal: software real teams rely on, not demos.</p>
              <TextLink to="/projects">See the projects</TextLink>
            </div>
            <div className="crx-tile__media">
              <BrowserFrame url="businessdevelopment.aimantra.co" src="/work/bd-tender-dashboard.png" alt="BD Portal Tender Dashboard" ratio="1355 / 586" light />
            </div>
          </Reveal>

          <Reveal delay={1} className="crx-tile crx-tile--collab">
            <svg className="crx-venn" viewBox="0 0 220 140" aria-hidden="true">
              <circle cx="78" cy="70" r="52" />
              <circle cx="142" cy="70" r="52" />
              <circle cx="110" cy="44" r="40" className="crx-venn__c" />
              <text x="50" y="96">Design</text>
              <text x="134" y="96">Engineering</text>
              <text x="88" y="34">Users</text>
            </svg>
            <span className="crx-tile__k">Team collaboration</span>
            <h3>The people who'll use it are in the room.</h3>
            <p>Designers and engineers sit with the people doing the work, from the first conversation to launch.</p>
          </Reveal>

          <Reveal delay={2} className="crx-tile crx-tile--learn">
            <span className="crx-tile__k">Learning & knowledge sharing</span>
            <h3>Every domain gets written down.</h3>
            <p>Requirement maps, user flows and documented code, so the next person can pick up where you left off.</p>
            <ul className="crx-domains" aria-label="Domains we have built for">
              {DOMAINS.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="crx-tile crx-tile--solve">
            <div className="crx-tile__phone">
              <PhoneFrame src="/work/ayurmuni-mobile.webp" alt="AyurMuni on a phone" />
            </div>
            <div>
              <span className="crx-tile__k">Creative problem-solving</span>
              <h3>An ancient framework, turned into a guided online assessment.</h3>
              <p>AyurMuni turns Ayurveda's Prakriti body-type framework into something anyone can complete on a phone.</p>
            </div>
          </Reveal>

          <Reveal delay={1} className="crx-tile crx-tile--innovate">
            <span className="crx-tile__k">Innovation & experimentation</span>
            <h3>Prototype first, then build.</h3>
            <p>
              Ideas are clicked through as realistic prototypes before production code, so they are tested while they
              are cheap to change. AI goes in only where it removes a real task.
            </p>
            <div className="crx-tile__strip">
              <img src={pub("/about/consultai-workflow.webp")} alt="Consult AI workflow: discover tenders, examine specifications, evaluate bids" loading="lazy" decoding="async" width="1301" height="358" />
            </div>
          </Reveal>
        </div>

        <Reveal className="crx-founder">
          <img className="crx-founder__img" src={pub(CEO.image)} alt={`${CEO.name}, ${CEO.role}`} loading="lazy" decoding="async" width="954" height="960" />
          <blockquote>
            <p>“{CEO.quote}”</p>
            <footer>
              <b>{CEO.name}</b> · {CEO.role}, AiMantra
            </footer>
          </blockquote>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- 4. Openings ---------- */
function Openings({ openings, loading, hasOpenings, onApply }) {
  return (
    <section id="openings" className="section crx-open" aria-labelledby="crx-open-title">
      <div className="wrap">
        <header className="shead">
          <Reveal className="shead__label">
            <Eyebrow index="04">Opportunities</Eyebrow>
          </Reveal>
          <Reveal delay={1} className="shead__title">
            <h2 id="crx-open-title" className="t-h2">
              {hasOpenings ? "Open roles at AiMantra." : "Opportunities at AiMantra."}
            </h2>
          </Reveal>
          {hasOpenings && (
            <Reveal delay={2} className="shead__aside">
              <p>
                {openings.length} open {openings.length === 1 ? "role" : "roles"}. Apply to any of them with the form
                below.
              </p>
            </Reveal>
          )}
        </header>

        {loading && !hasOpenings ? (
          <p className="crx-open__loading t-soft" role="status">
            Loading open roles…
          </p>
        ) : hasOpenings ? (
          <div className="crx-jobs">
            {openings.map((job, i) => (
              <Reveal key={job.id} delay={i % 3}>
                <JobCard job={job} onApply={onApply} />
              </Reveal>
            ))}
          </div>
        ) : (
          <Reveal className="crx-empty">
            <div className="crx-empty__art" aria-hidden="true">
              <svg viewBox="0 0 200 200">
                <circle cx="100" cy="100" r="88" />
                <circle cx="100" cy="100" r="62" />
                <circle cx="100" cy="100" r="36" />
                <path className="crx-empty__sweep" d="M100 100 L100 12 A88 88 0 0 1 176 56 Z" />
                <circle className="crx-empty__dot" cx="146" cy="58" r="5" />
                <circle className="crx-empty__dot crx-empty__dot--b" cx="58" cy="132" r="4" />
                <circle cx="100" cy="100" r="6" className="crx-empty__core" />
              </svg>
            </div>
            <div className="crx-empty__copy">
              <span className="chip">No current openings</span>
              <h3>We're not hiring for a specific role right now.</h3>
              <p>
                New roles appear here as soon as they open. In the meantime, if you'd like to build websites, web and
                mobile apps or custom software with us, send a general application and tell us what you'd bring.
              </p>
              <div className="crx-empty__ctas">
                <a className="btn btn--brand" href="#apply">
                  Send a general application
                  <span className="btn__arrow" aria-hidden="true">
                    ↓
                  </span>
                </a>
                <TextLink to="/projects">See what we build</TextLink>
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}

/* ---------- 5. General application ---------- */
function ApplySection({ formRef, openings }) {
  return (
    <section id="apply" className="section crx-apply" aria-labelledby="crx-apply-title">
      <div className="wrap crx-apply__grid">
        <div className="crx-apply__side">
          <Reveal>
            <Eyebrow index="05">General application</Eyebrow>
          </Reveal>
          <Reveal delay={1}>
            <h2 id="crx-apply-title" className="t-h2">
              Don't See Your Role? Let's Talk.
            </h2>
          </Reveal>
          <Reveal delay={2}>
            <p className="crx-apply__lead">
              Tell us who you are, what you like to build and attach your resume. It goes straight to our team.
            </p>
          </Reveal>
          <Reveal as="ol" delay={2} className="crx-apply__steps" aria-label="What happens next">
            <li>
              <b>Send it once.</b> Your details and resume reach our team by email; your resume isn't published or
              stored on the website.
            </li>
            <li>
              <b>We read it.</b> We look at your experience and the kind of work you want to do.
            </li>
            <li>
              <b>We get in touch</b> if there's a fit, now or when a matching role opens.
            </li>
          </Reveal>
        </div>
        <Reveal delay={1} className="crx-apply__card">
          <ApplicationForm ref={formRef} positions={openings.map((j) => j.title)} />
        </Reveal>
      </div>
    </section>
  );
}
