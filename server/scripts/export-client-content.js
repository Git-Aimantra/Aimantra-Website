/**
 * npm run content:export
 * Bundles client/src/data/defaults.js (the site's built-in content) with esbuild and
 * writes it to seed/content.json, which the seed script and the API's shape checks use.
 * Run it after changing the bundled content in client/src/data.
 */
const fs = require("fs");
const path = require("path");
const esbuild = require("esbuild");

const entry = path.join(__dirname, "..", "..", "client", "src", "data", "defaults.js");
const out = path.join(__dirname, "..", "seed", "content.json");

// Values the CRA build would inline from client/.env (REACT_APP_* only).
const define = { "process.env.NODE_ENV": '"production"' };
const envFile = path.join(__dirname, "..", "..", "client", ".env");
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*(REACT_APP_[A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) define["process.env." + m[1]] = JSON.stringify(m[2].replace(/^(['"])(.*)\1$/, "$2"));
  }
}

const result = esbuild.buildSync({
  entryPoints: [entry],
  bundle: true,
  platform: "node",
  format: "cjs",
  write: false,
  logLevel: "silent",
  define,
});
const mod = { exports: {} };
// eslint-disable-next-line no-new-func
new Function("module", "exports", "require", result.outputFiles[0].text)(mod, mod.exports, require);
const sections = mod.exports.DEFAULT_SECTIONS;
if (!sections || typeof sections !== "object") throw new Error("defaults.js did not export DEFAULT_SECTIONS");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify({ generatedAt: new Date().toISOString(), sections }, null, 2) + "\n");
console.log("[content:export] wrote " + Object.keys(sections).length + " sections to " + path.relative(process.cwd(), out));
