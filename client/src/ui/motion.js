/**
 * AiMantra motion runtime: the single place that drives scroll motion.
 *
 *   [data-rv]          fade + rise once when it enters the viewport
 *   [data-rv="mask"]   image clip reveal
 *   [data-stagger]     children rise one after another (sets --i on each child)
 *   [data-parallax]    subtle vertical drift, value = strength (default 0.06, capped at ±40px)
 *
 * Components can also use <Reveal> (src/ui/Reveal.jsx), which shares the same
 * IntersectionObserver via observe.js. A MutationObserver picks up elements that
 * lazy routes, filters and modals add later. Reduced motion: everything is shown
 * at once and parallax is off.
 */
import { observe, prefersReducedMotion } from "./observe";

const SELECTOR = "[data-rv], [data-stagger], [data-parallax]";
const seen = new WeakSet();
const parallax = new Set();
let started = false;
let ticking = false;

function indexChildren(group) {
  Array.from(group.children).forEach((child, i) => child.style.setProperty("--i", String(i)));
}

function reveal(el) {
  if (el.hasAttribute("data-stagger")) indexChildren(el);
  if (prefersReducedMotion()) {
    el.classList.add("is-in");
    return;
  }
  let done = false;
  const stop = observe(el, (entry) => {
    if (entry.isIntersecting && !done) {
      done = true;
      el.classList.add("is-in");
      window.setTimeout(() => el.classList.add("rv-done"), 1300);
      stop();
    }
  });
}

function updateParallax() {
  ticking = false;
  const vh = window.innerHeight;
  parallax.forEach((el) => {
    if (!el.isConnected) {
      parallax.delete(el);
      return;
    }
    const r = el.getBoundingClientRect();
    if (r.bottom < -100 || r.top > vh + 100) return;
    const strength = parseFloat(el.getAttribute("data-parallax")) || 0.06;
    const offset = (r.top + r.height / 2 - vh / 2) * -strength;
    el.style.setProperty("--py", `${Math.max(-40, Math.min(40, offset)).toFixed(1)}px`);
  });
}

function onScroll() {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(updateParallax);
  }
}

function register(el) {
  if (seen.has(el)) return;
  seen.add(el);
  if (el.hasAttribute("data-parallax")) {
    if (!prefersReducedMotion()) {
      parallax.add(el);
      onScroll();
    }
    return;
  }
  reveal(el);
}

function scan(root) {
  if (!root || root.nodeType !== 1) return;
  if (root.matches?.(SELECTOR)) register(root);
  root.querySelectorAll?.(SELECTOR).forEach(register);
  // Children added to an already-revealed stagger group need their index too.
  if (root.parentElement?.hasAttribute("data-stagger")) indexChildren(root.parentElement);
}

export function startMotion() {
  if (started || typeof window === "undefined") return;
  started = true;
  document.documentElement.classList.add("js");
  scan(document.body);
  new MutationObserver((records) => {
    records.forEach((r) => r.addedNodes.forEach(scan));
  }).observe(document.body, { childList: true, subtree: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
}
