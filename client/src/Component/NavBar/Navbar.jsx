import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { asset } from "../../ui/asset";
import { ArrowUpRight, Mail } from "lucide-react";
import { Link, useLocation } from "../../navigation";
import ThemeToggle from "../../theme/ThemeToggle";
import { useTheme } from "../../theme/ThemeContext";
import { useCmsProjectMap, useCmsSite, useContent, useSection } from "../../data/cms";
import { pathVisible } from "../../data/visibility";
import { Arrow } from "../../ui/kit";
import { trackCta, trackNav } from "../../analytics/tracker";
import { goToForm } from "../../screens/Contact/contactData";
import { scrollToElement } from "../../ui/observe";
import "./navbar.css";

/* Fallback only: the live links come from Admin -> Content -> Navigation. */
const NAV_DEFAULT = [
  { label: "Home", to: "/" },
  // { label: "About Us", to: "/about" },
  { label: "Projects", to: "/projects" },
  { label: "Career", to: "/career" },
  { label: "Contact", to: "/contact" },
];

const DESKTOP_MQ = "(min-width: 1081px)";
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function isActive(pathname, to) {
  if (to === "/") return pathname === "/";
  return pathname === to || pathname.startsWith(`${to}/`);
}

/**
 * Official full-colour horizontal lockup on every surface (light and dark).
 * Avoids the washed-out pastel "ondark" mark/wordmark that looked muddy on the hero.
 */
function Logo() {
  return (
    <picture className="nav__logo">
      <source type="image/webp" srcSet={asset("/logo-horizontal.webp")} />
      <img src={asset("/logo-horizontal.png")} alt="AiMantra" width="1037" height="193" decoding="async" />
    </picture>
  );
}

/**
 * Site header. Fixed, full width. At the top of the page the bar is tall and
 * clear (transparent over the home hero film); once the page scrolls it
 * condenses into a frosted glass bar with a hairline, a soft shadow and a thin
 * reading-progress rule. Desktop links share one sliding pill that rests on
 * the active page and follows hover/focus. Below 1081px a full-screen sheet
 * replaces the links (focus-trapped, scroll-locked, closes on Escape, route
 * change and resize to desktop).
 */
