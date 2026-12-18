import { GA_MEASUREMENT_ID, hasGa, hasGtm, analyticsEnabled } from "./config";
import { Events } from "./events";

const recent = new Map();
const DEDUPE_MS = 800;

function shouldDedupe(key) {
  const now = Date.now();
  const last = recent.get(key) || 0;
  if (now - last < DEDUPE_MS) return true;
  recent.set(key, now);
  if (recent.size > 200) {
    const cutoff = now - DEDUPE_MS * 2;
    for (const [k, t] of recent) {
      if (t < cutoff) recent.delete(k);
    }
  }
  return false;
}

function pushDataLayer(payload) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
}

function gtagEvent(name, params = {}) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", name, params);
}

/**
 * Fire a named event to GTM dataLayer and/or GA4 gtag.
 * Never sends passwords or free-text form bodies.
 */
export function trackEvent(name, params = {}) {
  if (!analyticsEnabled()) return;
  const safe = sanitizeParams(params);
  const dedupeKey = `${name}:${JSON.stringify(safe)}`;
  if (shouldDedupe(dedupeKey)) return;

  if (hasGtm()) {
    pushDataLayer({ event: name, ...safe });
  }
  if (hasGa()) {
    gtagEvent(name, { ...safe, send_to: GA_MEASUREMENT_ID });
  }
}

function sanitizeParams(params) {
  const out = {};
  const blocked = /password|passwd|secret|token|card|cvv|ssn|resume|message|body|content/i;
  Object.entries(params || {}).forEach(([k, v]) => {
    if (blocked.test(k)) return;
    if (v == null) return;
    if (typeof v === "string" && v.length > 200) {
      out[k] = v.slice(0, 200);
      return;
    }
    if (typeof v === "object") return;
    out[k] = v;
  });
  return out;
}

let lastPath = "";

/** SPA page view — call on every client-side route change (once per path). */
export function trackPageView(path, title) {
  if (!analyticsEnabled()) return;
  const page_path = path || (typeof window !== "undefined" ? window.location.pathname + window.location.search : "/");
  const page_title = title || (typeof document !== "undefined" ? document.title : "");
  if (page_path === lastPath) return;
  lastPath = page_path;

  if (hasGtm()) {
    pushDataLayer({
      event: Events.PAGE_VIEW,
      page_path,
      page_title,
      page_location: typeof window !== "undefined" ? window.location.href : "",
    });
  }
  if (hasGa() && typeof window.gtag === "function") {
    window.gtag("event", "page_view", {
      page_path,
      page_title,
      page_location: typeof window !== "undefined" ? window.location.href : "",
      send_to: GA_MEASUREMENT_ID,
    });
  }
}

export function trackCta(label, location = "unknown") {
  trackEvent(Events.CTA_CLICK, { cta_label: label, cta_location: location });
}

export function trackNav(label, href) {
  trackEvent(Events.NAV_CLICK, { link_text: label, link_url: href });
}

export function trackContactStart() {
  trackEvent(Events.CONTACT_START, { form_id: "contact" });
}

export function trackContactSuccess({ source } = {}) {
  trackEvent(Events.CONTACT_SUCCESS, {
    form_id: "contact",
    lead_source: source || "website",
    value: 1,
    currency: "INR",
  });
}

export function trackContactFail(reason) {
  trackEvent(Events.CONTACT_FAIL, { form_id: "contact", error_reason: reason || "unknown" });
}

export function trackCareerSuccess({ role } = {}) {
  trackEvent(Events.CAREER_APPLY_SUCCESS, { form_id: "career", job_role: role || "general" });
}

export function trackProjectView(slug, name) {
  trackEvent(Events.PROJECT_VIEW, { project_slug: slug, project_name: name || slug });
}

export function trackServiceView(slug, name) {
  trackEvent(Events.SERVICE_VIEW, { service_slug: slug, service_name: name || slug });
}

export function trackWhatsApp(location = "unknown") {
  trackEvent(Events.WHATSAPP_CLICK, { click_location: location });
}

export function trackPhone(location = "unknown") {
  trackEvent(Events.PHONE_CLICK, { click_location: location });
}

export function trackEmail(location = "unknown") {
  trackEvent(Events.EMAIL_CLICK, { click_location: location });
}

export function trackTestimonial(action, index) {
  trackEvent(Events.TESTIMONIAL_INTERACT, { interaction: action, item_index: index });
}

/** Bind once: tel:/mailto:/wa.me clicks anywhere in the public site. */
export function bindOutboundContactClicks(root = document) {
  if (typeof document === "undefined" || root.__amOutboundBound) return;
  root.__amOutboundBound = true;
  root.addEventListener(
    "click",
    (e) => {
      const a = e.target?.closest?.("a[href]");
      if (!a) return;
      const href = (a.getAttribute("href") || "").trim().toLowerCase();
      const loc = a.dataset.trackLoc || "site";
      if (href.startsWith("tel:")) trackPhone(loc);
      else if (href.startsWith("mailto:")) trackEmail(loc);
      else if (href.includes("wa.me") || href.includes("whatsapp.com") || href.includes("api.whatsapp.com")) {
        trackWhatsApp(loc);
      }
    },
    true
  );
}
