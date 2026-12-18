/**
 * Where the site's images and videos come from.
 *
 * With REACT_APP_ASSET_BASE_URL set (e.g. https://<bucket>.s3.ap-south-1.amazonaws.com/site) every media file
 * under /work, /media, /about, /career, /leadership, /projects, /ayurmuni-preview and the /logo* images
 * is loaded from AWS S3. Without it, the same paths are served from client/public (local dev).
 * Upload the files with:  python manage.py s3_sync_assets   (in server/)
 *
 * Favicons, fonts, the manifest and the app's own js/css always stay on the site's domain.
 * Keep hardcoded paths as site-relative (/work/..., /media/...); never paste raw S3 URLs in source —
 * this helper rewrites them at runtime/build from REACT_APP_ASSET_BASE_URL.
 */
const BASE = (process.env.REACT_APP_ASSET_BASE_URL || "").replace(/\/+$/, "");
const LOCAL = process.env.PUBLIC_URL || "";

const EXT = "png|jpe?g|webp|avif|gif|svg|mp4|webm|mov";
const DIRS = "work|media|about|career|leadership|projects|ayurmuni-preview";
// A media path inside a longer string (a single src, or a srcset such as "/a.webp 640w, /b.webp 1200w").
const MEDIA = new RegExp(
  `(^|[\\s,"'(])(\\/(?:(?:${DIRS})\\/[^\\s,"')]+|logo[\\w-]*)\\.(?:${EXT}))(?=$|[\\s,"')?#])`,
  "gi"
);
const ABSOLUTE = /^([a-z][a-z0-9+.-]*:|\/\/)/i; // https:, data:, blob:, //cdn...

/** True when this build serves media from AWS (REACT_APP_ASSET_BASE_URL is set). */
export function assetsFromAws() {
  return Boolean(BASE);
}

/** The URL to put in src / srcset / poster for a site path such as "/work/bd-desktop.webp". */
export function asset(p) {
  if (typeof p !== "string" || !p || ABSOLUTE.test(p)) return p;
  if (BASE) {
    let hit = false;
    const out = p.replace(MEDIA, (m, lead, path) => {
      hit = true;
      return lead + BASE + path;
    });
    if (hit) return out;
  }
  return p.charAt(0) === "/" ? LOCAL + p : p;
}

/** Same rewrite for every string inside CMS content (objects and arrays), without touching other values. */
export function mapAssets(value) {
  if (!BASE) return value;
  if (typeof value === "string") return value.indexOf("/") === -1 ? value : value.replace(MEDIA, (m, lead, path) => lead + BASE + path);
  if (Array.isArray(value)) return value.map(mapAssets);
  if (value && typeof value === "object") {
    const out = {};
    Object.keys(value).forEach((k) => {
      out[k] = mapAssets(value[k]);
    });
    return out;
  }
  return value;
}

export const ASSET_BASE = BASE;
