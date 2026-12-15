const { pgTable, serial, text, integer, boolean, jsonb, timestamp, index } = require("drizzle-orm/pg-core");

const ts = (name) => timestamp(name, { withTimezone: true });

/** The one superadmin (the table allows more, but the app only creates one). */
const admins = pgTable("admins", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  tokenVersion: integer("token_version").notNull().default(0),
  lastLoginAt: ts("last_login_at"),
  createdAt: ts("created_at").notNull().defaultNow(),
  updatedAt: ts("updated_at").notNull().defaultNow(),
});

/** One row per editable site section; the section's content lives in data (JSON). */
const contentSections = pgTable("content_sections", {
  key: text("key").primaryKey(),
  data: jsonb("data").notNull(),
  updatedAt: ts("updated_at").notNull().defaultNow(),
  updatedBy: integer("updated_by"),
});

/** Contact form submissions. */
const enquiries = pgTable(
  "enquiries",
  {
    id: serial("id").primaryKey(),
    type: text("type").notNull().default("contact"),
    name: text("name").notNull(),
    email: text("email").notNull(),
    company: text("company").notNull().default(""),
    phone: text("phone").notNull().default(""),
    message: text("message").notNull().default(""),
    meta: jsonb("meta").notNull().default({}),
    status: text("status").notNull().default("unread"), // unread | read
    adminMailStatus: text("admin_mail_status").notNull().default("pending"), // pending | sent | failed | skipped
    replyMailStatus: text("reply_mail_status").notNull().default("pending"),
    mailError: text("mail_error"),
    readAt: ts("read_at"),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("enquiries_created_idx").on(t.createdAt), index("enquiries_status_idx").on(t.status)]
);

/** Career applications (the /career page form). */
const jobApplications = pgTable(
  "job_applications",
  {
    id: serial("id").primaryKey(),
    fullName: text("full_name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull().default(""),
    position: text("position").notNull().default(""),
    experience: text("experience").notNull().default(""),
    portfolioUrl: text("portfolio_url").notNull().default(""),
    introduction: text("introduction").notNull().default(""),
    consent: boolean("consent").notNull().default(false),
    resumeKey: text("resume_key"),
    resumeName: text("resume_name"),
    resumeUrl: text("resume_url"),
    status: text("status").notNull().default("unread"),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("job_applications_created_idx").on(t.createdAt)]
);

/** Key/value settings, e.g. mail templates. */
const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: ts("updated_at").notNull().defaultNow(),
});

/** Earlier versions of a content section: one row per save, so the admin can undo a change. */
const contentRevisions = pgTable(
  "content_revisions",
  {
    id: serial("id").primaryKey(),
    key: text("key").notNull(),
    data: jsonb("data").notNull(),
    createdAt: ts("created_at").notNull().defaultNow(),
    createdBy: integer("created_by"),
  },
  (t) => [index("content_revisions_key_idx").on(t.key, t.createdAt)]
);

/** Every file uploaded through the admin. */
const media = pgTable("media", {
  id: serial("id").primaryKey(),
  storageKey: text("storage_key").notNull(),
  url: text("url").notNull(),
  filename: text("filename").notNull(),
  mime: text("mime").notNull(),
  size: integer("size").notNull(),
  createdAt: ts("created_at").notNull().defaultNow(),
});

module.exports = { admins, contentSections, contentRevisions, enquiries, jobApplications, settings, media };
