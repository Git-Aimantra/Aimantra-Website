import axios from "axios";
import { API_BASE_URL } from "../axios";

/**
 * Admin API client. The session is an httpOnly cookie set by the API, so
 * requests only need credentials; X-Requested-With is the API's CSRF guard.
 */
const api = axios.create({
  baseURL: API_BASE_URL + "/admin",
  withCredentials: true,
  timeout: 30000,
  headers: {
    Accept: "application/json",
    "X-Requested-With": "aimantra-admin",
    ...(API_BASE_URL.includes("ngrok") ? { "ngrok-skip-browser-warning": "1" } : {}),
  },
});

const TOKEN_KEY = "am_admin_session";

function readToken() {
  try {
    return sessionStorage.getItem(TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

function writeToken(token) {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    /* private mode */
  }
}

api.interceptors.request.use((config) => {
  const token = readToken();
  if (token) config.headers.Authorization = "Bearer " + token;
  return config;
});

let onUnauthorized = () => {};
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn || (() => {});
}

api.interceptors.response.use(
  (r) => r,
  (err) => {
    const url = String((err.config && err.config.url) || "");
    if (err.response && err.response.status === 401 && !url.startsWith("/auth/")) {
      writeToken("");
      onUnauthorized();
    }
    return Promise.reject(err);
  }
);

/** A readable message from an API error. */
export function errorMessage(err, fallback = "Something went wrong.") {
  if (!err || !err.response) return "Can't reach the API. Check that the server is running.";
  const d = err.response.data;
  if (d && typeof d === "object") {
    if (d.detail) return String(d.detail);
    const first = Object.values(d)[0];
    if (Array.isArray(first) && first.length) return String(first[0]);
  }
  return fallback;
}

/** Field errors from a 400 response: { field: "message" }. */
export function fieldErrors(err) {
  const d = err && err.response && err.response.status === 400 ? err.response.data : null;
  const out = {};
  if (d && typeof d === "object") {
    Object.entries(d).forEach(([k, v]) => {
      out[k] = Array.isArray(v) ? v.join(" ") : String(v);
    });
  }
  return out;
}

const data = (p) => p.then((r) => r.data);

function readBlobText(blob) {
  if (typeof blob.text === "function") return blob.text();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsText(blob);
  });
}

export const adminApi = {
  me: () => data(api.get("/auth/me")),
  login: async (email, password) => {
    const result = await data(api.post("/auth/login", { email, password }));
    if (result && result.token) writeToken(result.token);
    return result;
  },
  logout: async () => {
    const result = await data(api.post("/auth/logout"));
    writeToken("");
    return result;
  },
  changePassword: async (currentPassword, newPassword) => {
    const result = await data(api.post("/auth/password", { currentPassword, newPassword }));
    if (result && result.token) writeToken(result.token);
    return result;
  },
  dashboard: () => data(api.get("/dashboard")),
  sections: () => data(api.get("/content")),
  section: (key) => data(api.get("/content/" + encodeURIComponent(key))),
  saveSection: (key, value, updatedAt) =>
    data(api.put("/content/" + encodeURIComponent(key), updatedAt === undefined ? { data: value } : { data: value, updatedAt })),
  revisions: (key) => data(api.get("/content/" + encodeURIComponent(key) + "/revisions")),
  revision: (key, id) => data(api.get("/content/" + encodeURIComponent(key) + "/revisions/" + id)),
  media: (params) => data(api.get("/media", params ? { params } : undefined)),
  deleteMedia: (id) => data(api.delete("/media/" + encodeURIComponent(id))),
  upload(file, onProgress, dir) {
    const form = new FormData();
    form.append("file", file);
    const cleanDir = dir ? String(dir).replace(/[^A-Za-z0-9_/-]/g, "").replace(/^\/+|\/+$/g, "") : "";
    if (cleanDir && !cleanDir.startsWith("private")) form.append("dir", cleanDir);
    return data(
      api.post("/uploads", form, {
        timeout: 60000,
        onUploadProgress: (e) => onProgress && e.total && onProgress(Math.round((e.loaded / e.total) * 100)),
      })
    );
  },
  enquiries: (params) => data(api.get("/enquiries", { params })),
  enquiry: (id) => data(api.get("/enquiries/" + id)),
  setEnquiryStatus: (id, status) => data(api.patch("/enquiries/" + id, { status })),
  deleteEnquiry: (id) => data(api.delete("/enquiries/" + id)),
  applications: (params) => data(api.get("/applications", params ? { params } : undefined)),
  setApplicationStatus: (id, status) => data(api.patch("/applications/" + id, { status })),
  deleteApplication: (id) => data(api.delete("/applications/" + id)),
  resumeUrl: (id) => API_BASE_URL + "/admin/applications/" + id + "/resume",
  async downloadResume(id) {
    try {
      const response = await api.get("/applications/" + encodeURIComponent(id) + "/resume", {
        params: { delivery: "json" },
        responseType: "blob",
      });
      const type = String(response.headers?.["content-type"] || "");
      if (type.includes("application/json")) {
        const payload = JSON.parse(await readBlobText(response.data));
        if (!payload.url || !/^https?:\/\//i.test(payload.url)) throw new Error("Invalid download URL.");
        return { url: payload.url };
      }
      return { blob: response.data };
    } catch (err) {
      const body = err.response && err.response.data;
      if (typeof Blob !== "undefined" && body instanceof Blob) {
        try {
          err.response.data = JSON.parse(await readBlobText(body));
        } catch {
          /* keep the original error */
        }
      }
      throw err;
    }
  },
  mailSettings: () => data(api.get("/settings/mail")),
  saveMailSettings: (templates) => data(api.put("/settings/mail", { templates })),
  previewMail: (templates) => data(api.post("/settings/mail/preview", { templates })),
  analyticsOverview: (params, signal) => data(api.get("/analytics/overview", signal ? { params, signal } : { params })),
  analyticsStatus: () => data(api.get("/analytics/status")),
};

export function formatDate(value) {
  if (!value) return "";
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Kolkata",
    }).format(new Date(value)) + " IST";
  } catch {
    return String(value);
  }
}

export function formatBytes(bytes) {
  const n = Number(bytes);
  if (!Number.isFinite(n) || n <= 0) return "";
  if (n < 1024) return n + " B";
  if (n < 1024 * 1024) return Math.round(n / 102.4) / 10 + " KB";
  return Math.round(n / (1024 * 102.4)) / 10 + " MB";
}
