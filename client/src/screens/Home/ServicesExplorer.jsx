import { useEffect, useRef, useState } from "react";
import { Eyebrow } from "../../ui/kit";
import Reveal from "../../ui/Reveal";
import { BrowserFrame, PhoneFrame, pub } from "../../ui/Media";
import { prefersReducedMotion } from "../../ui/observe";
import { useCmsProjectMap, useCmsServices, useSection } from "../../data/cms";

/*
 * Illustration shown in the browser-frame preview for each service
 * (supplied by Rishabh, converted from PNG to WebP: 1200w + 640w).
 */
const PREVIEW_ART = {
  "sv-web": {
    src: "/media/responsive-web-design.webp",
    alt: "Illustration of a responsive website shown on a desktop monitor, laptop, tablet and phone",
  },
  "sv-apps": {
    src: "/media/web-app-dashboard.webp",
    alt: "Illustration of a web application dashboard with charts, a workflow diagram and connected tools",
  },
  "sv-mobile": {
    src: "/media/mobile-app-ecosystem.webp",
    alt: "Illustration of a mobile app on a smartphone surrounded by connected feature icons",
  },
  "sv-software": {
    src: "/media/connected-ai-core.webp",
    alt: "Illustration of an AI core connected to code, analytics, cloud and automation modules",
  },
};

const small = (src) => src.replace(/\.webp$/, "-640.webp");
/* The built-in illustrations ship with a -640 copy; uploaded images don't. */
const hasSmall = (src) => Object.values(PREVIEW_ART).some((a) => a.src === src);

function Visual({ s, byId }) {
  const proof = byId[s.proof];
  const proofName = proof?.name || s.title;
  const art = s.previewImage ? { src: s.previewImage, alt: s.previewAlt || s.title } : PREVIEW_ART[s.id];
  if (art) {
    // Keep the browser frame and the URL bar exactly as before; only the picture changes.
    return (
      <BrowserFrame
        url={s.url}
        src={art.src}
        srcSet={hasSmall(art.src) ? `${pub(small(art.src))} 640w, ${pub(art.src)} 1200w` : undefined}
        sizes={hasSmall(art.src) ? "(max-width: 960px) min(360px, calc(100vw - 48px)), 440px" : undefined}
        alt={art.alt}
        className="svx__art"
      />
    );
  }
  return s.phone ? (
    <div className="svx__phone">
      <PhoneFrame src={s.image} alt={`${proofName} on a phone`} />
    </div>
  ) : (
    <BrowserFrame url={s.url} src={s.image} alt={`${proofName}: an example of ${s.title.toLowerCase()}`} />
  );
}

/**
 * Four services. Hovering, focusing, or tapping any row smoothly shifts the
 * row highlight and transitions the matching live preview beside it.
 */
export default function ServicesExplorer({ index = "03", headingId = "services-title" }) {
  const { data: SERVICES } = useCmsServices();
  const { byId } = useCmsProjectMap();
  const head = useSection("services");
  const [active, setActive] = useState(0);
  const listRef = useRef(null);
  const previewRef = useRef(null);

  useEffect(() => {
    const el = listRef.current;
    const pv = previewRef.current;
    if (!el || !pv || prefersReducedMotion() || !window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) {
      return undefined;
    }
    let frame = 0;
    let y = 0;
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const progress = Math.min(Math.max((e.clientY - r.top) / Math.max(1, r.height), 0), 1);
      const overflow = el.offsetHeight - pv.offsetHeight;
      y = overflow > 0
        ? Math.min(Math.max(e.clientY - r.top - pv.offsetHeight * 0.35, 0), overflow)
        : (progress - 0.35) * 64;
      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          pv.style.setProperty("--y", `${y.toFixed(1)}px`);
        });
      }
    };
    el.addEventListener("pointermove", onMove);
    return () => {
      el.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section id="services-explorer" className="section svx tone-blue grain" data-tone="dark" aria-labelledby={headingId}>
      <div className="wrap svx__wrap">
        <header className="shead">
          <Reveal className="shead__label">
            <Eyebrow index={index}>{head.eyebrow}</Eyebrow>
          </Reveal>
          <Reveal delay={1} className="shead__title">
            <h2 id={headingId} className="t-h2">
              {head.title}
            </h2>
          </Reveal>
          <Reveal delay={2} className="shead__aside">
            <p>{head.aside}</p>
          </Reveal>
        </header>

        <div className="svx__grid">
          <ol className="svx__list" ref={listRef}>
            {SERVICES.map((s, i) => {
              const on = i === active;
              const tag = byId[s.proof]?.name;
              return (
                <li key={s.id} className={`svx__item row-fx${on ? " is-on" : ""}`}>
                  <button
                    type="button"
                    className="svx__btn"
                    aria-pressed={on}
                    aria-controls={`svx-panel-${s.id}`}
                    onClick={() => setActive(i)}
                    onPointerEnter={(e) => {
                      if (e.pointerType !== "touch") setActive(i);
                    }}
                    onFocus={() => setActive(i)}
                  >
                    <span className="svx__num">{s.num}</span>
                    <span className="svx__name">{s.title}</span>
                    {tag && <span className="svx__tag">{tag}</span>}
                    <span className="svx__plus" aria-hidden="true" />
                  </button>
                  <div className="svx__detail" id={`svx-panel-${s.id}`}>
                    <div className="svx__inline-visual">
                      <Visual s={s} byId={byId} />
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="svx__panel" ref={previewRef} aria-live="polite">
            <div className="svx__stack">
              {SERVICES.map((s, i) => (
                <div key={s.id} className={`svx__slide${i === active ? " is-on" : ""}`} aria-hidden={i !== active}>
                  <Visual s={s} byId={byId} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
