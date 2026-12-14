import axios from "axios";
import { ENDPOINTS } from "../../axios";

/**
 * POST {API_BASE_URL}/contact (server/src/routes/public.js), or REACT_APP_CONTACT_ENDPOINT
 * when set. The API stores the enquiry, emails the team and sends the visitor an
 * auto-reply; enquiries appear in /admin/enquiries.
 */
export const CONTACT_ENDPOINT = ENDPOINTS.contact;

export class InquiryError extends Error {
  constructor(kind, message, fields = {}) {
    super(message);
    this.kind = kind;
    this.fields = fields;
  }
}

/** The lead model stores one message, so the structured answers lead it. */
export function composeMessage(v) {
  return [
    `Service: ${v.service || "-"}`,
    `Phone: ${v.phone.trim() || "-"}`,
    `Budget: ${v.budget || "Not specified"}`,
    `Timeline: ${v.timeline || "Not specified"}`,
    "",
    v.message.trim(),
  ].join("\n");
}

export function mailtoHref(email, v) {
  const subject = `Project inquiry from ${v.name.trim() || "the website"}${v.company.trim() ? ` (${v.company.trim()})` : ""}`;
  const body = [`Name: ${v.name.trim()}`, `Email: ${v.email.trim()}`, v.company.trim() ? `Company: ${v.company.trim()}` : "", composeMessage(v)]
    .filter(Boolean)
    .join("\n");
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/**
 * Sends the inquiry as JSON. Resolves only on a 2xx response; anything else
 * rejects with an InquiryError, so the page never shows success it didn't get.
 */
export async function submitInquiry(v, { elapsedMs } = {}) {
  const payload = {
    type: "contact",
    name: v.name.trim(),
    email: v.email.trim(),
    company: v.company.trim(),
    message: composeMessage(v),
    // Spam checks, read by the server: honeypot + fill time.
    website: v.website || "",
    elapsed_ms: Math.round(elapsedMs || 0),
  };
  let res;
  try {
    res = await axios.post(CONTACT_ENDPOINT, payload, {
      timeout: 20000,
      headers: { Accept: "application/json", "Content-Type": "application/json" },
    });
  } catch (err) {
    const status = err.response?.status;
    const data = err.response?.data;
    if (!err.response) {
      throw new InquiryError("network", "We couldn\u2019t reach our server, so your inquiry wasn\u2019t sent.");
    }
    if (status === 400 && data && typeof data === "object") {
      const fields = {};
      Object.entries(data).forEach(([k, val]) => {
        fields[k] = Array.isArray(val) ? String(val[0]) : String(val);
      });
      throw new InquiryError("invalid", "Some details need another look before we can send this.", fields);
    }
    if (status === 429) {
      throw new InquiryError("limited", "Too many inquiries from this connection. Please wait a little and try again.");
    }
    throw new InquiryError("failed", "Something went wrong on our side, so your inquiry wasn\u2019t sent.");
  }
  if (res.status < 200 || res.status >= 300) {
    throw new InquiryError("failed", "Something went wrong on our side, so your inquiry wasn\u2019t sent.");
  }
  return res.data || {};
}
