import { useEffect, useRef, useState } from "react";
import { ButtonLink, Eyebrow, TextLink, Arrow, usePageMeta } from "../../ui/kit";
import { trackCta } from "../../analytics/tracker";
import Reveal from "../../ui/Reveal";
import ScrollWords from "../../ui/ScrollWords";
import { BrowserFrame, PhoneFrame, pub } from "../../ui/Media";
import { useCmsBlock, useCmsProjectMap, useCmsServices } from "../../data/cms";
import { Link } from "../../navigation";
// import Process from "../Home/Process";
// import Leadership from "../Home/Leadership"; // Founder & CMD section — temporarily off
import "../Home/home.css";
import "./about.css";

/* Same scroll-reveal accents as the homepage Approach statement. */
const STORY_PHRASES = [
  { t: "Every business runs on" },
  { t: "habits:", c: "em", glue: true },
  { t: "the register at the front desk, the spreadsheet only one person understands, the group chat that holds the real status." },
  { t: "We start there,", c: "em", glue: true },
  { t: "not with a feature list.", c: "em" },
];

const DESCRIPTION =
  "AiMantra is a software development company in Gurugram building websites, web applications, mobile apps and custom software, including AyurMuni, Consult AI and enterprise HRMS portals.";

/* The six live platforms, as listed in the story section below. */
const LIVE_PRODUCTS = [
  { id: "ayurmuni", name: "AyurMuni", to: "/projects#ayurmuni" },
  { id: "consultai", name: "Consult AI", to: "/projects#consultai" },
  { id: "hrms", name: "HRMS", to: "/projects/hrms" },
  { id: "bd", name: "BD Portal", to: "/projects#bd" },
  { id: "dpr", name: "DPR Portal", to: "/projects#dpr" },
  { id: "pms", name: "PMS Portal", to: "/projects/pms" },
];

/* Hero: same language as the Services and Careers heroes. One thread, drawn once,
   links the company's method (understand the work, then build software that fits it)
   to real product screens. */
function Hero() {
  return (
    <section className="ab-hero page-top" aria-labelledby="ab-title">
      <div className="ab-hero__bg" aria-hidden="true" />

      <div className="wrap ab-hero__grid">
        <div className="ab-hero__copy">
          <div className="enter" style={{ "--e": -3 }}>
            <Eyebrow>About AiMantra · Gurugram</Eyebrow>
          </div>
          <h1 id="ab-title" className="ab-hero__h">
            <span className="line-mask">
              <span style={{ "--l": 0 }}>We start with the work</span>
            </span>
            <span className="line-mask">
              <span style={{ "--l": 1 }} className="ab-hero__em">
                already in motion.
              </span>
            </span>
          </h1>
          <p className="ab-hero__lead enter" style={{ "--e": 1 }}>
            AiMantra is a software development company in Gurugram. We build websites, web applications, mobile apps and
            custom software — but what we really deliver is clarity: the moment a team stops chasing information and
            starts working with it.
          </p>
          <div className="ab-hero__ctas enter" style={{ "--e": 2 }}>
            <ButtonLink to="/contact" onClick={() => trackCta("Let's Discuss Your Project", "about_hero")}>
              Let's Discuss Your Project
            </ButtonLink>
            <a className="btn btn--ghost ab-hero__story" href="#ab-story-title">
              Our story
              <span className="btn__arrow" aria-hidden="true">
                ↓
              </span>
            </a>
          </div>
          <p className="ab-hero__products enter" style={{ "--e": 3 }}>
            <span>Six products, live today</span>
            {LIVE_PRODUCTS.map((p) => (
              <Link key={p.id} to={p.to}>
                {p.name}
              </Link>
            ))}
          </p>
        </div>

        <div className="ab-hero__visual enter" style={{ "--e": 1 }}>
        <div className="ab-hero__stage">
          <svg className="abh-thread" viewBox="0 0 600 410" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="abh-thread-g" x1="0" x2="1" y1="1" y2="0">
                <stop offset="0" stopColor="var(--crimson-500)" />
                <stop offset="1" stopColor="var(--blue-500)" />
              </linearGradient>
            </defs>
            <path
              className="abh-thread__line"
              d="M140 214 C 70 292, 115 392, 300 398 S 540 300, 462 214"
              stroke="url(#abh-thread-g)"
            />
          </svg>

          <div className="ab-hero__desk">
            <BrowserFrame
              url="businessdevelopment.aimantra.co"
              src="/work/bd-tender-dashboard.png"
              alt="BD Portal Tender Dashboard, a live AiMantra product"
              ratio="1355 / 586"
              eager
              light
            />
          </div>
          <div className="ab-hero__phone">
            <PhoneFrame src="/work/ayurmuni-mobile.webp" alt="AyurMuni on a phone" eager />
          </div>

          <span className="abh-node abh-node--1">
            <i>01</i> Understand the work
          </span>
          <span className="abh-node abh-node--2">
            <i>02</i> Live products
          </span>

        </div>
          {/* Founder & CMD byline — temporarily off
          <div className="ab-hero__byline">
            <figure className="ab-hero__founder">
              <img
              src={pub(CEO.image)}
              alt={`${CEO.name}, ${CEO.role}`}
              width="954"
              height="960"
              loading="eager"
              decoding="async"
            />
              <figcaption>
                <b>{CEO.name}</b>
                <span>{CEO.role}, AiMantra</span>
              </figcaption>
            </figure>
          </div>
          */}
        </div>
      </div>
    </section>
  );
}

