/**
 * Contact-form mail over Gmail SMTP (nodemailer + an app password).
 * Mail never blocks or fails a submission: each send is time-boxed and its
 * result is returned as "sent" | "failed" | "skipped".
 */
const nodemailer = require("nodemailer");
const { config } = require("../env");

let transporter;
function getTransporter() {
  if (transporter !== undefined) return transporter;
  const m = config.mail;
  if (!m.enabled) transporter = null;
  else if (m.transport === "json") transporter = nodemailer.createTransport({ jsonTransport: true });
  else if (m.user && m.pass) {
    transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: m.user, pass: m.pass },
      connectionTimeout: m.timeoutMs,
      greetingTimeout: m.timeoutMs,
      socketTimeout: m.timeoutMs,
    });
  } else transporter = null;
  return transporter;
}

function mailStatus() {
  const m = config.mail;
  return {
    enabled: m.enabled,
    transport: m.transport,
    configured: Boolean(getTransporter()),
    from: m.user || null,
    adminTo: m.adminTo || null,
  };
}

const esc = (s) =>
  String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

function fill(tpl, vars, escape = false) {
  return String(tpl || "").replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k) => {
    const v = vars[k] == null ? "" : String(vars[k]);
    return escape ? esc(v) : v;
  });
}

const textToHtml = (text) =>
  esc(text)
    .split(/\n{2,}/)
    .map((p) => '<p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:#33415c;">' + p.replace(/\n/g, "<br>") + "</p>")
    .join("");

function templateVars(enquiry, site = {}) {
  const name = (enquiry.name || "").trim();
  return {
    name,
    firstName: name.split(/\s+/)[0] || "there",
    email: enquiry.email || "",
    company: enquiry.company || "",
    phone: enquiry.phone || "",
    message: enquiry.message || "",
    siteName: "AiMantra",
    siteEmail: site.email || "",
    sitePhone: site.phone || "",
  };
}

/** Branded HTML shell (table layout so it renders in Gmail/Outlook). */
function brandedHtml({ heading, bodyHtml, site = {} }) {
  const logo = /^https:\/\//.test(config.siteUrl)
    ? '<img src="' + esc(config.siteUrl) + '/logo-horizontal.png" width="168" alt="AiMantra" style="display:block;border:0;height:auto;max-width:168px;">'
    : '<span style="font-size:22px;font-weight:700;letter-spacing:.04em;color:#ffffff;"><span style="color:#f06a6e;">Ai</span>MANTRA</span>';
  const contact = [site.email && esc(site.email), site.phone && esc(site.phone), site.address && esc(site.address)]
    .filter(Boolean)
    .join(" &middot; ");
  return (
    '<!doctype html><html><body style="margin:0;padding:0;background:#eef1f6;font-family:Poppins,Segoe UI,Arial,sans-serif;">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef1f6;padding:32px 12px;"><tr><td align="center">' +
    '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:14px;overflow:hidden;">' +
    '<tr><td style="background:#0e1a2e;padding:26px 32px;">' + logo + "</td></tr>" +
    '<tr><td style="height:3px;background:linear-gradient(90deg,#f06a6e 0 34%,#7aa7ee 34% 100%);background-color:#7aa7ee;font-size:0;line-height:0;">&nbsp;</td></tr>' +
    '<tr><td style="padding:32px 32px 12px;">' +
    (heading ? '<h1 style="margin:0 0 18px;font-size:22px;line-height:1.3;color:#0e1a2e;">' + esc(heading) + "</h1>" : "") +
    bodyHtml +
    "</td></tr>" +
    '<tr><td style="padding:18px 32px 28px;border-top:1px solid #e6eaf1;font-size:12px;line-height:1.6;color:#7a869c;">AiMantra &middot; Websites, apps &amp; custom software' +
    (contact ? "<br>" + contact : "") +
    "</td></tr></table></td></tr></table></body></html>"
  );
}

