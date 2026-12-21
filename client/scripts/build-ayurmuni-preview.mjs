/**
 * Builds the real AyurMuni homepage into public/ayurmuni-preview/
 * using the local Ayurmuni-website source (Desktop/web/Ayurmuni-website).
 */
import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AIMANTRA_ROOT = path.resolve(__dirname, "..");
const AYUR_ROOT = path.resolve(AIMANTRA_ROOT, "..", "..", "..", "web", "Ayurmuni-website");
const PREVIEW_SRC = path.join(AIMANTRA_ROOT, "ayurmuni-preview-src");
const OUT_DIR = path.join(AIMANTRA_ROOT, "public", "ayurmuni-preview");
const CONFIG_IN_AYUR = path.join(AYUR_ROOT, "vite.aimantra-preview.config.mjs");
const VITE_BIN = path.join(AYUR_ROOT, "node_modules", "vite", "bin", "vite.js");
const PREVIEW_BASE = "/ayurmuni-preview";

function fail(message) {
  console.error(`[ayurmuni-preview] ${message}`);
  process.exit(1);
}

function toPosix(p) {
  return p.replace(/\\/g, "/");
}

/** Rewrite root-absolute public assets so they resolve under /ayurmuni-preview/. */
function rewritePublicAssetPaths(code) {
  return code
    .replace(/(["'`])\/(images|videos|home|fonts)\//g, `$1${PREVIEW_BASE}/$2/`)
    .replace(
      /(["'`])\/(greenlogo\.png|favicon\.png|apple-touch-icon\.png|OneSignalSDKWorker\.js)/g,
      `$1${PREVIEW_BASE}/$2`,
    );
}

function rewriteBuiltFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      rewriteBuiltFiles(full);
      continue;
    }
    if (!/\.(js|css|html)$/i.test(entry.name)) continue;
    const before = fs.readFileSync(full, "utf8");
    const after = rewritePublicAssetPaths(before);
    if (after !== before) fs.writeFileSync(full, after, "utf8");
  }
}

if (!fs.existsSync(path.join(AYUR_ROOT, "package.json"))) {
  fail(
    `AyurMuni source not found at:\n  ${AYUR_ROOT}\n` +
      `Place the Ayurmuni-website repo there, then re-run:\n` +
      `  npm run build:ayurmuni-preview`,
  );
}

if (!fs.existsSync(VITE_BIN)) {
  fail(`AyurMuni dependencies missing. Run npm install inside:\n  ${AYUR_ROOT}`);
}

if (!fs.existsSync(path.join(PREVIEW_SRC, "main.jsx"))) {
  fail(`Missing preview entry at ${path.join(PREVIEW_SRC, "main.jsx")}`);
}

const config = `import path from "path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

const PREVIEW_SRC = ${JSON.stringify(toPosix(PREVIEW_SRC))};
const AYUR_ROOT = ${JSON.stringify(toPosix(AYUR_ROOT))};
const AIMANTRA_ROOT = ${JSON.stringify(toPosix(AIMANTRA_ROOT))};
const OUT_DIR = ${JSON.stringify(toPosix(OUT_DIR))};

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, AYUR_ROOT, "");
  const apiTarget = String(env.VITE_API_BASE || "https://ayurmuni.aimantra.info/").replace(/\\/+$/, "");

  return {
    root: PREVIEW_SRC,
    base: "/ayurmuni-preview/",
    publicDir: path.join(AYUR_ROOT, "public"),
    envDir: AYUR_ROOT,
    plugins: [react()],
    resolve: {
      alias: {
        "@ayur": path.join(AYUR_ROOT, "src"),
      },
      dedupe: ["react", "react-dom", "react-router-dom", "lucide-react"],
    },
    server: {
      fs: { allow: [AIMANTRA_ROOT, AYUR_ROOT, PREVIEW_SRC] },
      proxy: {
        "/api": {
          target: apiTarget,
          changeOrigin: true,
          secure: true,
          rewrite: (p) => p.replace(/^\\/api/, ""),
        },
      },
    },
    build: {
      outDir: OUT_DIR,
      emptyOutDir: true,
      sourcemap: false,
      chunkSizeWarningLimit: 1800,
      rollupOptions: {
        input: path.join(PREVIEW_SRC, "index.html"),
      },
    },
    esbuild: mode === "production" ? { pure: ["console.log", "console.debug", "console.info"] } : undefined,
  };
});
`;

fs.writeFileSync(CONFIG_IN_AYUR, config, "utf8");

console.log(`[ayurmuni-preview] source: ${AYUR_ROOT}`);
console.log(`[ayurmuni-preview] output: ${OUT_DIR}`);

const child = spawn(process.execPath, [VITE_BIN, "build", "--config", CONFIG_IN_AYUR], {
  cwd: AYUR_ROOT,
  stdio: "inherit",
  env: { ...process.env, NODE_ENV: "production" },
});

child.on("exit", (code) => {
  try {
    fs.unlinkSync(CONFIG_IN_AYUR);
  } catch {
    // ignore
  }
  if (code !== 0) fail(`Vite build failed with code ${code}`);
  if (!fs.existsSync(path.join(OUT_DIR, "index.html"))) {
    fail("Build finished but index.html is missing");
  }
  rewriteBuiltFiles(OUT_DIR);
  console.log("[ayurmuni-preview] ready → /ayurmuni-preview/");
});
