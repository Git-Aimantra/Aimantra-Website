const express = require("express");
const multer = require("multer");
const { rateLimit } = require("express-rate-limit");
const { z } = require("zod");
const { and, desc, eq, gte, ilike, or, sql, count } = require("drizzle-orm");
const { getDb, schema } = require("../db/client");
const auth = require("../lib/auth");
const { SECTION_KEYS, DEFAULTS, checkShape, withDefaults, saveRevision, readAllSections, writeSection } = require("../lib/content");
const { getMailSettings, setSetting } = require("../lib/settings");
const { mailStatus, renderAutoReply, renderAdminNotify } = require("../lib/mailer");
const { putFile, privateFile, driver } = require("../lib/storage");
const { wrap, HttpError } = require("../lib/http");
const { config } = require("../env");

const router = express.Router();
router.use(auth.requireAdminHeader);
router.use((_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

/* ---------- Auth ---------- */
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  handler: (_req, res) => res.status(429).json({ detail: "Too many sign-in attempts. Try again in 15 minutes." }),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter your admin email."),
  password: z.string().min(1, "Enter your password.").max(200),
});

router.post(
  "/auth/login",
  loginLimiter,
  wrap(async (req, res) => {
    const { email, password } = loginSchema.parse(req.body || {});
    const db = getDb();
    const [admin] = await db.select().from(schema.admins).where(eq(schema.admins.email, email)).limit(1);
    // Compare against a dummy hash when the email is unknown, so timing doesn't reveal it.
    const ok = await auth.verifyPassword(password, admin ? admin.passwordHash : await auth.dummyHash());
    if (!admin || !ok) throw new HttpError(401, "Invalid email or password.");
    await db.update(schema.admins).set({ lastLoginAt: new Date() }).where(eq(schema.admins.id, admin.id));
    auth.issueSession(res, admin);
    res.json({ email: admin.email });
  })
);

router.post("/auth/logout", (_req, res) => {
  auth.clearSession(res);
  res.json({ ok: true });
});

router.use(auth.requireAdmin);

router.get("/auth/me", (req, res) => {
  res.json({ email: req.admin.email, lastLoginAt: req.admin.lastLoginAt });
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password."),
  newPassword: z
    .string()
    .min(auth.MIN_PASSWORD, "Use at least " + auth.MIN_PASSWORD + " characters.")
    .max(200, "That password is too long."),
});

router.post(
  "/auth/password",
  wrap(async (req, res) => {
    const { currentPassword, newPassword } = passwordSchema.parse(req.body || {});
    if (!(await auth.verifyPassword(currentPassword, req.admin.passwordHash))) {
      throw new HttpError(400, "Wrong password", { currentPassword: ["Current password is not correct."] });
    }
    const db = getDb();
    const [admin] = await db
      .update(schema.admins)
      .set({
        passwordHash: await auth.hashPassword(newPassword),
        tokenVersion: req.admin.tokenVersion + 1, // signs out every other session
        updatedAt: new Date(),
      })
      .where(eq(schema.admins.id, req.admin.id))
      .returning();
    auth.issueSession(res, admin);
    res.json({ ok: true });
  })
);

/* ---------- Dashboard ---------- */
router.get(
  "/dashboard",
  wrap(async (_req, res) => {
    const db = getDb();
    const since = new Date(Date.now() - 7 * 24 * 3600 * 1000);
    const e = schema.enquiries;
    const [[tot], [unread], [week], [apps], [appsUnread], recent, sections] = await Promise.all([
      db.select({ n: count() }).from(e),
      db.select({ n: count() }).from(e).where(eq(e.status, "unread")),
      db.select({ n: count() }).from(e).where(gte(e.createdAt, since)),
      db.select({ n: count() }).from(schema.jobApplications),
      db.select({ n: count() }).from(schema.jobApplications).where(eq(schema.jobApplications.status, "unread")),
      db.select().from(e).orderBy(desc(e.createdAt)).limit(6),
      db.select({ key: schema.contentSections.key, updatedAt: schema.contentSections.updatedAt }).from(schema.contentSections),
    ]);
    const failedMail = await db
      .select({ n: count() })
      .from(e)
      .where(or(eq(e.adminMailStatus, "failed"), eq(e.replyMailStatus, "failed")));
    res.json({
      enquiries: { total: tot.n, unread: unread.n, last7Days: week.n, mailFailed: failedMail[0].n },
      applications: { total: apps.n, unread: appsUnread.n },
      recent,
      content: {
        sections: sections.length,
        lastUpdated: sections.reduce((m, s) => (!m || s.updatedAt > m ? s.updatedAt : m), null),
      },
      mail: mailStatus(),
      storage: driver(),
    });
  })
);

