"use client";

import { useEffect, useRef, lazy, Suspense } from "react";
import { scrollToElement } from "./ui/observe";
import { startMotion } from "./ui/motion";
import { Routes, Route, Navigate, useLocation as useRRLocation, useNavigationType } from "react-router-dom";
import { Navbar } from "./Component/NavBar/Navbar";
import Footer from "./Component/Footer/footer";
import { ThemeProvider } from "./theme/ThemeContext";
import AnalyticsProvider from "./analytics/AnalyticsProvider";
import { PageSkeleton } from "./ui/Skeleton";
import { refreshContent, useContent } from "./data/content";
import { sectionShown } from "./data/visibility";
import Landing from "./Component/Landing/Landing";

const AboutPage    = lazy(() => import("./screens/About/AboutPage"));
const ServicesPage = lazy(() => import("./screens/Services/ServicesPage"));
const ProjectsPage = lazy(() => import("./screens/Projects/ProjectsPage"));
const ProjectDetail = lazy(() => import("./screens/Projects/ProjectDetail"));
const Career       = lazy(() => import("./Component/Career/Career"));
const Contact      = lazy(() => import("./screens/Contact/ContactPage"));
// The superadmin panel has its own layout, routes and styles, loaded only on /admin.
const AdminApp          = lazy(() => import("./admin/AdminApp"));
const NotFound          = lazy(() => import("./screens/NotFound"));
const Legal             = lazy(() => import("./screens/Legal"));

const scrollKey = (pathname, search) => `am_scroll:${pathname}${search || ""}`;