export function Navbar() {
  const navContent = useSection("navbar");
  const site = useCmsSite();
  const { sections } = useContent();
  const { byId: visibleProjects } = useCmsProjectMap();
  const NAV = (Array.isArray(navContent.links) ? navContent.links : NAV_DEFAULT).filter(
    (l) => l && l.label && l.to && pathVisible(l.to, sections, visibleProjects)
  );
  const ctaLabel = navContent.ctaLabel || "Request a demo";
  const ctaTo = navContent.ctaTo || "/contact";
  const ctaTarget = ctaTo === "/contact" ? "/contact#inquiry" : ctaTo;
  const ctaShown = pathVisible(ctaTarget, sections, visibleProjects);
  const { pathname } = useLocation();
  const { theme } = useTheme();
  const [open, setOpen] = useState(false);
  const [overHero, setOverHero] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef(null);
  const sheetRef = useRef(null);
  const menuBtn = useRef(null);
  const linksRef = useRef(null);
  const pillRef = useRef(null);
  const progressRef = useRef(null);

  /* ---------- Sliding pill (rests on the active link, follows hover/focus) ---------- */
  const place = useCallback((link, instant) => {
    const pill = pillRef.current;
    if (!pill) return;
    if (!link) {
      pill.style.opacity = "0";
      return;
    }
    if (instant) pill.style.transition = "none";
    pill.style.opacity = "1";
    pill.style.width = `${link.offsetWidth}px`;
    pill.style.transform = `translateX(${link.offsetLeft}px)`;
    pill.classList.toggle("is-resting", link.classList.contains("is-active"));
    if (instant) {
      // Force a reflow so the next move animates again.
      void pill.offsetWidth;
      pill.style.transition = "";
    }
  }, []);
  const activeLink = () => linksRef.current?.querySelector("a.is-active") || null;
  const rest = useCallback(() => place(activeLink()), [place]);

  useIsoLayoutEffect(() => {
    const first = !pillRef.current?.style.width;
    place(activeLink(), first);
    const sync = () => place(activeLink(), true);
    const t = window.setTimeout(sync, 400);
    document.fonts?.ready?.then(sync);
    window.addEventListener("resize", sync);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", sync);
    };
  }, [pathname, place]);

  /* ---------- Scroll state: hero probe, condensed bar, reading progress ---------- */
  useEffect(() => {
    let frame = 0;
    let lastScrolled = null;
    let lastOver = null;
    const hero = document.querySelector('.hero[data-tone="dark"]');
    const read = () => {
      frame = 0;
      const y = window.scrollY || 0;
      const nextScrolled = y > 12;
      if (nextScrolled !== lastScrolled) {
        lastScrolled = nextScrolled;
        setScrolled(nextScrolled);
      }
      // Only the home hero film keeps the bar transparent.
      const probe = 40;
      let over = false;
      if (hero) {
        const r = hero.getBoundingClientRect();
        over = r.top <= probe && r.bottom >= probe;
      }
      if (over !== lastOver) {
        lastOver = over;
        setOverHero(over);
      }
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    const late = window.setTimeout(read, 250);
    const later = window.setTimeout(read, 900);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.clearTimeout(late);
      window.clearTimeout(later);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pathname]);

  /* ---------- Mobile sheet ---------- */
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_MQ);
    const onChange = (e) => e.matches && setOpen(false);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const html = document.documentElement;
    const body = document.body;
    const gap = window.innerWidth - html.clientWidth;
    const prev = { o: body.style.overflow, p: body.style.paddingRight, h: html.style.overflow };
    body.style.overflow = "hidden";
    html.style.overflow = "hidden";
    if (gap > 0) body.style.paddingRight = `${gap}px`;
    html.classList.add("nav-locked");

    const focusables = () =>
      [
        ...(headerRef.current?.querySelectorAll("a[href], button:not([disabled])") || []),
        ...(sheetRef.current?.querySelectorAll("a[href], button:not([disabled])") || []),
      ].filter((el) => el.offsetParent !== null);

    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuBtn.current?.focus();
        return;
      }
      if (e.key !== "Tab") return;
      const list = focusables();
      if (!list.length) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    const t = window.setTimeout(() => sheetRef.current?.querySelector("a")?.focus({ preventScroll: true }), 120);
    return () => {
      window.clearTimeout(t);
      body.style.overflow = prev.o;
      body.style.paddingRight = prev.p;
      html.style.overflow = prev.h;
      html.classList.remove("nav-locked");
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const onNav = (to, label, kind = "nav") => (event) => {
    setOpen(false);
    if (kind === "cta") trackCta(label || "Request a demo", "navbar");
    else trackNav(label || to, to);
    const [toPath, toHash] = String(to || "/").split("#");
    const path = toPath || (String(to || "").startsWith("#") ? pathname : "/");
    if (path === pathname) {
      if (toHash === "inquiry") {
        goToForm(event);
        return;
      }
      event.preventDefault();
      if (toHash) {
        let id = toHash;
        try {
          id = decodeURIComponent(toHash);
        } catch {
          /* use the literal anchor */
        }
        const el = document.getElementById(id) || (pathname === "/projects" ? document.getElementById("case-" + id) : null);
        if (el) {
          // Let the mobile menu release its scroll lock first.
          window.setTimeout(() => scrollToElement(el, true), 0);
        }
        return;
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const onHero = overHero && !open;
  // Keep dark tone over the hero film even after the bar frosts on scroll.
  const tone = open || onHero || theme === "dark" ? "dark" : "light";
  // Transparent only at the very top of the hero. Once scrolled, frost the bar
  // so hero copy never shows through the logo (the "shady" overlap).
  const state = open
    ? "is-open"
    : scrolled
      ? "is-scrolled"
      : onHero
        ? "is-over-hero"
        : "is-top";

  return (
    <>
      <header ref={headerRef} className={`nav ${state}`} data-nav-tone={tone}>
        <div className="nav__surface" aria-hidden="true" />
        <div className="nav__inner wrap">
          <Link className="nav__brand" to="/" aria-label="AiMantra, home" onClick={onNav("/", "Home")}>
            <Logo />
          </Link>

          <nav className="nav__links" aria-label="Main" ref={linksRef} onMouseLeave={rest}>
            <span className="nav__pill" ref={pillRef} aria-hidden="true" />
            {NAV.map((item) => {
              const active = isActive(pathname, item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={active ? "is-active" : undefined}
                  aria-current={active ? "page" : undefined}
                  onClick={onNav(item.to, item.label)}
                  onMouseEnter={(e) => place(e.currentTarget)}
                  onFocus={(e) => place(e.currentTarget)}
                  onBlur={rest}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="nav__end">
            <ThemeToggle className="nav__theme" />
            {ctaShown && (
            <Link className="nav__cta" to={ctaTarget} onClick={onNav(ctaTarget, ctaLabel, "cta")}>
              <span className="nav__cta-label">{ctaLabel}</span>
              <span className="nav__cta-icon" aria-hidden="true">
                <Arrow size={14} />
              </span>
            </Link>
            )}
            <button
              ref={menuBtn}
              type="button"
              className="nav__menu"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
            >
              <span className="nav__menu-lines" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>
        <span className="nav__progress" aria-hidden="true">
          <span ref={progressRef} />
        </span>
      </header>

      <div
        id="mobile-menu"
        ref={sheetRef}
        className={`sheet${open ? " is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        aria-hidden={!open}
        inert={open ? undefined : ""}
      >
        <div className="sheet__glow" aria-hidden="true" />
        <nav className="sheet__links wrap" aria-label="Mobile">
          <p className="sheet__label">{navContent.menuLabel || "Menu"}</p>
          <ul>
            {NAV.map((item, i) => {
              const active = isActive(pathname, item.to);
              return (
                <li key={item.to} style={{ "--i": i }}>
                  <Link
                    to={item.to}
                    className={active ? "is-active" : undefined}
                    aria-current={active ? "page" : undefined}
                    onClick={onNav(item.to, item.label)}
                    tabIndex={open ? 0 : -1}
                  >
                    <span className="sheet__num">{String(i + 1).padStart(2, "0")}</span>
                    <span className="sheet__text">{item.label}</span>
                    <ArrowUpRight className="sheet__arrow" size={22} strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="sheet__foot wrap" style={{ "--i": NAV.length }}>
          {ctaShown && (
          <Link className="sheet__cta" to={ctaTarget} onClick={onNav(ctaTarget, ctaLabel, "cta")} tabIndex={open ? 0 : -1}>
            {ctaLabel} <Arrow size={16} />
          </Link>
          )}
          <div className="sheet__meta">
            {site.email && (
              <a className="sheet__mail" href={`mailto:${site.email}`} tabIndex={open ? 0 : -1}>
                <Mail size={16} strokeWidth={1.8} aria-hidden="true" />
                <span>{site.email}</span>
              </a>
            )}
            <span className="sheet__theme">
              <span>Theme</span> <ThemeToggle />
            </span>
          </div>
        </div>
      </div>
    </>
  );
}

export default Navbar;
