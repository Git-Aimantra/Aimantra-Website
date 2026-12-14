/**
 * Pluggable file storage for admin uploads and CV uploads.
 *   STORAGE_DRIVER=local       files on disk under UPLOAD_DIR, served at /api/uploads (dev / a normal server)
 *   STORAGE_DRIVER=supabase    Supabase Storage (works on Vercel, whose disk is read-only)
 *   STORAGE_DRIVER=cloudinary  Cloudinary (works on Vercel)
 * Public files (site images) get a public URL. Private files (CVs) are only
 * readable through the admin API (local, supabase) or via an unguessable URL (cloudinary).
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { config } = require("../env");

const s = config.storage;

function makeKey(folder, originalName) {
  const ext = (path.extname(originalName || "") || "").toLowerCase().replace(/[^.a-z0-9]/g, "").slice(0, 8);
  const base = path
    .basename(originalName || "file", path.extname(originalName || ""))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "file";
  const d = new Date();
  const ym = d.getUTCFullYear() + "/" + String(d.getUTCMonth() + 1).padStart(2, "0");
  return folder + "/" + ym + "/" + base + "-" + crypto.randomBytes(6).toString("hex") + ext;
}

/* ---------- local ---------- */
function localPath(visibility, key) {
  const root = path.resolve(s.localDir, visibility);
  const full = path.resolve(root, key);
  if (!full.startsWith(root + path.sep)) throw new Error("Bad storage key");
  return full;
}

async function localPut({ visibility, key, buffer }) {
  const full = localPath(visibility, key);
  await fs.promises.mkdir(path.dirname(full), { recursive: true });
  await fs.promises.writeFile(full, buffer);
  return { key, url: visibility === "public" ? "/api/uploads/" + key : null };
}

/* ---------- supabase ---------- */
function sbHeaders(extra) {
  return { Authorization: "Bearer " + s.supabaseKey, apikey: s.supabaseKey, ...extra };
}
function sbBucket(visibility) {
  return visibility === "private" && s.supabasePrivateBucket ? s.supabasePrivateBucket : s.supabaseBucket;
}
async function supabasePut({ visibility, key, buffer, mime }) {
  if (!s.supabaseUrl || !s.supabaseKey) throw new Error("SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not set");
  const bucket = sbBucket(visibility);
  const objectKey = visibility === "private" && !s.supabasePrivateBucket ? "private/" + key : key;
  const res = await fetch(s.supabaseUrl + "/storage/v1/object/" + bucket + "/" + objectKey, {
    method: "POST",
    headers: sbHeaders({ "Content-Type": mime, "x-upsert": "false", "cache-control": "31536000" }),
    body: buffer,
  });
  if (!res.ok) throw new Error("Supabase upload failed: " + res.status + " " + (await res.text()).slice(0, 200));
  const url = visibility === "public" ? s.supabaseUrl + "/storage/v1/object/public/" + bucket + "/" + objectKey : null;
  return { key: objectKey, url };
}
async function supabaseSignedUrl(key, visibility = "private") {
  const bucket = sbBucket(visibility);
  const res = await fetch(s.supabaseUrl + "/storage/v1/object/sign/" + bucket + "/" + key, {
    method: "POST",
    headers: sbHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ expiresIn: 300 }),
  });
  if (!res.ok) throw new Error("Supabase sign failed: " + res.status);
  const j = await res.json();
  return s.supabaseUrl + "/storage/v1" + (j.signedURL || j.signedUrl);
}

/* ---------- cloudinary ---------- */
async function cloudinaryPut({ visibility, key, buffer, mime, originalName }) {
  if (!s.cloudinaryCloud || !s.cloudinaryKey || !s.cloudinarySecret) throw new Error("CLOUDINARY_* variables are not set");
  const timestamp = Math.floor(Date.now() / 1000);
  const publicId = key.replace(/\.[^./]+$/, "");
  const folder = s.cloudinaryFolder;
  const params = { folder, public_id: publicId, timestamp: String(timestamp) };
  const toSign = Object.keys(params).sort().map((k) => k + "=" + params[k]).join("&");
  const signature = crypto.createHash("sha1").update(toSign + s.cloudinarySecret).digest("hex");
  const form = new FormData();
  form.append("file", new Blob([buffer], { type: mime }), originalName || "file");
  Object.entries(params).forEach(([k, v]) => form.append(k, v));
  form.append("api_key", s.cloudinaryKey);
  form.append("signature", signature);
  const type = mime.startsWith("image/") ? "image" : "raw";
  const res = await fetch("https://api.cloudinary.com/v1_1/" + s.cloudinaryCloud + "/" + type + "/upload", { method: "POST", body: form });
  if (!res.ok) throw new Error("Cloudinary upload failed: " + res.status + " " + (await res.text()).slice(0, 200));
  const j = await res.json();
  return { key: j.public_id, url: j.secure_url };
}

async function putFile({ visibility = "public", folder = "media", buffer, mime, originalName }) {
  const key = makeKey(folder, originalName);
  if (s.driver === "supabase") return supabasePut({ visibility, key, buffer, mime });
  if (s.driver === "cloudinary") return cloudinaryPut({ visibility, key, buffer, mime, originalName });
  if (process.env.VERCEL) throw new Error("STORAGE_DRIVER=local cannot write files on Vercel. Set STORAGE_DRIVER=supabase or cloudinary.");
  return localPut({ visibility, key, buffer });
}

/** How the admin downloads a private file: { stream } for local, { redirect } otherwise. */
async function privateFile(key, url) {
  if (s.driver === "supabase") return { redirect: await supabaseSignedUrl(key) };
  if (s.driver === "cloudinary") return { redirect: url };
  const full = localPath("private", key);
  if (!fs.existsSync(full)) return null;
  return { path: full };
}

function publicDir() {
  return path.resolve(s.localDir, "public");
}

module.exports = { putFile, privateFile, publicDir, driver: () => s.driver };
