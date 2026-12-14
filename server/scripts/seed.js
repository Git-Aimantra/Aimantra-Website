/**
 * npm run db:seed          inserts any section that is missing (keeps your CMS edits)
 * npm run db:seed:reset    overwrites every section with the original site content
 *
 * The content comes from seed/content.json, a snapshot of client/src/data/defaults.js
 * (regenerate it with "npm run content:export").
 * Also stores the default mail templates and, if SUPERADMIN_EMAIL / SUPERADMIN_PASSWORD
 * are set, creates the superadmin (without touching an existing one).
 */
const { sql } = require("drizzle-orm");
const { getDb, getPool, schema } = require("../src/db/client");
const { DEFAULT_MAIL } = require("../src/lib/settings");
const { ensureSuperadmin } = require("./superadmin");
const SEED = require("../seed/content.json");

(async () => {
  const reset = process.argv.includes("--reset");
  const db = getDb();
  try {
    let inserted = 0;
    let replaced = 0;
    for (const [key, data] of Object.entries(SEED.sections)) {
      if (reset) {
        await db
          .insert(schema.contentSections)
          .values({ key, data })
          .onConflictDoUpdate({ target: schema.contentSections.key, set: { data, updatedAt: sql`now()` } });
        replaced++;
      } else {
        const r = await db.insert(schema.contentSections).values({ key, data }).onConflictDoNothing().returning({ key: schema.contentSections.key });
        inserted += r.length;
      }
    }
    await db.insert(schema.settings).values({ key: "mail", value: DEFAULT_MAIL }).onConflictDoNothing();
    console.log(
      reset
        ? "[seed] reset " + replaced + " sections to the original content"
        : "[seed] inserted " + inserted + " missing sections (" + (Object.keys(SEED.sections).length - inserted) + " already present, left as they are)"
    );
    const admin = await ensureSuperadmin({ mode: "create-only" });
    if (admin.skipped) console.log("[seed] superadmin: " + admin.reason + " (run npm run create-superadmin later)");
    else console.log("[seed] superadmin " + admin.email + (admin.created ? " created" : " already exists (unchanged)"));
  } catch (err) {
    console.error("[seed] failed:", err.message);
    process.exitCode = 1;
  } finally {
    await getPool().end();
  }
})();
