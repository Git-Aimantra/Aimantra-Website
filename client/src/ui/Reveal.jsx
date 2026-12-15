import { useEffect, useRef, useState } from "react";
import { observe, prefersReducedMotion } from "./observe";

/**
 * Fades/rises its content in once, the first time it scrolls into view.
 * `mask` uses the image unmask variant. `delay` is a step (×90 ms).
 *
 * Visibility classes (`is-in`, `rv-done`) live in React state so a parent
 * re-render that changes `className` (e.g. toggling `is-on`) cannot wipe them.
 */
export default function Reveal({ as: Tag = "div", delay = 0, mask = false, className = "", style, children, ...rest }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let timer = 0;
    let raf = 0;
    let stop = () => {};

    if (prefersReducedMotion()) {
      setVisible(true);
      setDone(true);
      return undefined;
    }

    const show = () => {
      setVisible(true);
      timer = window.setTimeout(() => setDone(true), 1300 + delay * 80);
    };

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9 && rect.bottom > 0) {
      // Already on screen at mount: reveal on the next frame so the transition plays.
      raf = requestAnimationFrame(show);
    } else {
      let finished = false;
      stop = observe(el, (entry) => {
        if (entry.isIntersecting && !finished) {
          finished = true;
          show();
          stop();
        }
      });
    }

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      stop();
    };
  }, [delay]);

  const kind = mask ? "rv-mask" : "rv";
  const classes = [kind, className, visible && "is-in", done && "rv-done"].filter(Boolean).join(" ");

  return (
    <Tag ref={ref} className={classes} style={delay ? { ...style, "--d": delay } : style} {...rest}>
      {children}
    </Tag>
  );
}
