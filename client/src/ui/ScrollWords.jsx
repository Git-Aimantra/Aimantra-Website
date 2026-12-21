import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "./observe";

const clamp01 = (n) => Math.min(1, Math.max(0, n));

/** Flatten phrase objects into per-word spans (`glue` keeps a phrase unbroken). */
export function phrasesToWords(phrases) {
  return phrases.flatMap((p) =>
    p.glue ? [{ w: p.t, c: p.c, glue: true }] : p.t.split(" ").map((w) => ({ w, c: p.c }))
  );
}

/**
 * Words brighten as the block scrolls through the viewport. Publishes `--read`
 * (0–1) on the nearest matching section for a progress rail.
 */
export default function ScrollWords({ phrases, className, id, as: Tag = "h2", sectionSelector = "section" }) {
  const ref = useRef(null);
  const words = phrasesToWords(phrases);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const section = el.closest(sectionSelector);
    const spans = Array.from(el.querySelectorAll("[data-w]"));
    if (prefersReducedMotion()) {
      spans.forEach((s) => s.style.setProperty("--o", "1"));
      section?.style.setProperty("--read", "1");
      return undefined;
    }
    const n = spans.length;
    const EDGE = 3.5;
    let frame = 0;
    let lastHead = -99;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const p = clamp01((vh * 0.82 - r.top) / (r.height + vh * 0.22));
      const head = p * (n + EDGE) * 1.12;
      if (Math.abs(head - lastHead) < 0.02) return;
      lastHead = head;
      section?.style.setProperty("--read", p.toFixed(3));
      for (let i = 0; i < n; i += 1) {
        spans[i].style.setProperty("--o", clamp01((head - i) / EDGE).toFixed(3));
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [sectionSelector]);

  return (
    <Tag ref={ref} className={className} id={id}>
      {words.map(({ w, c, glue }, i) => (
        <span
          key={`${w}-${i}`}
          data-w=""
          className={[c && `sw--${c}`, glue && "sw--glue"].filter(Boolean).join(" ") || undefined}
        >
          {w}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}