function readSavedScroll(key) {
  try {
    const n = Number(window.sessionStorage.getItem(key));
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

function writeSavedScroll(key, y) {
  try {
    window.sessionStorage.setItem(key, String(Math.max(0, Math.round(y))));
  } catch {
    /* ignore storage errors */
  }
}

function ScrollManager() {
  const { pathname, search, hash, key: locKey } = useRRLocation();
  const navType = useNavigationType();
  const lastPath = useRef(pathname);
  const isInitial = useRef(true);
  const restoring = useRef(false);

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  useEffect(() => {
    const key = scrollKey(pathname, search);
    let raf = 0;
    const persist = () => {
      raf = 0;
      if (restoring.current || document.querySelector(".page-skel, .adm-skel")) return;
      writeSavedScroll(key, window.scrollY);
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(persist);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", persist);
    window.addEventListener("beforeunload", persist);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      persist();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", persist);
      window.removeEventListener("beforeunload", persist);
    };
  }, [pathname, search]);

  useEffect(() => {
    const samePage = lastPath.current === pathname;
    const initial = isInitial.current;
    lastPath.current = pathname;
    isInitial.current = false;

    if (hash) {
      restoring.current = false;
      // Lazy routes paint a moment later, so look for the target for up to ~2s.
      let tries = 0;
      let timer = 0;
      let undo = () => {};
      const seek = () => {
        let el = null;
        try {
          el = document.querySelector(decodeURIComponent(hash));
        } catch (e) {
          el = null;
        }
        if (!el) {
          let id = hash.slice(1);
          try {
            id = decodeURIComponent(id);
          } catch (e) {
            /* use the literal anchor */
          }
          el = document.getElementById(id);
          if (!el && pathname.replace(/\/+$/, "") === "/projects") {
            el = document.getElementById("case-" + id);
          }
        }
        if (el) {
          undo = scrollToElement(el, samePage);
        } else if (tries++ < 25) {
          timer = window.setTimeout(seek, 80);
        }
      };
      timer = window.setTimeout(seek, 60);
      return () => {
        window.clearTimeout(timer);
        undo();
      };
    }

    const shouldRestore = initial || navType === "POP";
    const targetY = shouldRestore ? readSavedScroll(scrollKey(pathname, search)) : 0;

    if (!shouldRestore || targetY <= 0) {
      restoring.current = false;
      if (!initial) window.scrollTo({ top: 0, behavior: "instant" });
      return undefined;
    }

    restoring.current = true;
    let cancelled = false;
    let tries = 0;
    const timers = [];
    const userEvents = ["wheel", "touchstart", "keydown", "pointerdown"];
    const cancel = () => {
      cancelled = true;
      restoring.current = false;
    };
    userEvents.forEach((ev) => window.addEventListener(ev, cancel, { passive: true, once: true }));

    const attempt = () => {
      if (cancelled) return;
      const skel = document.querySelector(".page-skel, .adm-skel");
      const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (!skel && (maxY >= targetY - 4 || tries >= 30)) {
        window.scrollTo({ top: Math.min(targetY, maxY), behavior: "instant" });
        if (maxY >= targetY - 4 || tries >= 40) {
          // One extra settle pass for late-sizing images, then unlock scroll saving.
          timers.push(
            window.setTimeout(() => {
              if (!cancelled) {
                const nextMax = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
                window.scrollTo({ top: Math.min(targetY, nextMax), behavior: "instant" });
              }
              restoring.current = false;
            }, 180)
          );
          return;
        }
      }
      if (tries++ < 60) {
        timers.push(window.setTimeout(attempt, 50));
      } else {
        restoring.current = false;
      }
    };

    attempt();

    return () => {
      cancelled = true;
      restoring.current = false;
      timers.forEach(window.clearTimeout);
      userEvents.forEach((ev) => window.removeEventListener(ev, cancel));
    };
  }, [pathname, search, hash, navType, locKey]);

  return null;
}

function Shell() {
  const { pathname } = useRRLocation();
  const hideLayout = pathname.startsWith("/admin");
  const { sections } = useContent();
  useEffect(() => startMotion(), []);
  useEffect(() => {
    if (!hideLayout) refreshContent();
  }, [hideLayout, pathname]);
  // Each page, including every project detail page, gets its own entrance.
  // The admin panel handles its own page changes, so it keeps one key.
  const routeKey = hideLayout ? "admin" : pathname;

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="site">
        <ScrollManager />
        {!hideLayout && sectionShown(sections.navbar) && <Navbar />}
        <Suspense fallback={<PageSkeleton />}>
          <div className="route-fx" key={routeKey}>
          <Routes>
            <Route path="/"             element={<Landing />} />
            <Route path="/about"        element={<AboutPage />} />
            <Route path="/services"     element={sectionShown(sections.servicesPage) ? <ServicesPage /> : <NotFound />} />
            <Route path="/projects"     element={sectionShown(sections.projectsPage) && sectionShown(sections.projects) ? <ProjectsPage /> : <NotFound />} />
            <Route path="/projects/hrms" element={sectionShown(sections.projects) ? <ProjectDetail id="hrms" /> : <NotFound />} />
            <Route path="/projects/:id" element={sectionShown(sections.projects) ? <ProjectDetail /> : <NotFound />} />
            <Route path="/career"       element={sectionShown(sections.careerPage) ? <Career /> : <NotFound />} />
            <Route path="/contact"      element={sectionShown(sections.contactPage) ? <Contact /> : <NotFound />} />
            <Route path="/privacy"      element={sectionShown(sections.legal) ? <Legal kind="privacy" /> : <NotFound />} />
            <Route path="/terms"        element={sectionShown(sections.legal) ? <Legal kind="terms" /> : <NotFound />} />
            <Route path="/cookies"      element={sectionShown(sections.legal) ? <Legal kind="cookies" /> : <NotFound />} />
            <Route path="/admin-login"       element={<Navigate to="/admin/login" replace />} />
            <Route path="/admin/*"           element={<AdminApp />} />
            <Route path="*"                  element={<NotFound />} />
          </Routes>
          </div>
        </Suspense>
        {!hideLayout && sectionShown(sections.footer) && <Footer />}
      </div>
    </>
  );
}

export function Providers({ children }) {
  return (
    <ThemeProvider>
      <AnalyticsProvider>
        <Shell />
      </AnalyticsProvider>
    </ThemeProvider>
  );
}