function renderAutoReply(tpl, enquiry, site) {
  const vars = templateVars(enquiry, site);
  return {
    subject: fill(tpl.subject, vars).replace(/[\r\n]+/g, " ").slice(0, 200),
    html: brandedHtml({ heading: fill(tpl.heading, vars), bodyHtml: textToHtml(fill(tpl.body, vars)), site }),
    text: fill(tpl.body, vars),
  };
}

function renderAdminNotify(tpl, enquiry, site) {
  const vars = templateVars(enquiry, site);
  const rows = [
    ["Name", enquiry.name],
    ["Email", enquiry.email],
    ["Company", enquiry.company],
    ["Phone", enquiry.phone],
    ["Type", enquiry.type],
  ]
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        '<tr><td style="padding:6px 12px 6px 0;color:#7a869c;font-size:13px;vertical-align:top;">' + k +
        '</td><td style="padding:6px 0;color:#0e1a2e;font-size:14px;">' + esc(v) + "</td></tr>"
    )
    .join("");
  const adminUrl = config.siteUrl + "/admin/enquiries/" + enquiry.id;
  const bodyHtml =
    '<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 18px;">' + rows + "</table>" +
    textToHtml(enquiry.message || "") +
    '<p style="margin:8px 0 18px;"><a href="' + esc(adminUrl) + '" style="display:inline-block;background:#0e1a2e;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:8px;font-size:14px;">Open in admin</a></p>';
  return {
    subject: fill(tpl.subject, vars).replace(/[\r\n]+/g, " ").slice(0, 200),
    html: brandedHtml({ heading: "New enquiry from the website", bodyHtml, site }),
    text: [
      "New enquiry from the website", "",
      "Name: " + enquiry.name, "Email: " + enquiry.email,
      enquiry.company ? "Company: " + enquiry.company : "",
      enquiry.phone ? "Phone: " + enquiry.phone : "", "",
      enquiry.message || "", "", adminUrl,
    ].filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n"),
  };
}

function withTimeout(promise, ms) {
  let t;
  return Promise.race([
    promise,
    new Promise((_, rej) => {
      t = setTimeout(() => rej(new Error("Mail timed out after " + ms + " ms")), ms);
    }),
  ]).finally(() => clearTimeout(t));
}

async function send(message) {
  const tx = getTransporter();
  if (!tx) return { status: "skipped" };
  try {
    const info = await withTimeout(
      tx.sendMail({ from: { name: config.mail.fromName, address: config.mail.user || "no-reply@localhost" }, ...message }),
      config.mail.timeoutMs
    );
    if (config.mail.transport === "json") console.log("[mail] (json transport) to=%s subject=%s", message.to, message.subject);
    return { status: "sent", id: info && info.messageId };
  } catch (err) {
    console.error("[mail] send failed to=%s: %s", message.to, err.message);
    return { status: "failed", error: err.message };
  }
}

/** Sends the admin notification and the visitor auto-reply in parallel. Never throws. */
async function sendEnquiryMails(enquiry, { templates, site }) {
  const admin = config.mail.adminTo
    ? send({ to: config.mail.adminTo, replyTo: { name: enquiry.name, address: enquiry.email }, ...renderAdminNotify(templates.adminNotify, enquiry, site) })
    : Promise.resolve({ status: "skipped", error: "ADMIN_NOTIFY_EMAIL not set" });
  const reply = templates.autoReply.enabled
    ? send({
        to: { name: enquiry.name, address: enquiry.email },
        replyTo: config.mail.adminTo || undefined,
        ...renderAutoReply(templates.autoReply, enquiry, site),
      })
    : Promise.resolve({ status: "skipped" });
  const [a, r] = await Promise.all([admin, reply]);
  const errors = [a.error && "admin: " + a.error, r.error && "reply: " + r.error].filter(Boolean);
  return { adminMailStatus: a.status, replyMailStatus: r.status, mailError: errors.join(" | ") || null };
}

module.exports = { mailStatus, sendEnquiryMails, renderAutoReply, renderAdminNotify };
