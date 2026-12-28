/**
 * Site content store. One request (GET {API}/content) fills every section;
 * until it answers, or if it never does, the site renders the bundled defaults
 * (data/defaults.js), so it never breaks. The last good response is kept in
 * localStorage so repeat visits paint CMS content straight away, then the
 * fresh API response replaces it.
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
const BUST_KEY = "am_content_bust";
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
      // Saved empty arrays stay empty; only missing fields use the defaults.
      out[k] = { ...base, ...api[k] };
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
let watching = false;
let inflight = null;
let queuedRefresh = null;

function emit(next) {
  snapshot = next;
  listeners.forEach((l) => l());
}

function applySections(sections) {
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
}

/** Fetch the latest CMS payload. Safe to call again after an admin save. */
export function refreshContent() {
  if (IS_TEST || typeof window === "undefined") return Promise.resolve();
  if (inflight) return inflight;
  inflight = axios
    .get(API_BASE_URL + "/content", {
      timeout: 8000,
      params: { _: Date.now() },
      headers: { Accept: "application/json" },
    })
    .then(({ data }) => {
      const sections = data && data.sections;
      if (isObj(sections) && Object.keys(sections).length) applySections(sections);
      else emit({ ...snapshot, settled: true });
    })
    .catch(() => emit({ ...snapshot, settled: true }))
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

function watchForUpdates() {
  if (watching || IS_TEST || typeof window === "undefined") return;
  watching = true;
  window.addEventListener("storage", (event) => {
    if (event.key === BUST_KEY) refreshAfterSave();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") refreshContent();
  });
}

export function loadContent() {
  if (started || IS_TEST || typeof window === "undefined") return;
  started = true;
  watchForUpdates();
  refreshContent();
}

/** Fetch again after any older request, which may have started before the latest save. */
function refreshAfterSave() {
  if (!inflight) return refreshContent();
  if (!queuedRefresh) {
    queuedRefresh = inflight.then(() => {
      queuedRefresh = null;
      return refreshContent();
    });
  }
  return queuedRefresh;
}

/** Tell this tab and any open site tabs to reload CMS content after an admin save. */
export function notifyContentSaved() {
  try {
    window.localStorage.setItem(BUST_KEY, String(Date.now()));
  } catch {
    /* private mode */
  }
  return refreshAfterSave();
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
