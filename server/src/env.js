/**
 * Environment config. Loads server/.env in local dev (Vercel injects env vars directly).
 */
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env"), quiet: true });

const env = process.env;
const isProd = env.NODE_ENV === "production";

function list(v) {
  return String(v || "")
    .split(",")
    .map((s) => s.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}

const config = {
  isProd,
  port: Number(env.PORT || 4000),
  databaseUrl: env.DATABASE_URL || "",
  databaseSsl: (env.DATABASE_SSL || "").toLowerCase(), // "", "require", "no-verify", "disable"
  jwtSecret: env.JWT_SECRET || "",
  jwtTtl: env.JWT_TTL || "12h",
  cookieName: "am_admin",
  cookieSecure: env.COOKIE_SECURE ? env.COOKIE_SECURE === "true" : isProd,
  siteOrigins: list(env.SITE_ORIGIN || "http://localhost:3000"),
  siteUrl: (env.PUBLIC_SITE_URL || list(env.SITE_ORIGIN)[0] || "http://localhost:3000").replace(/\/+$/, ""),
  mail: {
    enabled: (env.MAIL_ENABLED || "true").toLowerCase() !== "false",
    transport: (env.MAIL_TRANSPORT || "gmail").toLowerCase(), // "gmail" | "json" (logs only, for tests)
    user: env.GMAIL_USER || "",
    pass: (env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, ""),
    fromName: env.MAIL_FROM_NAME || "AiMantra",
    adminTo: env.ADMIN_NOTIFY_EMAIL || "",
    timeoutMs: Number(env.MAIL_TIMEOUT_MS || 10000),
  },
  storage: {
    driver: (env.STORAGE_DRIVER || "local").toLowerCase(), // "local" | "supabase" | "cloudinary"
    localDir: env.UPLOAD_DIR || path.join(__dirname, "..", "uploads"),
    supabaseUrl: (env.SUPABASE_URL || "").replace(/\/+$/, ""),
    supabaseKey: env.SUPABASE_SERVICE_ROLE_KEY || "",
    supabaseBucket: env.SUPABASE_BUCKET || "site-media",
    supabasePrivateBucket: env.SUPABASE_PRIVATE_BUCKET || "",
    cloudinaryCloud: env.CLOUDINARY_CLOUD_NAME || "",
    cloudinaryKey: env.CLOUDINARY_API_KEY || "",
    cloudinarySecret: env.CLOUDINARY_API_SECRET || "",
    cloudinaryFolder: env.CLOUDINARY_FOLDER || "aimantra",
  },
  maxUploadBytes: Number(env.MAX_UPLOAD_MB || 4) * 1024 * 1024,
};

function assertRuntimeConfig() {
  const problems = [];
  if (!config.databaseUrl) problems.push("DATABASE_URL is not set");
  if (!config.jwtSecret || config.jwtSecret.length < 32) problems.push("JWT_SECRET must be set (32+ random characters)");
  return problems;
}

module.exports = { config, assertRuntimeConfig };
