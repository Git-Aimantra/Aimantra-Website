/**
 * Public analytics IDs (CRA embeds REACT_APP_* at build time).
 * Never put private service-account keys here — those stay on the Django API.
 */
const trim = (v) => (typeof v === "string" ? v.trim() : "");

export const GA_MEASUREMENT_ID = trim(process.env.REACT_APP_GA_MEASUREMENT_ID);
export const GTM_ID = trim(process.env.REACT_APP_GTM_ID);
export const CLARITY_PROJECT_ID = trim(process.env.REACT_APP_CLARITY_PROJECT_ID);
export const GSC_VERIFICATION = trim(process.env.REACT_APP_GSC_VERIFICATION);

/** When false, scripts stay unloaded (local/dev without IDs, or after opt-out). */
export function analyticsEnabled() {
  if (typeof window === "undefined") return false;
  try {
    if (window.localStorage.getItem("am-analytics-opt-out") === "1") return false;
  } catch {
    /* ignore */
  }
  return Boolean(GA_MEASUREMENT_ID || GTM_ID || CLARITY_PROJECT_ID);
}

export function hasGa() {
  return Boolean(GA_MEASUREMENT_ID);
}

export function hasGtm() {
  return Boolean(GTM_ID);
}

export function hasClarity() {
  return Boolean(CLARITY_PROJECT_ID);
}
