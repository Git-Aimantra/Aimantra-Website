import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "../../navigation";
import { useSection } from "../../data/content";
import { asset } from "../../ui/asset";
import "./presentation.css";

/*
 * The AI Mantra pitch deck as a slide player, drawn in the site's own design. It plays inside the homepage
 * Showreel (HomeHero.jsx): slides advance on their own and loop, pausing only while off screen, in a hidden
 * tab, or while a keyboard user is focused in it; the play/pause button, arrows, chapters and dots take over. Slides: Admin -> Content -> Presentation
 * (defaults: DECK in data/sections.js). Every slide kind is a small layout below; unknown kinds fall back
 * to a title + text slide.
 */

const pad = (n) => String(n).padStart(2, "0");
const slKey = (s, idx) => (s && s.id) || idx;

/* The real AiMantra logo (pinwheel mark + wordmark). Both colourways are rendered and CSS shows the one that
   matches the site theme: official colours in light mode, the lightened on-dark tint in dark mode. */
function Logo({ small }) {
  return (
    <span className={`dk__logo${small ? " dk__logo--sm" : ""}`} aria-hidden="true">
      <img className="dk__logo-mark dk__lg--light" src={asset("/logo-mark.png")} alt="" width="218" height="218" decoding="async" />
      <img className="dk__logo-mark dk__lg--dark" src={asset("/logo-mark-ondark.png")} alt="" width="218" height="218" decoding="async" />
      <img className="dk__logo-word dk__lg--light" src={asset("/logo-wordmark.png")} alt="" width="830" height="190" decoding="async" />
      <img className="dk__logo-word dk__lg--dark" src={asset("/logo-wordmark-ondark.png")} alt="" width="830" height="190" decoding="async" />
    </span>
  );
}

/* A connector between two nodes: a line with a travelling pulse and an arrow head. */
function Arrow() {
  return (
    <span className="dk__arrow" aria-hidden="true">
      <i />
      <svg viewBox="0 0 10 10" width="9" height="9" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 1l5 4-5 4" />
      </svg>
    </span>
  );
}

function Cover({ s }) {
  return (
    <div className="dk__center">
      <span className="dk__rings" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <h3 className="dk__brand">
        <Logo />
        <span className="dk__sr">{s.title}</span>
      </h3>
      <p className="dk__sub">{s.subtitle}</p>
      <p className="dk__note">{s.note}</p>
    </div>
  );
}

