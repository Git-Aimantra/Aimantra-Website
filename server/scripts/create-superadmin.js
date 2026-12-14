/**
 * npm run create-superadmin
 * Creates the superadmin from SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD (server/.env or the shell),
 * or resets that admin's password if it already exists (which also signs out old sessions).
 */
const { getPool } = require("../src/db/client");
const { ensureSuperadmin } = require("./superadmin");

(async () => {
  try {
    const r = await ensureSuperadmin({ mode: "upsert" });
    if (r.skipped) {
      console.error("[superadmin] " + r.reason + ". Set them in server/.env and run again.");
      process.exitCode = 1;
    } else {
      console.log("[superadmin] " + (r.created ? "created " : "password reset for ") + r.email);
      console.log("[superadmin] You can now remove SUPERADMIN_PASSWORD from .env.");
    }
  } catch (err) {
    console.error("[superadmin] failed:", err.message);
    process.exitCode = 1;
  } finally {
    await getPool().end();
  }
})();
