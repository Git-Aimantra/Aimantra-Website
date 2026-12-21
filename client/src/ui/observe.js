// One shared IntersectionObserver for every reveal on the page.
let observer = null;
const callbacks = new WeakMap();

function getObserver() {
  if (observer || typeof window === "undefined" || !("IntersectionObserver" in window)) return observer;
  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const cb = callbacks.get(entry.target);
        if (cb) cb(entry);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );
  return observer;
}

export function observe(el, cb) {
  const io = getObserver();
  if (!io) {
    cb({ isIntersecting: true, target: el });
    return () => {};
  }
  callbacks.set(el, cb);
  io.observe(el);
  return () => {
    callbacks.delete(el);
    io.unobserve(el);
  };
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Scrolls an element to the top of the viewport (respecting scroll-margin-top),
 * then corrects for late layout shifts (fonts, lazy media) a couple of times,
 * unless the visitor starts scrolling themselves.
 */
export function scrollToElement(el, smooth = false) {
  if (!el) return () => {};
  const reduce = prefersReducedMotion();
  el.scrollIntoView({ behavior: smooth && !reduce ? "smooth" : "instant", block: "start" });
  let cancelled = false;
  const stop = () => {
    cancelled = true;
  };
  const events = ["wheel", "touchstart", "keydown", "pointerdown"];
  events.forEach((e) => window.addEventListener(e, stop, { passive: true, once: true }));
  const fix = () => {
    if (cancelled) return;
    const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    const off = el.getBoundingClientRect().top - margin;
    if (Math.abs(off) > 4) window.scrollTo({ top: window.scrollY + off, behavior: "instant" });
  };
  const timers = [smooth ? 1200 : 300, smooth ? 1800 : 900, 1600].map((t) => window.setTimeout(fix, t));
  return () => {
    stop();
    timers.forEach(clearTimeout);
    events.forEach((e) => window.removeEventListener(e, stop));
  };
}
