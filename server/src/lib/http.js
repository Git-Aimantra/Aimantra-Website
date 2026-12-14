const { ZodError } = require("zod");

class HttpError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

/** Zod issues -> { field: ["message"] } (the shape the existing site forms already read). */
function zodFields(err) {
  const out = {};
  for (const issue of err.issues) {
    const k = issue.path.join(".") || "non_field_errors";
    (out[k] = out[k] || []).push(issue.message);
  }
  return out;
}

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function errorHandler(err, req, res, _next) {
  if (err instanceof ZodError) return res.status(400).json(zodFields(err));
  if (err && err.name === "MulterError") {
    const msg = err.code === "LIMIT_FILE_SIZE" ? "File is too large." : err.message;
    return res.status(400).json({ [err.field || "file"]: [msg] });
  }
  if (err instanceof HttpError) {
    if (err.fields) return res.status(err.status).json(err.fields);
    return res.status(err.status).json({ detail: err.message });
  }
  if (err && err.type === "entity.too.large") return res.status(413).json({ detail: "Request is too large." });
  if (err && err.type === "entity.parse.failed") return res.status(400).json({ detail: "Invalid JSON." });
  console.error("[api] unhandled", err);
  res.status(500).json({ detail: "Something went wrong on our side." });
}

module.exports = { HttpError, wrap, errorHandler, zodFields };
