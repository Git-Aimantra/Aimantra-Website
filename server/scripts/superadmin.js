const { eq } = require("drizzle-orm");
const { getDb, schema } = require("../src/db/client");
const { hashPassword, MIN_PASSWORD } = require("../src/lib/auth");

/**
 * Creates the superadmin from SUPERADMIN_EMAIL / SUPERADMIN_PASSWORD.
 * mode "create-only": does nothing when that admin already exists (used by the seed).
 * mode "upsert": also resets the password of an existing admin (the CLI).
 */
async function ensureSuperadmin({ mode = "upsert" } = {}) {
  const email = String(process.env.SUPERADMIN_EMAIL || "").trim().toLowerCase();
  const password = String(process.env.SUPERADMIN_PASSWORD || "");
  if (!email || !password) return { skipped: true, reason: "SUPERADMIN_EMAIL / SUPERADMIN_PASSWORD not set" };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error("SUPERADMIN_EMAIL is not a valid email");
  if (password.length < MIN_PASSWORD) throw new Error("SUPERADMIN_PASSWORD must be at least " + MIN_PASSWORD + " characters");
  const db = getDb();
  const [existing] = await db.select().from(schema.admins).where(eq(schema.admins.email, email)).limit(1);
  if (existing) {
    if (mode === "create-only") return { email, existed: true };
    await db
      .update(schema.admins)
      .set({ passwordHash: await hashPassword(password), tokenVersion: existing.tokenVersion + 1, updatedAt: new Date() })
      .where(eq(schema.admins.id, existing.id));
    return { email, updated: true };
  }
  await db.insert(schema.admins).values({ email, passwordHash: await hashPassword(password) });
  return { email, created: true };
}

module.exports = { ensureSuperadmin };
