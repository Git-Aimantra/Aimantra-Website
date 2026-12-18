"use client";

import { useEffect, useRef, lazy, Suspense } from "react";
import { scrollToElement } from "./ui/observe";
import { startMotion } from "./ui/motion";
import { Routes, Route, Navigate, useLocation as useRRLocation } from "react-router-dom";
import { Navbar } from "./Component/NavBar/Navbar";
import Footer from "./Component/Footer/footer";
import { ThemeProvider } from "./theme/ThemeContext";
import AnalyticsProvider from "./analytics/AnalyticsProvider";

const Landing      = lazy(() => import("./Component/Landing/Landing"));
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

function ScrollToTop() {
  const { pathname, hash } = useRRLocation();
  const lastPath = useRef(pathname);
  useEffect(() => {
    const samePage = lastPath.current === pathname;
    lastPath.current = pathname;
    if (hash) {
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
    window.scrollTo({ top: 0, behavior: "instant" });
    return undefined;
  }, [pathname, hash]);
  return null;
}

function Shell() {
  const { pathname } = useRRLocation();
  const hideLayout = pathname.startsWith("/admin");
  useEffect(() => startMotion(), []);
  // Each page, including every project detail page, gets its own entrance.
  // The admin panel handles its own page changes, so it keeps one key.
  const routeKey = hideLayout ? "admin" : pathname;

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="site">
        <ScrollToTop />
        {!hideLayout && <Navbar />}
        <Suspense fallback={<div className="route-loading" aria-hidden="true" />}>
          <div className="route-fx" key={routeKey}>
          <Routes>
            <Route path="/"             element={<Landing />} />
            <Route path="/about"        element={<AboutPage />} />
            <Route path="/services"     element={<ServicesPage />} />
            <Route path="/projects"     element={<ProjectsPage />} />
            <Route path="/projects/hrms" element={<ProjectDetail id="hrms" />} />
            <Route path="/projects/:id" element={<ProjectDetail />} />
            <Route path="/career"       element={<Career />} />
            <Route path="/contact"      element={<Contact />} />
            <Route path="/privacy"      element={<Legal kind="privacy" />} />
            <Route path="/terms"        element={<Legal kind="terms" />} />
            <Route path="/cookies"      element={<Legal kind="cookies" />} />
            <Route path="/admin-login"       element={<Navigate to="/admin/login" replace />} />
            <Route path="/admin/*"           element={<AdminApp />} />
            <Route path="*"                  element={<NotFound />} />
          </Routes>
          </div>
        </Suspense>
        {!hideLayout && <Footer />}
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
