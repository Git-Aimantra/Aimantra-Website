/** Applies the SQL migrations in ./drizzle to DATABASE_URL. Safe to run repeatedly. */
const path = require("path");
const { migrate } = require("drizzle-orm/node-postgres/migrator");
const { getDb, getPool } = require("../src/db/client");

(async () => {
  try {
    await migrate(getDb(), { migrationsFolder: path.join(__dirname, "..", "drizzle") });
    console.log("[migrate] database is up to date");
  } catch (err) {
    console.error("[migrate] failed:", err.message);
    process.exitCode = 1;
  } finally {
    await getPool().end();
  }
})();
