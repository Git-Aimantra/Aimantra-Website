import { useEffect, useId, useRef, useState } from "react";
import { Eyebrow } from "../../ui/kit";
import Reveal from "../../ui/Reveal";
import { prefersReducedMotion } from "../../ui/observe";
import { useCmsBlock, useSection } from "../../data/cms";

/** Interactive delivery process — index rail + focused step stage. */
export default function Process({ index = "05", title: titleProp }) {
  const uid = useId();
  const stage = useRef(null);
  const tabs = useRef([]);
  const { data: PROCESS } = useCmsBlock("process");
  const head = useSection("process");
  const title = titleProp || head.title;
  const steps = PROCESS?.length ? PROCESS : [];
  const [active, setActive] = useState(0);
  const [entered, setEntered] = useState(false);
  const step = steps[active] || steps[0];
  const progress = steps.length > 1 ? active / (steps.length - 1) : 1;

  useEffect(() => {
    const el = stage.current;
    if (!el || prefersReducedMotion()) {
      setEntered(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setEntered(true);
          io.disconnect();
        }
      },
      { threshold: 0.22 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onKey = (e) => {
    if (!steps.length) return;
    let next = active;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (active + 1) % steps.length;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (active - 1 + steps.length) % steps.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = steps.length - 1;
    else return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  if (!step) return null;

  return (
    <section id="process" className={`section proc${entered ? " is-in" : ""}`} aria-labelledby="process-title">
      <div className="proc__atmosphere" aria-hidden="true" />
      <div className="proc__glow" aria-hidden="true" />
      <div className="wrap">
        <header className="shead proc__head">
          <Reveal className="shead__label">
            <Eyebrow index={index}>{head.eyebrow}</Eyebrow>
          </Reveal>
          <Reveal delay={1} className="shead__title">
            <h2 id="process-title" className="t-h2 proc__headline">
              {title}
            </h2>
          </Reveal>
          <Reveal delay={2} className="shead__aside">
            <p>{head.aside}</p>
          </Reveal>
        </header>

        <div
          className="proc__stage"
          ref={stage}
          style={{ "--p": progress, "--i": active }}
        >
          <div
            className="proc__index"
            role="tablist"
            aria-label="Delivery process"
            aria-orientation="vertical"
            onKeyDown={onKey}
          >
            <span className="proc__track" aria-hidden="true">
              <span />
            </span>
            {steps.map((s, i) => {
              const on = i === active;
              const done = i < active;
              return (
                <button
                  key={s.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${uid}-t${i}`}
                  aria-selected={on}
                  aria-controls={`${uid}-panel`}
                  tabIndex={on ? 0 : -1}
                  className={`proc__tab${on ? " is-active" : ""}${done ? " is-done" : ""}`}
                  onClick={() => setActive(i)}
                  onMouseEnter={() => {
                    if (
                      !prefersReducedMotion() &&
                      window.matchMedia?.("(hover: hover) and (pointer: fine)").matches
                    ) {
                      setActive(i);
                    }
                  }}
                >
                  <span className="proc__dot" aria-hidden="true">
                    {s.num || String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="proc__tab-copy">
                    <span className="proc__tab-title">{s.title}</span>
                    <span className="proc__tab-verb">{s.verb}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div
            className="proc__panel"
            role="tabpanel"
            id={`${uid}-panel`}
            aria-labelledby={`${uid}-t${active}`}
            key={step.id}
          >
            <span className="proc__watermark" aria-hidden="true">
              {step.num || String(active + 1).padStart(2, "0")}
            </span>
            <div className="proc__panel-inner">
              <p className="proc__kicker">
                Step {step.num || String(active + 1).padStart(2, "0")}
                <span aria-hidden="true"> · </span>
                {steps.length} total
              </p>
              <h3 className="proc__title">{step.title}</h3>
              <p className="proc__verb">{step.verb}</p>
              <p className="proc__text">{step.text}</p>
              {(step.outputs || []).length > 0 && (
                <ul className="proc__out" aria-label={`${step.title} outputs`}>
                  {step.outputs.map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
              )}
              <div className="proc__meta" aria-hidden="true">
                <span className="proc__meta-bar">
                  <span style={{ width: `${((active + 1) / steps.length) * 100}%` }} />
                </span>
                <span className="proc__meta-count">
                  {String(active + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