function Story() {
  return (
    <section className="section ab-story" aria-labelledby="ab-story-title">
      <div className="wrap ab-story__grid">
        <aside className="ab-story__side">
          <Reveal>
            <Eyebrow index="01">Our story</Eyebrow>
          </Reveal>
          <span className="ab-story__read" aria-hidden="true">
            <span />
          </span>
        </aside>
        <div className="ab-story__main">
          <ScrollWords
            phrases={STORY_PHRASES}
            className="ab-story__statement"
            id="ab-story-title"
            sectionSelector=".ab-story"
          />
          <div className="ab-story__cols">
            <Reveal as="p" delay={1}>
              That's why our projects look so different from one another. An Ayurveda platform where people consult
              doctors and follow diet and yoga plans. A tender-intelligence workspace for infrastructure contractors.
              HR, business-development and reporting portals that teams sign into every morning.
            </Reveal>
            <Reveal as="p" delay={2}>
              Different industries, one method: understand the work, then build software that fits it. We would
              rather show you a product that's live than a number on a slide, so everything we describe on this
              site links to the real thing.
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

// function Principles() {
//   const { data: PRINCIPLES } = useCmsBlock("principles");
//   return (
//     <section className="section ab-princ tone-night grain" data-tone="dark" aria-labelledby="ab-princ-title">
//       <div className="wrap">
//         <header className="shead">
//           <Reveal className="shead__label">
//             <Eyebrow index="02">What we believe</Eyebrow>
//           </Reveal>
//           <Reveal delay={1} className="shead__title">
//             <h2 id="ab-princ-title" className="t-h2">
//               Four beliefs behind every line of code.
//             </h2>
//           </Reveal>
//         </header>
//         <ol className="ab-princ__grid">
//           {PRINCIPLES.map((p, i) => (
//             <Reveal as="li" key={p.num || i} delay={i} className="ab-princ__item">
//               <span className="ab-princ__num">{p.num}</span>
//               <h3>{p.title}</h3>
//               <p>{p.text}</p>
//             </Reveal>
//           ))}
//         </ol>
//       </div>
//     </section>
//   );
// }

// function WhatWeDo() {
//   const { data: SERVICES } = useCmsServices();
//   return (
//     <section className="section ab-do" aria-labelledby="ab-do-title">
//       <div className="wrap">
//         <header className="shead">
//           <Reveal className="shead__label">
//             <Eyebrow index="03">What we do</Eyebrow>
//           </Reveal>
//           <Reveal delay={1} className="shead__title">
//             <h2 id="ab-do-title" className="t-h2">
//               Four services, one method.
//             </h2>
//           </Reveal>
//           <Reveal delay={2} className="shead__aside">
//             <TextLink to="/services">All services</TextLink>
//           </Reveal>
//         </header>
//         <ul className="ab-do__list">
//           {SERVICES.map((s, i) => (
//             <Reveal as="li" key={s.id} delay={i}>
//               <Link to={`/services#${s.id}`} className="ab-do__row row-fx">
//                 <span className="ab-do__num">{s.num}</span>
//                 <span className="ab-do__title">{s.title}</span>
//                 <span className="ab-do__line">{s.line}</span>
//                 <span className="ab-do__go" aria-hidden="true">
//                   <Arrow />
//                 </span>
//               </Link>
//             </Reveal>
//           ))}
//         </ul>
//       </div>
//     </section>
//   );
// }

/** Project index; hovering a row shows its real screen beside the list (desktop). */
function WorkIndex() {
  const { projects: PROJECTS } = useCmsProjectMap();
  const [active, setActive] = useState(0);
  const preview = useRef(null);
  const list = useRef(null);

  useEffect(() => {
    const el = list.current;
    const pv = preview.current;
    if (!el || !pv || !window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) return undefined;
    let frame = 0;
    let y = 0;
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      // Keep the preview fully inside the wrap so Process below cannot clip it.
      const max = Math.max(0, el.offsetHeight - pv.offsetHeight);
      const raw = e.clientY - r.top - pv.offsetHeight * 0.35;
      y = Math.min(Math.max(raw, 0), max);
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          pv.style.setProperty("--y", `${y}px`);
        });
    };
    el.addEventListener("pointermove", onMove);
    return () => {
      el.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section className="section ab-index tone-paper2" aria-labelledby="ab-index-title">
      <div className="wrap">
        <header className="shead">
          <Reveal className="shead__label">
            <Eyebrow index="02">Proof, not promises</Eyebrow>
          </Reveal>
          <Reveal delay={1} className="shead__title">
            <h2 id="ab-index-title" className="t-h2">
              Six products we built, all live today.
            </h2>
          </Reveal>
        </header>
        <div className="ab-index__wrap" ref={list}>
          <ul className="ab-index__list">
            {PROJECTS.map((p, i) => (
              <li key={p.id}>
                <Link
                  to={p.caseStudy || `/projects#${p.id}`}
                  className={`ab-index__row row-fx${i === active ? " is-on" : ""}`}
                  onPointerEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                >
                  <span className="ab-index__n">{String(i + 1).padStart(2, "0")}</span>
                  <span className="ab-index__name">{p.name}</span>
                  <span className="ab-index__sector">{p.sector}</span>
                  <span className="ab-index__host">{p.host}</span>
                  <img className="ab-index__thumb" src={pub(p.desktop)} alt="" loading="lazy" decoding="async" />
                </Link>
              </li>
            ))}
          </ul>
          <div className="ab-index__preview" ref={preview} aria-hidden="true">
            {PROJECTS.map((p, i) => (
              <img key={p.id} src={pub(p.desktop)} alt="" className={i === active ? "is-on" : ""} loading="lazy" decoding="async" />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// function Strengths() {
//   const { data: STRENGTHS } = useCmsBlock("strengths");
//   return (
//     <section className="section ab-why" aria-labelledby="ab-why-title">
//       <div className="wrap">
//         <header className="shead">
//           <Reveal className="shead__label">
//             <Eyebrow index="06">Why AiMantra</Eyebrow>
//           </Reveal>
//           <Reveal delay={1} className="shead__title">
//             <h2 id="ab-why-title" className="t-h2">
//               What you can count on.
//             </h2>
//           </Reveal>
//         </header>
//         <ul className="ab-why__grid">
//           {STRENGTHS.map((s, i) => (
//             <Reveal as="li" key={s.title} delay={i} className="ab-why__item">
//               <h3>{s.title}</h3>
//               <p>{s.text}</p>
//               <p className="ab-why__proof">
//                 <span>In practice</span>
//                 {s.proof}
//               </p>
//             </Reveal>
//           ))}
//         </ul>
//       </div>
//     </section>
//   );
// }

export default function AboutPage() {
  usePageMeta("About", DESCRIPTION, "about");
  return (
    <main id="main" className="about">
      <Hero />
      <Story />
      {/* <Principles /> */}
      {/* <WhatWeDo /> */}
      <WorkIndex />
      {/* <Process index="05" title="How a project moves from conversation to launch." /> */}
      {/* <Strengths /> */}
      {/* <Leadership index="07" link={false} /> */}
    </main>
  );
}

