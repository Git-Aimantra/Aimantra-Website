import axios from "axios";
import { SITE } from "./config";
import { clearAuth, getToken, setAuth } from "./utils/auth";

// The Express API (server/) is served from /api on the same origin: by Vercel in
// production and through src/setupProxy.js in development.
export const API_BASE_URL = (
  process.env.REACT_APP_API_BASE_URL ||
  "/api"
).replace(/\/+$/, "");

export const ENDPOINTS = {
  health: `${API_BASE_URL}/health/`,
  career: `${API_BASE_URL}/career/`,
  jobApplication: `${API_BASE_URL}/jobapplication/`,
  contact: process.env.REACT_APP_CONTACT_ENDPOINT || `${API_BASE_URL}/contact`,
  newsletter: process.env.REACT_APP_NEWSLETTER_ENDPOINT || `${API_BASE_URL}/contact/`,
  projects: `${API_BASE_URL}/projects/`,
  services: `${API_BASE_URL}/services/`,
  siteSettings: `${API_BASE_URL}/site-settings/`,
  contentBlocks: `${API_BASE_URL}/content-blocks/`,
  authLogin: `${API_BASE_URL}/auth/login/`,
  authLogout: `${API_BASE_URL}/auth/logout/`,
  authMe: `${API_BASE_URL}/auth/me/`,
  dashboard: `${API_BASE_URL}/dashboard/`,
};

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { Accept: "application/json" },
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Token ${token}`;
  }
  return config;
});

function asArray(data) {
  return Array.isArray(data) ? data : [];
}

// --- Auth ------------------------------------------------------------------

export async function login(username, password) {
  const { data } = await api.post("/auth/login/", { username, password });
  setAuth(data.token, data.username);
  return data;
}

export async function logout() {
  try {
    await api.post("/auth/logout/");
  } catch {
    /* ignore */
  } finally {
    clearAuth();
  }
}

export async function fetchMe() {
  const { data } = await api.get("/auth/me/");
  return data;
}

export async function fetchDashboard() {
  const { data } = await api.get("/dashboard/");
  return data;
}

// --- Careers ---------------------------------------------------------------

export async function fetchCareers({ signal, all = false } = {}) {
  const { data } = await api.get("/career/", {
    signal,
    params: all ? { all: 1 } : undefined,
  });
  return asArray(data);
}

export async function createCareer(payload, { signal } = {}) {
  const { data } = await api.post("/career/", payload, { signal });
  return data;
}

export async function updateCareer(id, payload) {
  const { data } = await api.patch(`/career/${id}/`, payload);
  return data;
}

export async function deleteCareer(id) {
  await api.delete(`/career/${id}/`);
}

// --- Applications ----------------------------------------------------------

export async function fetchApplications({ signal } = {}) {
  const { data } = await api.get("/jobapplication/", { signal });
  return asArray(data);
}

export async function deleteApplication(id) {
  await api.delete(`/jobapplication/${id}/`);
}

export async function submitJobApplication(fields, { signal } = {}) {
  const formData = new FormData();
  formData.append("job", fields.job);
  formData.append("full_name", fields.full_name);
  formData.append("email", fields.email);
  formData.append("phone", fields.phone);
  formData.append("experience", fields.experience || "");
  formData.append("cover_letter", fields.cover_letter || "");
  if (fields.resume) formData.append("resume", fields.resume);

  const { data } = await api.post("/jobapplication/", formData, {
    signal,
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 30000,
  });
  return data;
}

// --- Leads -----------------------------------------------------------------

export async function fetchLeads({ signal } = {}) {
  const { data } = await api.get("/contact/", { signal });
  return asArray(data);
}

export async function deleteLead(id) {
  await api.delete(`/contact/${id}/`);
}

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

// --- CMS content -----------------------------------------------------------

export async function fetchProjects({ signal, all = false } = {}) {
  const { data } = await api.get("/projects/", {
    signal,
    params: all ? { all: 1 } : undefined,
  });
  return asArray(data);
}

export async function saveProject(payload) {
  const slug = payload.id || payload.slug;
  if (payload.pk || (slug && payload._existing)) {
    const key = slug;
    const { data } = await api.patch(`/projects/${key}/`, payload);
    return data;
  }
  const { data } = await api.post("/projects/", payload);
  return data;
}

export async function updateProject(slug, payload) {
  const { data } = await api.patch(`/projects/${slug}/`, payload);
  return data;
}

export async function createProject(payload) {
  const { data } = await api.post("/projects/", payload);
  return data;
}

export async function deleteProject(slug) {
  await api.delete(`/projects/${slug}/`);
}

export async function fetchServices({ signal, all = false } = {}) {
  const { data } = await api.get("/services/", {
    signal,
    params: all ? { all: 1 } : undefined,
  });
  return asArray(data);
}

export async function createService(payload) {
  const { data } = await api.post("/services/", payload);
  return data;
}

export async function updateService(slug, payload) {
  const { data } = await api.patch(`/services/${slug}/`, payload);
  return data;
}

export async function deleteService(slug) {
  await api.delete(`/services/${slug}/`);
}

export async function fetchSiteSettings({ signal } = {}) {
  const { data } = await api.get("/site-settings/", { signal });
  return data;
}

export async function updateSiteSettings(payload) {
  const { data } = await api.patch("/site-settings/", payload);
  return data;
}

export async function fetchContentBlocks({ signal } = {}) {
  const { data } = await api.get("/content-blocks/", { signal });
  return asArray(data);
}

export async function fetchContentBlock(key, { signal } = {}) {
  const { data } = await api.get(`/content-blocks/${key}/`, { signal });
  return data;
}

export async function updateContentBlock(key, payload) {
  const { data } = await api.patch(`/content-blocks/${key}/`, payload);
  return data;
}

export async function checkApiHealth() {
  const { data } = await api.get("/health/");
  return data;
}

export default api;
