import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { analyticsEnabled, GSC_VERIFICATION, isProductionAnalytics } from "./config";
import { Events } from "./events";
import { loadAllAnalytics } from "./loaders";
import { bindOutboundContactClicks, trackEvent, trackPageView } from "./tracker";

function ensureGscMeta() {
  if (!isProductionAnalytics() || !GSC_VERIFICATION || typeof document === "undefined") return;
  let el = document.querySelector('meta[name="google-site-verification"]');
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute("content", GSC_VERIFICATION);
    document.head.appendChild(el);
  }
  el.setAttribute("content", GSC_VERIFICATION);
}

/**
 * Loads GA4 / GTM / Clarity after first paint and tracks SPA route changes.
 * Mount once inside the public site shell (not admin).
 */
export default function AnalyticsProvider({ children }) {
  const location = useLocation();
  const booted = useRef(false);

  useEffect(() => {
    ensureGscMeta();
    // Never inject trackers on the admin panel.
    if (location.pathname.startsWith("/admin")) return undefined;
    if (!analyticsEnabled()) return undefined;

    const boot = () => {
      if (booted.current) return;
      booted.current = true;
      loadAllAnalytics();
      bindOutboundContactClicks(document);
    };

    let idleId;
    let timer;
    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(boot, { timeout: 2500 });
    } else {
      timer = window.setTimeout(boot, 1200);
    }
    return () => {
      if (idleId != null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (timer) window.clearTimeout(timer);
    };
  }, [location.pathname]);

  useEffect(() => {
    if (!analyticsEnabled()) return;
    if (location.pathname.startsWith("/admin")) return;
    const path = `${location.pathname}${location.search || ""}`;
    const t = window.setTimeout(() => {
      trackPageView(path, document.title);
      const p = location.pathname.replace(/\/+$/, "") || "/";
      // Named funnel events (not extra page_view — that is already sent above).
      if (p === "/about") trackEvent("about_page_view", { page_path: p });
      if (p === "/services" || p.startsWith("/services/")) trackEvent("services_page_view", { page_path: p });
      if (p === "/projects" || p.startsWith("/projects/")) trackEvent("projects_page_view", { page_path: p });
      if (p === "/contact") trackEvent(Events.CONTACT_VIEW, { page_path: p });
      if (p === "/career") trackEvent(Events.CAREER_VIEW, { page_path: p });
    }, 50);
    return () => window.clearTimeout(t);
  }, [location.pathname, location.search]);

  return children;
}
