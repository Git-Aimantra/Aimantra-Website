import { useCallback, useEffect, useRef, useState } from "react";
import { pub } from "../../ui/Media";
import { prefersReducedMotion } from "../../ui/observe";
import { useImageLoaded } from "../../ui/Skeleton";

/**
 * Writes a 0..1 scroll progress to a CSS variable on the element while it is on
 * screen. mode "leave": 0 when the element's top is at the viewport top, 1 once it
 * has scrolled fully out. mode "pass": 0 as it enters from below, 1 as it leaves.
 * Does nothing for reduced motion.
 */
export function useScrollVar(ref, { name = "--p", mode = "pass" } = {}) {
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || typeof IntersectionObserver === "undefined") return undefined;
    let raf = 0;
    let on = false;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const raw = mode === "leave" ? -r.top / Math.max(1, r.height) : (vh - r.top) / (vh + r.height);
      el.style.setProperty(name, Math.min(1, Math.max(0, raw)).toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !on) {
        on = true;
        window.addEventListener("scroll", onScroll, { passive: true });
        update();
      } else if (!entry.isIntersecting && on) {
        on = false;
        window.removeEventListener("scroll", onScroll);
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ref, name, mode]);
}

/** Plain <img> with intrinsic size (no layout shift), lazy loading, and skeleton shimmer while loading. */
export function Img({ src, w, h, alt = "", eager = false, className = "", style }) {
  const ref = useRef(null);
  const [loaded, onLoaded] = useImageLoaded(ref, src);
  return (
    <img
      ref={ref}
      src={pub(src)}
      width={w}
      height={h}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onLoad={onLoaded}
      onError={onLoaded}
      className={`${loaded ? "" : "skel "}${className}`.trim() || undefined}
      style={style}
    />
  );
}

export function Chips({ items, className = "" }) {
  return (
    <ul className={`pjx-chips ${className}`.trim()}>
      {items.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ul>
  );
}

/** Click (or Enter/Space) reveal for the verified feature list. Native <details>, so it works without JS. */
export function BuiltReveal({ items, label = "What we built" }) {
  return (
    <details className="pjx-built">
      <summary>
        <span>{label}</span>
        <span className="pjx-built__count">{String(items.length).padStart(2, "0")}</span>
        <i aria-hidden="true" />
      </summary>
      <ol>
        {items.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ol>
    </details>
  );
}

/** Accessible image viewer built on <dialog>: Esc closes, arrows move, focus returns. */
export function useLightbox(items) {
  const dialogRef = useRef(null);
  const lastFocus = useRef(null);
  const [index, setIndex] = useState(-1);

  const open = useCallback((i) => {
    lastFocus.current = document.activeElement;
    setIndex(i);
  }, []);
  const close = useCallback(() => setIndex(-1), []);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (index >= 0 && !d.open) {
      if (typeof d.showModal === "function") d.showModal();
      else d.setAttribute("open", "");
    } else if (index < 0 && d.open) {
      if (typeof d.close === "function") d.close();
      else d.removeAttribute("open");
      lastFocus.current?.focus?.();
    }
  }, [index]);

  const move = (step) => setIndex((i) => (i + step + items.length) % items.length);
  const item = index >= 0 ? items[index] : null;

  const node = (
    <dialog
      ref={dialogRef}
      className="pjx-lightbox"
      aria-label={item ? item.label || item.alt : "Screenshot viewer"}
      onClose={close}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialogRef.current) close();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
      }}
    >
      {item && (
        <div className="pjx-lightbox__inner">
          <figure>
            <img src={pub(item.src)} alt={item.alt} width={item.w} height={item.h} />
            <figcaption>
              <span>{item.label}</span>
              <span>
                {index + 1} / {items.length}
              </span>
            </figcaption>
          </figure>
          <div className="pjx-lightbox__bar">
            {items.length > 1 && (
              <>
                <button type="button" onClick={() => move(-1)} aria-label="Previous screenshot">
                  ←
                </button>
                <button type="button" onClick={() => move(1)} aria-label="Next screenshot">
                  →
                </button>
              </>
            )}
            <button type="button" onClick={close} className="pjx-lightbox__close" autoFocus>
              Close
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
  return { open, node };
}
