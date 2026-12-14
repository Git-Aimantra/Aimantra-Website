const express = require("express");
const crypto = require("crypto");
const multer = require("multer");
const { rateLimit } = require("express-rate-limit");
const { z } = require("zod");
const { eq, sql } = require("drizzle-orm");
const { getDb, getPool, schema } = require("../db/client");
const { readAllSections, DEFAULTS } = require("../lib/content");
const { getMailSettings } = require("../lib/settings");
const { sendEnquiryMails } = require("../lib/mailer");
const { putFile } = require("../lib/storage");
const { wrap, HttpError } = require("../lib/http");
const { config } = require("../env");

const router = express.Router();

const limiter = (max, minutes, message) =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    limit: max,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: (_req, res) => res.status(429).json({ detail: message }),
  });

router.get(
  "/health",
  wrap(async (_req, res) => {
    let db = false;
    try {
      await getPool().query("select 1");
      db = true;
    } catch {
      db = false;
    }
    res.set("Cache-Control", "no-store").json({ ok: true, db });
  })
);

/** All site content in one response. Cached at the edge for 60 s, then revalidated. */
router.get(
  "/content",
  wrap(async (req, res) => {
    const { sections, updatedAt } = await readAllSections();
    const body = JSON.stringify({ updatedAt, sections });
    const etag = '"' + crypto.createHash("sha1").update(body).digest("base64url").slice(0, 27) + '"';
    res.set("Cache-Control", "public, max-age=0, s-maxage=60, stale-while-revalidate=600");
    res.set("ETag", etag);
    if (req.get("if-none-match") === etag) return res.status(304).end();
    res.type("application/json").send(body);
  })
);

/* ---------- Contact form ---------- */
const trimmed = (max) => z.string().trim().max(max);
const contactSchema = z.object({
  type: trimmed(40).optional().default("contact"),
  name: trimmed(120).min(1, "Please enter your name."),
  email: trimmed(200).email("Please enter a valid email address."),
  company: trimmed(200).optional().default(""),
  phone: trimmed(40).optional().default(""),
  message: trimmed(5000).min(1, "Please tell us a little about your project."),
  source: trimmed(200).optional(),
  website: z.string().optional(), // honeypot
  elapsed_ms: z.coerce.number().optional(),
});

async function siteForMail() {
  try {
    const db = getDb();
    const [row] = await db.select().from(schema.contentSections).where(eq(schema.contentSections.key, "site")).limit(1);
    return (row && row.data) || DEFAULTS.site || {};
  } catch {
    return DEFAULTS.site || {};
  }
}

router.post(
  "/contact",
  limiter(8, 10, "Too many inquiries from this connection. Please wait a little and try again."),
  wrap(async (req, res) => {
    const input = contactSchema.parse(req.body || {});
    // Bots: honeypot filled, or the form was submitted implausibly fast. Pretend success.
    if ((input.website && input.website.trim()) || (input.elapsed_ms !== undefined && input.elapsed_ms > 0 && input.elapsed_ms < 1500)) {
      return res.status(201).json({ ok: true });
    }
    const phoneFromMessage = (input.message.match(/^Phone:\s*(.+)$/m) || [])[1];
    const phone = input.phone || (phoneFromMessage && phoneFromMessage.trim() !== "-" ? phoneFromMessage.trim() : "");
    const db = getDb();
    const [enquiry] = await db
      .insert(schema.enquiries)
      .values({
        type: input.type || "contact",
        name: input.name,
        email: input.email,
        company: input.company || "",
        phone,
        message: input.message,
        meta: {
          source: input.source || null,
          userAgent: (req.get("user-agent") || "").slice(0, 300),
          referer: (req.get("referer") || "").slice(0, 300),
          ipHash: crypto.createHash("sha256").update(String(req.ip || "")).digest("hex").slice(0, 16),
          elapsedMs: input.elapsed_ms || null,
        },
      })
      .returning();

    // Mail is best-effort: failures are logged and stored, never surfaced as a failed submission.
    let mail = { adminMailStatus: "failed", replyMailStatus: "failed", mailError: null };
    try {
      const [templates, site] = await Promise.all([getMailSettings(), siteForMail()]);
      mail = await sendEnquiryMails(enquiry, { templates, site });
    } catch (err) {
      console.error("[contact] mail step failed", err);
      mail.mailError = String(err.message || err).slice(0, 500);
    }
    try {
      await db.update(schema.enquiries).set(mail).where(eq(schema.enquiries.id, enquiry.id));
    } catch (err) {
      console.error("[contact] could not store mail status", err.message);
    }
    res.status(201).json({ ok: true, id: enquiry.id });
  })
);

/* ---------- Career applications ---------- */
const CV_TYPES = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
};
const cvUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: Math.min(config.maxUploadBytes, 5 * 1024 * 1024), files: 1, fields: 20 },
});
const applySchema = z.object({
  full_name: trimmed(120).min(1, "Please enter your name."),
  email: trimmed(200).email("Please enter a valid email address."),
  phone: trimmed(40).min(6, "Please enter a phone number."),
  position: trimmed(200).optional().default(""),
  experience: trimmed(100).optional().default(""),
  portfolio_url: trimmed(500).optional().default(""),
  introduction: trimmed(5000).optional().default(""),
  consent: z.string().optional(),
  website: z.string().optional(),
});

router.post(
  "/careers/apply",
  limiter(5, 10, "Too many attempts from this connection. Please wait a little and try again."),
  cvUpload.single("resume"),
  wrap(async (req, res) => {
    const input = applySchema.parse(req.body || {});
    if (input.website && input.website.trim()) return res.status(201).json({ ok: true });
    if (input.consent !== "true") throw new HttpError(400, "Consent required", { consent: ["Please confirm we may store your details."] });
    const file = req.file;
    if (!file) throw new HttpError(400, "CV required", { resume: ["Please attach your CV (PDF, DOC or DOCX)."] });
    const ext = (file.originalname.split(".").pop() || "").toLowerCase();
    if (!CV_TYPES[file.mimetype] && !["pdf", "doc", "docx"].includes(ext)) {
      throw new HttpError(400, "Bad CV type", { resume: ["Please upload a PDF, DOC or DOCX file."] });
    }
    const stored = await putFile({
      visibility: "private",
      folder: "resumes",
      buffer: file.buffer,
      mime: file.mimetype || "application/octet-stream",
      originalName: file.originalname,
    });
    const db = getDb();
    const [row] = await db
      .insert(schema.jobApplications)
      .values({
        fullName: input.full_name,
        email: input.email,
        phone: input.phone,
        position: input.position,
        experience: input.experience,
        portfolioUrl: input.portfolio_url,
        introduction: input.introduction,
        consent: true,
        resumeKey: stored.key,
        resumeName: file.originalname.slice(0, 200),
        resumeUrl: stored.url,
      })
      .returning({ id: schema.jobApplications.id });
    res.status(201).json({ ok: true, id: row.id });
  })
);

module.exports = router;
