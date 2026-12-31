import {
  CLARITY_PROJECT_ID,
  GA_MEASUREMENT_ID,
  GTM_ID,
  hasClarity,
  hasGa,
  hasGtm,
} from "./config";

let gtmLoaded = false;
let gaLoaded = false;
let clarityLoaded = false;

function injectScript(src, attrs = {}) {
  if (typeof document === "undefined") return null;
  const existing = document.querySelector(`script[src="${src}"]`);
  if (existing) return existing;
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  Object.entries(attrs).forEach(([k, v]) => {
    if (v != null) s.setAttribute(k, v);
  });
  document.head.appendChild(s);
  return s;
}

/** Google Tag Manager — preferred when GTM_ID is set (can also host GA4). */
export function loadGtm() {
  if (gtmLoaded || !hasGtm() || typeof window === "undefined") return;
  gtmLoaded = true;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  injectScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`);
  if (!document.getElementById("gtm-noscript")) {
    const noscript = document.createElement("noscript");
    noscript.id = "gtm-noscript";
    const iframe = document.createElement("iframe");
    iframe.src = `https://www.googletagmanager.com/ns.html?id=${encodeURIComponent(GTM_ID)}`;
    iframe.height = "0";
    iframe.width = "0";
    iframe.style.cssText = "display:none;visibility:hidden";
    iframe.title = "Google Tag Manager";
    noscript.appendChild(iframe);
    document.body.insertBefore(noscript, document.body.firstChild);
  }
}

/**
 * Direct GA4 gtag when Measurement ID is set and GTM is not used,
 * or when both are set (gtag still useful for DebugView / dual send).
 */
export function loadGa4() {
  if (typeof window === "undefined") return;
  const id = hasGa() ? GA_MEASUREMENT_ID : "";
  if (gaLoaded === id) return;
  if (gaLoaded) window[`ga-disable-${gaLoaded}`] = true;
  gaLoaded = id;
  if (!id) return;
  window[`ga-disable-${id}`] = false;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
  }
  injectScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`);
  window.gtag("js", new Date());
  window.gtag("config", id, {
    send_page_view: false,
    anonymize_ip: true,
  });
}

export function loadClarity() {
  if (clarityLoaded || !hasClarity() || typeof window === "undefined") return;
  clarityLoaded = true;
  (function (c, l, a, r, i, t, y) {
    c[a] =
      c[a] ||
      function () {
        (c[a].q = c[a].q || []).push(arguments);
      };
    t = l.createElement(r);
    t.async = 1;
    t.src = "https://www.clarity.ms/tag/" + i;
    y = l.getElementsByTagName(r)[0];
    y.parentNode.insertBefore(t, y);
  })(window, document, "clarity", "script", CLARITY_PROJECT_ID);
}

export function loadAllAnalytics() {
  loadGtm();
  // If GTM is present, GA4 is usually configured inside GTM. Still load gtag
  // when Measurement ID is set so SPA page_view / events work without waiting on GTM.
  loadGa4();
  loadClarity();
}
