const { Pool } = require("pg");
const { drizzle } = require("drizzle-orm/node-postgres");
const schema = require("./schema");
const { config } = require("../env");

function sslOption(url) {
  const mode = config.databaseSsl;
  if (mode === "disable") return false;
  if (mode === "no-verify") return { rejectUnauthorized: false };
  if (mode === "require") return { rejectUnauthorized: true };
  // Default: TLS for remote hosts (Neon/Supabase), plain for localhost.
  return /@(localhost|127\.0\.0\.1)[:/]/.test(url) ? false : { rejectUnauthorized: true };
}

/* Reuse one small pool per serverless instance (Vercel) or process (local). */
const g = globalThis;
function getPool() {
  if (!config.databaseUrl) throw new Error("DATABASE_URL is not set");
  if (!g.__amPool) {
    const url = config.databaseUrl.replace(/([?&])sslmode=[^&]*&?/, "$1").replace(/[?&]$/, "");
    g.__amPool = new Pool({
      connectionString: url,
      ssl: sslOption(config.databaseUrl),
      max: Number(process.env.DATABASE_POOL_MAX || (process.env.VERCEL ? 2 : 10)),
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 10000,
    });
    g.__amPool.on("error", (err) => console.error("[db] pool error", err.message));
  }
  return g.__amPool;
}

let dbInstance;
function getDb() {
  if (!dbInstance) dbInstance = drizzle(getPool(), { schema });
  return dbInstance;
}

module.exports = { getDb, getPool, schema };
