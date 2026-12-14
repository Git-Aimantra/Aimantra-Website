const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { eq } = require("drizzle-orm");
const { getDb, schema } = require("../db/client");
const { config } = require("../env");
const { HttpError } = require("./http");

const BCRYPT_ROUNDS = 12;
const MIN_PASSWORD = 10;

const hashPassword = (pw) => bcrypt.hash(pw, BCRYPT_ROUNDS);
let dummy;
const dummyHash = async () => (dummy = dummy || (await bcrypt.hash("not-a-real-password", BCRYPT_ROUNDS)));
const verifyPassword = (pw, hash) => bcrypt.compare(pw, hash);

function cookieOptions() {
  return {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: "lax",
    path: "/api",
  };
}

function issueSession(res, admin) {
  const token = jwt.sign({ sub: String(admin.id), v: admin.tokenVersion }, config.jwtSecret, {
    expiresIn: config.jwtTtl,
    algorithm: "HS256",
  });
  const decoded = jwt.decode(token);
  res.cookie(config.cookieName, token, { ...cookieOptions(), maxAge: (decoded.exp - decoded.iat) * 1000 });
}

function clearSession(res) {
  res.clearCookie(config.cookieName, cookieOptions());
}

/** Loads the admin from the session cookie into req.admin, or answers 401. */
async function requireAdmin(req, res, next) {
  try {
    const token = req.cookies && req.cookies[config.cookieName];
    if (!token) throw new HttpError(401, "Not signed in.");
    let payload;
    try {
      payload = jwt.verify(token, config.jwtSecret, { algorithms: ["HS256"] });
    } catch {
      throw new HttpError(401, "Session expired. Please sign in again.");
    }
    const db = getDb();
    const [admin] = await db.select().from(schema.admins).where(eq(schema.admins.id, Number(payload.sub))).limit(1);
    if (!admin || admin.tokenVersion !== payload.v) throw new HttpError(401, "Session expired. Please sign in again.");
    req.admin = admin;
    next();
  } catch (err) {
    if (err instanceof HttpError) clearSession(res);
    next(err);
  }
}

/**
 * CSRF guard for admin writes: the admin UI sends X-Requested-With. Browsers only
 * let other sites send that header after a CORS preflight, which our CORS policy refuses.
 */
function requireAdminHeader(req, _res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  if (req.get("x-requested-with") !== "aimantra-admin") return next(new HttpError(403, "Missing admin request header."));
  next();
}

module.exports = {
  MIN_PASSWORD,
  hashPassword,
  verifyPassword,
  dummyHash,
  issueSession,
  clearSession,
  requireAdmin,
  requireAdminHeader,
};