/* ---------- Content ---------- */
router.get(
  "/content",
  wrap(async (_req, res) => {
    const { rows } = await readAllSections();
    const byKey = Object.fromEntries(rows.map((r) => [r.key, r]));
    res.json(
      SECTION_KEYS.map((key) => ({
        key,
        updatedAt: byKey[key] ? byKey[key].updatedAt : null,
        edited: Boolean(byKey[key] && byKey[key].updatedBy),
        data: withDefaults(key, byKey[key] ? byKey[key].data : undefined),
        stored: Boolean(byKey[key]),
      }))
    );
  })
);

function sectionKey(req) {
  const key = String(req.params.key || "");
  if (!SECTION_KEYS.includes(key)) throw new HttpError(404, "Unknown section.");
  return key;
}

router.get(
  "/content/:key",
  wrap(async (req, res) => {
    const key = sectionKey(req);
    const db = getDb();
    const [row] = await db.select().from(schema.contentSections).where(eq(schema.contentSections.key, key)).limit(1);
    res.json({ key, data: withDefaults(key, row ? row.data : undefined), updatedAt: row ? row.updatedAt : null, edited: Boolean(row && row.updatedBy), defaults: DEFAULTS[key] });
  })
);

router.put(
  "/content/:key",
  express.json({ limit: "2mb" }),
  wrap(async (req, res) => {
    const key = sectionKey(req);
    const data = req.body && req.body.data;
    if (!data || typeof data !== "object") throw new HttpError(400, "Send the section as { data: {...} }.");
    if (JSON.stringify(data).length > 1_500_000) throw new HttpError(413, "This section is too large.");
    const errors = checkShape(DEFAULTS[key], data);
    if (errors.length) throw new HttpError(400, "Invalid content", { data: errors });
    const db = getDb();
    const [previous] = await db.select().from(schema.contentSections).where(eq(schema.contentSections.key, key)).limit(1);
    if (previous && JSON.stringify(previous.data) !== JSON.stringify(data)) {
      try {
        await saveRevision(key, previous.data, req.admin.id);
      } catch (err) {
        console.error("[content] could not keep the previous version", err.message);
      }
    }
    const row = await writeSection(key, data, req.admin.id);
    res.json({ key, data: row.data, updatedAt: row.updatedAt });
  })
);

/* Version history: the last 20 saved versions of a section (newest first). */
router.get(
  "/content/:key/revisions",
  wrap(async (req, res) => {
    const key = sectionKey(req);
    const db = getDb();
    const r = schema.contentRevisions;
    const rows = await db
      .select({ id: r.id, createdAt: r.createdAt })
      .from(r)
      .where(eq(r.key, key))
      .orderBy(desc(r.createdAt), desc(r.id))
      .limit(20);
    res.json(rows);
  })
);

router.get(
  "/content/:key/revisions/:id",
  wrap(async (req, res) => {
    const key = sectionKey(req);
    const db = getDb();
    const r = schema.contentRevisions;
    const [row] = await db
      .select()
      .from(r)
      .where(and(eq(r.key, key), eq(r.id, idParam(req))))
      .limit(1);
    if (!row) throw new HttpError(404, "That version no longer exists.");
    res.json({ id: row.id, key, data: withDefaults(key, row.data), createdAt: row.createdAt });
  })
);

/* ---------- Uploads ---------- */
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];
const imageUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: config.maxUploadBytes, files: 1 } });

router.post(
  "/uploads",
  imageUpload.single("file"),
  wrap(async (req, res) => {
    const f = req.file;
    if (!f) throw new HttpError(400, "No file", { file: ["Choose an image to upload."] });
    if (!IMAGE_TYPES.includes(f.mimetype)) throw new HttpError(400, "Bad type", { file: ["Use JPG, PNG, WebP, AVIF or GIF."] });
    const stored = await putFile({ visibility: "public", folder: "media", buffer: f.buffer, mime: f.mimetype, originalName: f.originalname });
    const db = getDb();
    const [m] = await db
      .insert(schema.media)
      .values({ storageKey: stored.key, url: stored.url, filename: f.originalname.slice(0, 200), mime: f.mimetype, size: f.size })
      .returning();
    res.status(201).json({ id: m.id, url: m.url, filename: m.filename, size: m.size });
  })
);

router.get(
  "/media",
  wrap(async (_req, res) => {
    const db = getDb();
    res.json(await db.select().from(schema.media).orderBy(desc(schema.media.createdAt)).limit(200));
  })
);

/* ---------- Enquiries ---------- */
const listQuery = z.object({
  status: z.enum(["all", "unread", "read"]).optional().default("all"),
  q: z.string().trim().max(100).optional().default(""),
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(25),
});

router.get(
  "/enquiries",
  wrap(async (req, res) => {
    const { status, q, page, pageSize } = listQuery.parse(req.query);
    const e = schema.enquiries;
    const conds = [];
    if (status !== "all") conds.push(eq(e.status, status));
    if (q) {
      const like = "%" + q.replace(/[%_\\]/g, (c) => "\\" + c) + "%";
      conds.push(or(ilike(e.name, like), ilike(e.email, like), ilike(e.company, like), ilike(e.message, like)));
    }
    const where = conds.length ? and(...conds) : undefined;
    const db = getDb();
    const [items, [total]] = await Promise.all([
      db.select().from(e).where(where).orderBy(desc(e.createdAt)).limit(pageSize).offset((page - 1) * pageSize),
      db.select({ n: count() }).from(e).where(where),
    ]);
    res.json({ items, total: total.n, page, pageSize });
  })
);