function Problem({ s }) {
  return (
    <>
      <div className="dk__split">
        <ul className="dk__list">
          {(s.points || []).map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <div className="dk__silos" aria-hidden="true">
          {(s.silos || []).map((x, i) => (
            <div key={x} className="dk__silo">
              {i > 0 && <span className="dk__x">✕</span>}
              <span className="dk__chip dk__chip--lg">{x}</span>
            </div>
          ))}
        </div>
      </div>
      {s.caption && <p className="dk__caption">{s.caption}</p>}
    </>
  );
}

function Chain({ s }) {
  return (
    <>
      <div className="dk__row">
        {(s.chain || []).map((c, i) => (
          <div key={c} className="dk__rowitem">
            {i > 0 && <Arrow />}
            <span className="dk__node">{c}</span>
          </div>
        ))}
      </div>
      <p className="dk__banner">{s.banner}</p>
      <p className="dk__text">{s.text}</p>
    </>
  );
}

function Layers({ s }) {
  return (
    <ol className="dk__grid dk__grid--4">
      {(s.layers || []).map((l, i) => (
        <li key={l.title} className="dk__card">
          <span className="dk__num">{i + 1}</span>
          <h4>{l.title}</h4>
          <p>{l.text}</p>
          <ul className="dk__tags">
            {(l.tags || []).map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}

function Flow({ s }) {
  return (
    <>
      <div className="dk__row">
        {(s.steps || []).map((st, i) => (
          <div key={st.t} className="dk__rowitem">
            {i > 0 && <Arrow />}
            <span className="dk__node dk__node--stack">
              <b>{st.t}</b>
              <small>{st.s}</small>
            </span>
          </div>
        ))}
      </div>
      {s.note && <p className="dk__parked">{s.note}</p>}
      <p className="dk__text">{s.text}</p>
    </>
  );
}

function Columns({ s }) {
  return (
    <div className="dk__grid dk__grid--2">
      {(s.columns || []).map((c) => (
        <div key={c.title} className="dk__card dk__card--col">
          <span className="dk__badge">{c.badge}</span>
          <h4>{c.title}</h4>
          <p>{c.text}</p>
          <ul className="dk__bullets">
            {(c.points || []).map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function Cards({ s }) {
  return (
    <>
      <p className="dk__text dk__text--lead">{s.intro}</p>
      <ol className="dk__grid dk__grid--4">
        {(s.cards || []).map((c, i) => (
          <li key={c.title} className="dk__card">
            <span className="dk__num">{i + 1}</span>
            <h4>{c.title}</h4>
            <p>{c.text}</p>
          </li>
        ))}
      </ol>
    </>
  );
}

function Stakeholders({ s }) {
  return (
    <>
      <div className="dk__row dk__row--parties">
        <span className="dk__chip dk__chip--solid">{s.label}</span>
        {(s.parties || []).map((p) => (
          <span key={p} className="dk__node">
            {p}
          </span>
        ))}
      </div>
      <ul className="dk__grid dk__grid--2 dk__facts">
        {(s.points || []).map((p) => (
          <li key={p} className="dk__card dk__card--fact">
            {p}
          </li>
        ))}
      </ul>
    </>
  );
}

function Picture({ s }) {
  return (
    <>
      <div className="dk__row dk__row--six">
        {(s.steps || []).map((st, i) => (
          <div key={st} className="dk__rowitem">
            {i > 0 && <Arrow />}
            <span className="dk__node">{st}</span>
          </div>
        ))}
      </div>
      <p className="dk__text">{s.text}</p>
      <ul className="dk__tags dk__tags--lg">
        {(s.tags || []).map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </>
  );
}

function Module({ s }) {
  return (
    <div className="dk__split dk__split--module">
      <div className="dk__modtext">
        <p className="dk__lead">{s.lead}</p>
        <ol className="dk__points">
          {(s.points || []).map((p, i) => (
            <li key={p}>
              <span>{i + 1}</span>
              {p}
            </li>
          ))}
        </ol>
      </div>
      {s.image ? (
        <div className="dk__stagewin">
          <figure className="dk__shot">
            <div className="dk__frame" aria-hidden="true">
              <i />
              <i />
              <i />
              <span />
            </div>
            <img src={asset(s.image)} alt={s.imageAlt || ""} loading="lazy" decoding="async" />
            <span className="dk__gloss" aria-hidden="true" />
          </figure>
          {s.caption && (
            <p className="dk__livecap">
              <span aria-hidden="true" />
              {s.caption}
            </p>
          )}
        </div>
      ) : (
        <div className="dk__shared">
          <span className="dk__chip dk__chip--solid">{s.partiesLabel}</span>
          {(s.parties || []).map((p) => (
            <span key={p} className="dk__node">
              {p}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function Closing({ s }) {
  return (
    <div className="dk__center">
      <Logo small />
      <h3 className="dk__closing">{s.title}</h3>
      <p className="dk__sub">{s.text}</p>
      {s.cta && (
        <Link className="dk__cta" to={(s.ctaTo || "/contact") === "/contact" ? "/contact#inquiry" : s.ctaTo}>
          {s.cta}
        </Link>
      )}
    </div>
  );
}

const BODY = {
  cover: Cover,
  problem: Problem,
  chain: Chain,
  layers: Layers,
  flow: Flow,
  columns: Columns,
  cards: Cards,
  stakeholders: Stakeholders,
  picture: Picture,
  module: Module,
  closing: Closing,
};

function Fallback({ s }) {
  return <p className="dk__text">{s.text || s.subtitle || ""}</p>;
}


/* How long a slide stays on screen while the deck plays (seconds), unless the slide sets `seconds`. */
const DWELL = { cover: 5, closing: 7, module: 8, layers: 8, cards: 8, columns: 8 };
const dwell = (s) => (Number(s.seconds) > 0 ? Number(s.seconds) : DWELL[s.kind] || 7) * 1000;

export default function DeckPlayer() {
  const content = useSection("deck");
  const slides = content.slides || [];
  const [storedIndex, setI] = useState(0);
  const [leaving, setLeaving] = useState(null);
  const [flipSeq, setFlipSeq] = useState(0);
  // Always starts playing (a visible play / pause button is there for anyone who wants it stopped);
  // the system "reduce motion" setting only removes the slide animations, see presentation.css.
  const [playing, setPlaying] = useState(true);
  const [hold, setHold] = useState(false); // a keyboard user is working in the player
  const [inView, setInView] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const stage = useRef(null);
  const touch = useRef(null);
  const dir = useRef(1);
  const prevIdx = useRef(0);
  const flipTimer = useRef(null);
  const last = Math.max(slides.length - 1, 0);
  const i = Math.min(Math.max(storedIndex, 0), last);

  const go = useCallback(
    (n) =>
      setI((cur) => {
        const next = Math.min(Math.max(typeof n === "function" ? n(cur) : n, 0), last);
        if (next !== cur) dir.current = next > cur ? 1 : -1;
        return next;
      }),
    [last]
  );

  // Trigger a two-sided 3D flip whenever the active slide index changes after mount.
  useEffect(() => {
    if (prevIdx.current === i) return undefined;
    const fromIdx = prevIdx.current;
    const fromSlide = slides[fromIdx];
    prevIdx.current = i;
    if (fromSlide) {
      setFlipSeq((seq) => {
        const nextSeq = seq + 1;
        setLeaving({ index: fromIdx, slide: fromSlide, dir: dir.current, seq: nextSeq });
        return nextSeq;
      });
      if (flipTimer.current) window.clearTimeout(flipTimer.current);
      flipTimer.current = window.setTimeout(() => setLeaving(null), 740);
    }
    return undefined;
  }, [i, slides]);

  useEffect(() => {
    return () => {
      if (flipTimer.current) window.clearTimeout(flipTimer.current);
    };
  }, []);

  /* Chapters: runs of slides that share a `chapter` label (set per slide in the admin). */
  const chapters = useMemo(() => {
    const out = [];
    slides.forEach((sl, n) => {
      const label = sl.chapter === "Business & design" ? "Business & Design" : sl.chapter || "";
      const prev = out[out.length - 1];
      if (prev && prev.label === label) prev.end = n;
      else out.push({ label, start: n, end: n });
    });
    return out.filter((c) => c.label);
  }, [slides]);

  useEffect(() => {
    if (storedIndex > last) setI(last);
  }, [storedIndex, last]);

  /* Play only while the player is on screen, the tab is visible and nobody is interacting with it. */
  useEffect(() => {
    const el = stage.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return undefined;
    }
    const io = new IntersectionObserver(([e]) => setInView(!!e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const running = playing && inView && !hold && !tabHidden && slides.length > 1;

  useEffect(() => {
    if (!running) return undefined;
    const t = window.setTimeout(() => {
      dir.current = 1;
      setI((cur) => (cur >= last ? 0 : cur + 1)); // the reel loops
    }, dwell(slides[Math.min(i, last)] || {}));
    return () => window.clearTimeout(t);
  }, [running, i, last, slides]);

  const onKey = (e) => {
    if (e.key === "ArrowRight" || e.key === "PageDown") {
      e.preventDefault();
      go((c) => c + 1);
    } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
      e.preventDefault();
      go((c) => c - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      go(0);
    } else if (e.key === "End") {
      e.preventDefault();
      go(last);
    } else if (e.key === " " && e.target === e.currentTarget) {
      e.preventDefault();
      setPlaying((p) => !p);
    }
  };

  const onTouchStart = (e) => {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e) => {
    if (!touch.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touch.current.x;
    const dy = t.clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go((c) => c + (dx < 0 ? 1 : -1));
  };

  const fullscreen = () => {
    const el = stage.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else if (el.requestFullscreen) el.requestFullscreen();
  };

  if (!slides.length) return null;
  const s = slides[i];
  const pct = last ? (i / last) * 100 : 100;

  const renderSlide = (sl, idx, roleClass, key, isOut = false) => {
    const SlideBody = BODY[sl.kind] || Fallback;
    const isFlipIn = !isOut && flipSeq > 0;
    const dirClass = (isOut ? leaving.dir : dir.current) < 0 ? "is-back" : "is-fwd";
    return (
      <article
        key={key}
        className={`dk__slide dk__slide--${sl.kind} ${roleClass} ${dirClass}${isFlipIn ? " is-flip-in" : ""}`.trim()}
        data-n={pad(idx + 1)}
        role={isOut ? undefined : "group"}
        aria-roledescription={isOut ? undefined : "slide"}
        aria-label={isOut ? undefined : `${idx + 1} of ${slides.length}: ${sl.title}`}
        aria-hidden={isOut ? "true" : undefined}
        aria-live={isOut ? undefined : running ? "off" : "polite"}
      >
        {sl.kind !== "closing" && (() => {
          const kicker = sl.kind === "cover" && /^\s*a civilmantra product\s*$/i.test(sl.kicker || "") ? "" : sl.kicker;
          if (!kicker && sl.kind === "cover") return null;
          return (
            <header className="dk__head">
              {(kicker || sl.num) && (
                <span className="dk__kicker">
                  <span className="dk__rule" aria-hidden="true" />
                  {sl.num && <b>{pad(sl.num)}</b>}
                  {kicker}
                </span>
              )}
              {sl.kind !== "cover" && <h3 className="dk__title">{sl.title}</h3>}
            </header>
          );
        })()}
        {sl.kind === "closing" && <span className="dk__kicker dk__kicker--solo">{sl.kicker}</span>}
        <div className="dk__body">
          <SlideBody s={sl} />
        </div>
        <footer className="dk__foot" aria-hidden="true">
          <span className="dk__foot-logo">
            <img className="dk__lg--light" src={asset("/logo-wordmark.png")} alt="" height="14" decoding="async" />
            <img className="dk__lg--dark" src={asset("/logo-wordmark-ondark.png")} alt="" height="14" decoding="async" />
          </span>
          <span>{idx + 1}</span>
        </footer>
      </article>
    );
  };

  return (
    <div
      className="deckp"
      onFocus={(e) => {
        // Pause only for keyboard focus; a mouse click must not freeze the carousel.
        if (e.target.matches && e.target.matches(":focus-visible")) setHold(true);
      }}
      onBlur={() => setHold(false)}
    >
      {chapters.length > 1 && (
        <nav className="dkc" aria-label="Presentation chapters">
          {chapters.map((c, n) => {
            const on = i >= c.start && i <= c.end;
            const done = i > c.end;
            const inner = on ? ((i - c.start + 1) / (c.end - c.start + 1)) * 100 : done ? 100 : 0;
            return (
              <button key={c.label + n} type="button" className={`dkc__tab${on ? " is-on" : ""}${done ? " is-done" : ""}`} onClick={() => go(c.start)} aria-current={on ? "step" : undefined}>
                <span className="dkc__n">{pad(n + 1)}</span>
                <span className="dkc__l">{c.label}</span>
                <span className="dkc__bar" aria-hidden="true">
                  <i style={{ width: `${inner}%` }} />
                </span>
              </button>
            );
          })}
        </nav>
      )}

      <div
        ref={stage}
        className={`dk${inView ? " is-live" : ""}`}
        role="group"
        aria-roledescription="carousel"
        aria-label="AI Mantra presentation"
        tabIndex={0}
        onKeyDown={onKey}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div className="dk__bar" aria-hidden="true">
          <span style={{ width: `${pct}%` }} />
        </div>
        <span className="dk__glow" aria-hidden="true" />

        {leaving && renderSlide(leaving.slide, leaving.index, "dk__slide--out", `out-${leaving.seq}`, true)}
        {renderSlide(s, i, "", `in-${slKey(s, i)}-${flipSeq}`, false)}

        <button type="button" className="dk__nav dk__nav--prev" onClick={() => go((c) => c - 1)} disabled={i === 0} aria-label={content.prevLabel || "Previous slide"}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <button type="button" className="dk__nav dk__nav--next" onClick={() => go((c) => c + 1)} disabled={i === last} aria-label={content.nextLabel || "Next slide"}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="dk__controls">
        <button
          type="button"
          className={`dk__play${playing ? " is-playing" : ""}`}
          onClick={() => setPlaying((p) => !p)}
          aria-pressed={playing}
          aria-label={playing ? content.pauseLabel || "Pause the presentation" : content.playLabel || "Play the presentation"}
        >
          {playing ? (
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
              <rect x="6" y="5" width="4" height="14" rx="1.2" />
              <rect x="14" y="5" width="4" height="14" rx="1.2" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
              <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" />
            </svg>
          )}
        </button>
        <p className="dk__count" aria-hidden="true">
          <b>{pad(i + 1)}</b>
          <span>/ {pad(slides.length)}</span>
        </p>
        <div className="dk__dots" role="tablist" aria-label="Slides" style={{ "--dwell": `${dwell(s)}ms` }}>
          {slides.map((sl, n) => (
            <button
              key={sl.id || n}
              type="button"
              role="tab"
              aria-selected={n === i}
              aria-label={`Slide ${n + 1}: ${sl.title}`}
              title={sl.title}
              className={n === i ? `is-on${running ? " is-running" : ""}` : n < i ? "is-seen" : ""}
              onClick={() => go(n)}
            />
          ))}
        </div>
        <button type="button" className="dk__full" onClick={fullscreen}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
          </svg>
          {content.fullscreenLabel || "Full screen"}
        </button>
      </div>
    </div>
  );
}
