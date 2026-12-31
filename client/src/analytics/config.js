/**
 * Public analytics IDs from the frontend build environment.
 * Trackers run only on the production site, never in local development.
 * Never put private service-account keys here — those stay on the Django API.
 */
const trim = (v) => (typeof v === "string" ? v.trim() : "");

export const GA_MEASUREMENT_ID = trim(process.env.REACT_APP_GA_MEASUREMENT_ID);
export const GTM_ID = trim(process.env.REACT_APP_GTM_ID);
export const CLARITY_PROJECT_ID = trim(process.env.REACT_APP_CLARITY_PROJECT_ID);
export const GSC_VERIFICATION = trim(process.env.REACT_APP_GSC_VERIFICATION);

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);

export function isProductionAnalytics() {
  if (process.env.NODE_ENV !== "production") return false;
  if (typeof window === "undefined") return false;
  return !LOCAL_HOSTS.has(window.location.hostname);
}

/** When false, scripts stay unloaded (local/dev, missing IDs, or after opt-out). */
export function analyticsEnabled() {
  if (!isProductionAnalytics()) return false;
  try {
    if (window.localStorage.getItem("am-analytics-opt-out") === "1") return false;
  } catch {
    /* ignore */
  }
  return Boolean(GA_MEASUREMENT_ID || GTM_ID || CLARITY_PROJECT_ID);
}

export function hasGa() {
  return isProductionAnalytics() && Boolean(GA_MEASUREMENT_ID);
}

export function hasGtm() {
  return isProductionAnalytics() && Boolean(GTM_ID);
}

export function hasClarity() {
  return isProductionAnalytics() && Boolean(CLARITY_PROJECT_ID);
}