const idParam = (req) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw new HttpError(404, "Not found.");
  return id;
};

router.get(
  "/enquiries/:id",
  wrap(async (req, res) => {
    const db = getDb();
    const [row] = await db.select().from(schema.enquiries).where(eq(schema.enquiries.id, idParam(req))).limit(1);
    if (!row) throw new HttpError(404, "Enquiry not found.");
    res.json(row);
  })
);

router.patch(
  "/enquiries/:id",
  wrap(async (req, res) => {
    const { status } = z.object({ status: z.enum(["unread", "read"]) }).parse(req.body || {});
    const db = getDb();
    const [row] = await db
      .update(schema.enquiries)
      .set({ status, readAt: status === "read" ? new Date() : null })
      .where(eq(schema.enquiries.id, idParam(req)))
      .returning();
    if (!row) throw new HttpError(404, "Enquiry not found.");
    res.json(row);
  })
);

router.delete(
  "/enquiries/:id",
  wrap(async (req, res) => {
    const db = getDb();
    const rows = await db.delete(schema.enquiries).where(eq(schema.enquiries.id, idParam(req))).returning({ id: schema.enquiries.id });
    if (!rows.length) throw new HttpError(404, "Enquiry not found.");
    res.json({ ok: true });
  })
);

/* ---------- Career applications ---------- */
router.get(
  "/applications",
  wrap(async (_req, res) => {
    const db = getDb();
    res.json(await db.select().from(schema.jobApplications).orderBy(desc(schema.jobApplications.createdAt)).limit(500));
  })
);

router.patch(
  "/applications/:id",
  wrap(async (req, res) => {
    const { status } = z.object({ status: z.enum(["unread", "read"]) }).parse(req.body || {});
    const db = getDb();
    const [row] = await db
      .update(schema.jobApplications)
      .set({ status })
      .where(eq(schema.jobApplications.id, idParam(req)))
      .returning();
    if (!row) throw new HttpError(404, "Application not found.");
    res.json(row);
  })
);

router.delete(
  "/applications/:id",
  wrap(async (req, res) => {
    const db = getDb();
    const rows = await db.delete(schema.jobApplications).where(eq(schema.jobApplications.id, idParam(req))).returning({ id: schema.jobApplications.id });
    if (!rows.length) throw new HttpError(404, "Application not found.");
    res.json({ ok: true });
  })
);

router.get(
  "/applications/:id/resume",
  wrap(async (req, res) => {
    const db = getDb();
    const [row] = await db.select().from(schema.jobApplications).where(eq(schema.jobApplications.id, idParam(req))).limit(1);
    if (!row || !row.resumeKey) throw new HttpError(404, "No CV on file.");
    const file = await privateFile(row.resumeKey, row.resumeUrl);
    if (!file) throw new HttpError(404, "CV file is missing from storage.");
    if (file.redirect) return res.redirect(file.redirect);
    res.download(file.path, row.resumeName || "cv");
  })
);

/* ---------- Mail settings ---------- */
const mailSchema = z.object({
  autoReply: z.object({
    enabled: z.boolean(),
    subject: z.string().trim().min(1, "Subject is required.").max(200),
    heading: z.string().trim().max(200).default(""),
    body: z.string().trim().min(1, "Body is required.").max(10000),
  }),
  adminNotify: z.object({
    subject: z.string().trim().min(1, "Subject is required.").max(200),
  }),
});

router.get(
  "/settings/mail",
  wrap(async (_req, res) => {
    res.json({ templates: await getMailSettings(), status: mailStatus() });
  })
);

router.put(
  "/settings/mail",
  wrap(async (req, res) => {
    const templates = mailSchema.parse(req.body && req.body.templates);
    await setSetting("mail", templates);
    res.json({ templates, status: mailStatus() });
  })
);

/** Renders the templates with sample data so the admin can preview them. */
router.post(
  "/settings/mail/preview",
  wrap(async (req, res) => {
    const templates = mailSchema.parse(req.body && req.body.templates);
    const site = (await readAllSections()).sections.site || DEFAULTS.site || {};
    const sample = {
      id: 0,
      type: "contact",
      name: "Priya Sharma",
      email: "priya@example.com",
      company: "Example Pvt Ltd",
      phone: "+91 90000 00000",
      message: "Service: Web Application Development\nBudget: Not sure yet\n\nWe need a portal for our field teams.",
    };
    res.json({
      autoReply: renderAutoReply(templates.autoReply, sample, site),
      adminNotify: renderAdminNotify(templates.adminNotify, sample, site),
    });
  })
);

module.exports = router;
