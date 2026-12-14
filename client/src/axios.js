import axios from "axios";
import { SITE } from "./config";

// The Express API (server/) is served from /api on the same origin: by Vercel in
// production and through src/setupProxy.js in development.
export const API_BASE_URL = (
  process.env.REACT_APP_API_BASE_URL ||
  "/api"
).replace(/\/+$/, "");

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
