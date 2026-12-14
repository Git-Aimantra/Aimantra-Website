/**
 * The Express app. Used by src/index.js (local server) and ../api/index.js (Vercel function).
 */
const path = require("path");
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const { config, assertRuntimeConfig } = require("./env");
const { errorHandler } = require("./lib/http");
const { publicDir, driver } = require("./lib/storage");

function createApp() {
  const problems = assertRuntimeConfig();
  if (problems.length) console.warn("[api] config problems:\n - " + problems.join("\n - "));

  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
      contentSecurityPolicy: { directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] } },
    })
  );
  app.use(
    "/api",
    cors({
      origin(origin, cb) {
        // Same-origin requests (no Origin header) and the configured site origins only.
        if (!origin || config.siteOrigins.includes(origin.replace(/\/+$/, ""))) return cb(null, true);
        return cb(null, false);
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
      allowedHeaders: ["Content-Type", "X-Requested-With"],
      maxAge: 600,
    })
  );
  app.use(cookieParser());
  const json = express.json({ limit: "200kb" });
  // Content saves parse their own (larger) body in routes/admin.js.
  app.use((req, res, next) => (req.path.startsWith("/api/admin/content/") ? next() : json(req, res, next)));

  if (driver() === "local") {
    app.use("/api/uploads", express.static(publicDir(), { maxAge: "30d", immutable: true, fallthrough: false }));
  }

  app.use("/api", require("./routes/public"));
  app.use("/api/admin", require("./routes/admin"));

  app.use("/api", (_req, res) => res.status(404).json({ detail: "Not found." }));
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
