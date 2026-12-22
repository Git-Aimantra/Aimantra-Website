import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { createRequire } from "module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AIMANTRA_ROOT = path.resolve(__dirname, "..");
const AYUR_ROOT = path.resolve(AIMANTRA_ROOT, "..", "..", "..", "web", "Ayurmuni-website");

const requireFromAyur = createRequire(path.join(AYUR_ROOT, "package.json"));
const vitePkg = path.dirname(requireFromAyur.resolve("vite/package.json"));
const reactPluginPkg = path.dirname(requireFromAyur.resolve("@vitejs/plugin-react/package.json"));

const { defineConfig, loadEnv } = await import(pathToFileURL(path.join(vitePkg, "dist/node/index.js")).href);
const react = (await import(pathToFileURL(path.join(reactPluginPkg, "dist/index.js")).href)).default;

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, AYUR_ROOT, "");
  const apiTarget = String(env.VITE_API_BASE || "https://ayurmuni.aimantra.info/").replace(
    /\/+$/,
    "",
  );

  return {
    root: __dirname,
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
      fs: {
        allow: [AIMANTRA_ROOT, AYUR_ROOT],
      },
      proxy: {
        "/api": {
          target: apiTarget,
          changeOrigin: true,
          secure: true,
          rewrite: (p) => p.replace(/^\/api/, ""),
        },
      },
    },
    build: {
      outDir: path.join(AIMANTRA_ROOT, "public", "ayurmuni-preview"),
      emptyOutDir: true,
      sourcemap: false,
      chunkSizeWarningLimit: 1800,
      rollupOptions: {
        input: path.join(__dirname, "index.html"),
      },
    },
    esbuild:
      mode === "production"
        ? { pure: ["console.log", "console.debug", "console.info"] }
        : undefined,
  };
});
