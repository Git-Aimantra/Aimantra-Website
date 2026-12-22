import axios from "axios";
import { SITE } from "./config";

// The Django API (server/) is served from /api on the same origin in production (Vercel).
// In development (npm start) the browser calls Django directly on port 8000, so no .env file is
// needed on a fresh checkout. Set REACT_APP_API_BASE_URL to use another address, or /api to go
// through src/setupProxy.js instead.
const LOOPBACK = ["localhost", "127.0.0.1"];
const DEV_API = "http://127.0.0.1:8000/api";

function resolveApiBase() {
  const base = process.env.REACT_APP_API_BASE_URL || (process.env.NODE_ENV === "development" ? DEV_API : "/api");
  if (typeof window === "undefined") return base;
  try {
    // The admin session cookie is SameSite=Lax, so the page and the API must share a host.
    // Open the site on localhost or 127.0.0.1 and the API call follows the same one.
    const url = new URL(base);
    if (LOOPBACK.includes(url.hostname) && LOOPBACK.includes(window.location.hostname)) {
      url.hostname = window.location.hostname;
      return url.toString();
    }
  } catch (e) {
    /* a relative base such as /api needs no change */
  }
  return base;
}

export const API_BASE_URL = resolveApiBase().replace(/\/+$/, "");

// Free ngrok tunnels show a browser warning page with no CORS headers unless this is set.
if (API_BASE_URL.includes("ngrok")) {
  axios.defaults.headers.common["ngrok-skip-browser-warning"] = "1";
}

export const ENDPOINTS = {
  health: `${API_BASE_URL}/health`,
  content: `${API_BASE_URL}/content`,
  contact: process.env.REACT_APP_CONTACT_ENDPOINT || `${API_BASE_URL}/contact`,
  careersApply: process.env.REACT_APP_CAREERS_ENDPOINT || `${API_BASE_URL}/careers/apply`,
};

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { Accept: "application/json" },
});

/** POST a contact / newsletter lead. Falls back to mailto if the API is unreachable. */
export async function sendLead(kind, data) {
  const url = ENDPOINTS[kind] || ENDPOINTS.contact;
  if (url) {
    await axios.post(
      url,
      { type: kind, ...data },
      {
        timeout: 15000,
        headers: { Accept: "application/json", "Content-Type": "application/json" },
      }
    );
    return { mode: "api" };
  }

  const subject = encodeURIComponent(
    `Website enquiry from ${data.name || "a visitor"}${data.company ? ` (${data.company})` : ""}`
  );
  const body = encodeURIComponent(
    [
      `Name: ${data.name || ""}`,
      `Email: ${data.email || ""}`,
      data.company ? `Company: ${data.company}` : "",
      data.source ? `Found us via: ${data.source}` : "",
      "",
      data.message || "",
    ]
      .filter((l, i) => l !== "" || i > 3)
      .join("\n")
  );
  window.location.href = `mailto:${SITE.email}?subject=${subject}&body=${body}`;
  return { mode: "mailto" };
}

export async function checkApiHealth() {
  const { data } = await api.get("/health");
  return data;
}

export default api;
