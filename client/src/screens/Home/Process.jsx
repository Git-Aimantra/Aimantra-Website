import { useEffect, useRef } from "react";
import { Eyebrow } from "../../ui/kit";
import Reveal from "../../ui/Reveal";
import { prefersReducedMotion } from "../../ui/observe";
import { useCmsBlock, useSection } from "../../data/cms";

/** Five steps on a rail that fills as the visitor reads down the section. */
export default function Process({ index = "05", title: titleProp }) {
  const ref = useRef(null);
  const { data: PROCESS } = useCmsBlock("process");
  const head = useSection("process");
  const title = titleProp || head.title;

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const steps = Array.from(el.querySelectorAll(".proc__step"));
    if (prefersReducedMotion()) {
      el.style.setProperty("--fill", "1");
      steps.forEach((s) => s.classList.add("is-on"));
      return undefined;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const p = Math.min(1, Math.max(0, (vh * 0.8 - r.top) / (r.height * 0.9)));
      el.style.setProperty("--fill", p.toFixed(3));
      steps.forEach((s, i) => s.classList.toggle("is-on", p >= i / steps.length + 0.02));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section id="process" className="section proc" aria-labelledby="process-title">
      <div className="proc__atmosphere" aria-hidden="true" />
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

        <ol className="proc__rail" ref={ref}>
          <span className="proc__line" aria-hidden="true">
            <span />
          </span>
          {PROCESS.map((s) => (
            <li key={s.id} className="proc__step">
              <span className="proc__node" aria-hidden="true">
                <span className="proc__num">{s.num}</span>
              </span>
              <div className="proc__body">
                <h3 className="proc__title">{s.title}</h3>
                <p className="proc__verb">{s.verb}</p>
                <p className="proc__text">{s.text}</p>
                <ul className="proc__out" aria-label={`${s.title} outputs`}>
                  {(s.outputs || []).map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
