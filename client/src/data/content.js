/**
 * Site content store. One request (GET {API}/content, cached at the edge) fills
 * every section; until it answers, or if it never does, the site renders the
 * bundled defaults (data/defaults.js), so it never breaks. The last good response
 * is kept in localStorage so repeat visits paint CMS content straight away.
 */
import { useSyncExternalStore } from "react";
import axios from "axios";
import { API_BASE_URL } from "../axios";
import { mapAssets } from "../ui/asset";
import { DEFAULT_SECTIONS as RAW_DEFAULTS } from "./defaults";

// Media paths rewritten to AWS when REACT_APP_ASSET_BASE_URL is set (relative paths stay for seed/export).
export const DEFAULT_SECTIONS = mapAssets(RAW_DEFAULTS);

// Bump the suffix whenever the content is rewritten wholesale, so browsers drop their old copy.
const CACHE_KEY = "am_content_v6";
const IS_TEST = process.env.NODE_ENV === "test";

function isObj(v) {
  return v && typeof v === "object" && !Array.isArray(v);
}

/** Section-level merge: CMS fields win, fields the CMS doesn't have fall back to the defaults. */
function merge(api) {
  const out = { ...DEFAULT_SECTIONS };
  if (isObj(api)) {
    Object.keys(DEFAULT_SECTIONS).forEach((k) => {
      if (!isObj(api[k])) return;
      const base = DEFAULT_SECTIONS[k];
      const merged = { ...base, ...api[k] };
      // Empty arrays from the API/DB must not wipe hardcoded list defaults (e.g. FAQ items).
      Object.keys(base).forEach((field) => {
        if (Array.isArray(base[field]) && Array.isArray(merged[field]) && merged[field].length === 0) {
          merged[field] = base[field];
        }
      });
      out[k] = merged;
    });
  }
  // Media paths in the content (/work/..., /media/...) point at AWS S3 when REACT_APP_ASSET_BASE_URL is set.
  return mapAssets(out);
}

function readCache() {
  if (IS_TEST || typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const cached = readCache();
let snapshot = {
  sections: merge(cached),
  fromApi: Boolean(cached),
  settled: IS_TEST,
};
const listeners = new Set();
let started = false;

function emit(next) {
  snapshot = next;
  listeners.forEach((l) => l());
}

export function loadContent() {
  if (started || IS_TEST || typeof window === "undefined") return;
  started = true;
  axios
    .get(API_BASE_URL + "/content", { timeout: 8000, headers: { Accept: "application/json" } })
    .then(({ data }) => {
      const sections = data && data.sections;
      if (isObj(sections) && Object.keys(sections).length) {
        const next = merge(sections);
        let unchanged = false;
        try {
          unchanged = snapshot.fromApi && JSON.stringify(next) === JSON.stringify(snapshot.sections);
        } catch {
          unchanged = false;
        }
        if (!unchanged) emit({ sections: next, fromApi: true, settled: true });
        else if (!snapshot.settled) emit({ ...snapshot, settled: true });
        try {
          window.localStorage.setItem(CACHE_KEY, JSON.stringify(sections));
        } catch {
          /* storage full or unavailable */
        }
      } else {
        emit({ ...snapshot, settled: true });
      }
    })
    .catch(() => emit({ ...snapshot, settled: true }));
}

function subscribe(listener) {
  listeners.add(listener);
  loadContent();
  return () => listeners.delete(listener);
}

const getSnapshot = () => snapshot;

/** { sections, fromApi, settled } */
export function useContent() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

/** One section's content (always an object; defaults fill any gap). */
export function useSection(key) {
  const { sections } = useContent();
  return sections[key] || DEFAULT_SECTIONS[key] || {};
}
