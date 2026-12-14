import axios from "axios";
import { ENDPOINTS } from "../../axios";

/** POST /api/careers/apply (server/src/routes/public.js). Override with REACT_APP_CAREERS_ENDPOINT. */
export const CAREERS_ENDPOINT = ENDPOINTS.careersApply;

export class CareerApplyError extends Error {
  constructor(kind, message, fields = {}) {
    super(message);
    this.kind = kind;
    this.fields = fields;
  }
}

export const RESUME_MAX_BYTES = 5 * 1024 * 1024;
export const RESUME_EXTENSIONS = ["pdf", "doc", "docx"];

/**
 * Sends the general application as multipart/form-data.
 * Resolves on 201 only. Rejects with a CareerApplyError (kind, message, fields) otherwise.
 */
export async function submitCareerApplication(values, { onProgress } = {}) {
  const body = new FormData();
  body.append("full_name", values.fullName.trim());
  body.append("email", values.email.trim());
  body.append("phone", values.phone.trim());
  body.append("position", values.position);
  body.append("experience", values.experience);
  body.append("portfolio_url", values.portfolio.trim());
  body.append("introduction", values.intro.trim());
  body.append("consent", values.consent ? "true" : "false");
  body.append("website", values.website || "");
  body.append("resume", values.resume);

  try {
    const res = await axios.post(CAREERS_ENDPOINT, body, {
      timeout: 45000,
      headers: { Accept: "application/json" },
      onUploadProgress: (e) => {
        if (onProgress && e.total) onProgress(Math.round((e.loaded / e.total) * 100));
      },
    });
    if (res.status !== 201) throw Object.assign(new Error("Unexpected response"), { response: res });
    return res.data;
  } catch (err) {
    const status = err.response?.status;
    const data = err.response?.data;
    if (!err.response) {
      throw new CareerApplyError("network", "We couldn't reach our server. Check your connection and try again, or email us your CV.");
    }
    if (status === 400 && data && typeof data === "object") {
      const fields = {};
      Object.entries(data).forEach(([k, v]) => {
        fields[k] = Array.isArray(v) ? String(v[0]) : String(v);
      });
      throw new CareerApplyError("invalid", "Please check the highlighted fields.", fields);
    }
    if (status === 429) {
      throw new CareerApplyError("limited", "Too many attempts from this connection. Please wait a little and try again.");
    }
    if (status === 503) {
      throw new CareerApplyError("unavailable", "Online applications aren't available right now. Please email your CV and a short note instead.");
    }
    throw new CareerApplyError("failed", "Something went wrong while sending your application. Please try again, or email us your CV.");
  }
}
