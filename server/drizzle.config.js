/** drizzle-kit config: "npm run db:generate" writes SQL migrations to ./drizzle from src/db/schema.js. */
require("dotenv").config({ path: require("path").join(__dirname, ".env") });

module.exports = {
  dialect: "postgresql",
  schema: "./src/db/schema.js",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL || "postgres://localhost:5432/aimantra" },
};
