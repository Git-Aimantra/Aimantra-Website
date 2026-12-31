import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronRight,
  Copy,
  Film,
  ImagePlus,
  Images,
  Link2,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { adminApi, errorMessage, formatBytes, formatDate } from "../adminApi";
import { useToast } from "../ui";
import { FIELD_HINTS } from "./sectionMeta";
import { asset } from "../../ui/asset";

/*
 * Recursive form for a section's JSON. Text, numbers, switches, images, videos,
 * lists of text and lists of items (add / duplicate / remove / reorder) are
 * rendered from the data itself; sectionMeta adds labels, hints, selects and templates.
 */

const IMAGE_KEYS = /^(image|src|poster|desktop|mobile|previewImage|workflow|posterJpg|posterSmall|posterSmallJpg|posterAvif)$/;
const IMAGE_EXT = /\.(png|jpe?g|webp|avif|gif|svg)(\?.*)?$/i;
const MEDIA_EXT = /\.(mp4|webm|mov)(\?.*)?$/i;
const ALLOWED_IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"]);
const MAX_UPLOAD_MB = 4;
const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;

const LONG_KEYS = new Set([
  "text", "summary", "body", "quote", "intro", "a", "line", "bring", "card", "description", "lead",
  "aside", "market", "ours", "alt", "mobileAlt", "caption", "overview", "previewAlt", "ctaText", "proof", "approach",
]);
const LABELS = {
  t: "Text", c: "Style", q: "Question", a: "Answer", num: "Number", id: "ID", to: "Link", alt: "Image description (alt text)",
  mobileAlt: "Phone image description", ctaTitle: "Call to action title", ctaText: "Call to action text", ctaButton: "Button text",
  eyebrow: "Small label above the heading", aside: "Text beside the heading", mapsUrl: "Maps link", ctaLabel: "Button text",
  ctaTo: "Button goes to", titleLine1: "Heading, line 1", titleLine2: "Heading, line 2", titleAccent: "Heading, highlighted part",
  titleLead: "Heading, first part", lead: "Intro paragraph",
};

export const human = (key) =>
  LABELS[key] ||
  String(key)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/^./, (c) => c.toUpperCase());

const kindOf = (v) => (Array.isArray(v) ? "array" : v === null || v === undefined ? "empty" : typeof v);

const uid = (() => {
  const ids = new WeakMap();
  let n = 0;
  return (obj) => {
    if (!obj || typeof obj !== "object") return null;
    if (!ids.has(obj)) ids.set(obj, "k" + ++n);
    return ids.get(obj);
  };
})();

/** An empty copy of an existing item, used as the template for "Add". */
export function blankLike(v) {
  if (Array.isArray(v)) return [];
  if (v && typeof v === "object") {
    const o = {};
    Object.keys(v).forEach((k) => {
      o[k] = k === "id" || k === "key" ? "new-" + Date.now().toString(36) : k === "visible" ? true : blankLike(v[k]);
    });
    return o;
  }
  if (typeof v === "number") return 0;
  if (typeof v === "boolean") return false;
  return "";
}

const escapeRe = (s) => s.replace(/[.*+?^$()|[\]\\{}]/g, "\\$&");
const wildcardCache = new Map();
function wildcard(key) {
  if (!wildcardCache.has(key)) wildcardCache.set(key, new RegExp("^" + key.split("*").map(escapeRe).join("[^.\\[\\]]+") + "$"));
  return wildcardCache.get(key);
}

/** Field settings: exact pattern first, then any wildcard pattern (e.g. "pages.*.title" or "social.*"). */
export function fieldMeta(meta, pattern) {
  const f = meta.fields || {};
  if (f[pattern]) return f[pattern];
  for (const k of Object.keys(f)) if (k.includes("*") && wildcard(k).test(pattern)) return f[k];
  return {};
}

function hintFor(m, name, kind, sectionLabel) {
  if (m.hint) return m.hint;
  if (FIELD_HINTS[name]) return FIELD_HINTS[name];
  if (kind === "boolean") return "Switch on to show or enable this option.";
  if (kind === "number") return "Enter a number.";
  return sectionLabel ? "Shown in “" + sectionLabel + "”." : "";
}

function validateImageFile(file) {
  if (!file) return "Choose an image file to upload.";
  if (file.type && !ALLOWED_IMAGE_MIME.has(file.type)) {
    return "Unsupported file type. Please use JPG, PNG, WebP, AVIF, or GIF.";
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return "That file is " + formatBytes(file.size) + ". Maximum allowed size is " + MAX_UPLOAD_MB + " MB.";
  }
  return "";
}

function singularLabel(label) {
  const clean = String(label || "item").trim();
  if (!clean) return "item";
  const lower = clean.toLowerCase();
  if (lower.endsWith("ies")) return lower.slice(0, -3) + "y";
  if (lower.endsWith("ses") || lower.endsWith("ches") || lower.endsWith("shes")) return lower.slice(0, -2);
  if (lower.endsWith("s") && !lower.endsWith("ss")) return lower.slice(0, -1);
  return lower;
}

const preview = (src) => asset(src);

function MediaLibrary({ currentUrl, uploadDir, onPick, onClose }) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [reload, setReload] = useState(0);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);
  const { push } = useToast();
  const pageSize = 24;

  useEffect(() => {
    if (query.trim() === search) return undefined;
    const t = window.setTimeout(() => {
      setSearch(query.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(t);
  }, [query, search]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    adminApi
      .media({ q: search, page, pageSize })
      .then((result) => {
        if (cancelled) return;
        const rows = Array.isArray(result) ? result : result.items || [];
        const count = Array.isArray(result) ? rows.length : result.total || 0;
        const last = Math.max(1, Math.ceil(count / pageSize));
        if (page > last) {
          setPage(last);
          return;
        }
        setItems(rows.filter((r) => /^image\//.test(r.mime || "")));
        setTotal(count);
      })
      .catch((err) => {
        if (!cancelled) {
          setItems(null);
          setError(errorMessage(err, "Couldn't load your uploaded images."));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [search, page, reload]);

  async function removeImage(m) {
    if (deleting !== null) return;
    if (currentUrl && (currentUrl === m.url || currentUrl === preview(m.url))) {
      setError("This image is selected in the field you're editing. Choose another image before deleting it.");
      return;
    }
    if (!window.confirm(`Delete "${m.filename || "this image"}" permanently?`)) return;
    setDeleting(m.id);
    setError("");
    try {
      await adminApi.deleteMedia(m.id);
      setItems((prev) => (prev || []).filter((item) => item.id !== m.id));
      push("Image deleted.");
      setReload((n) => n + 1);
    } catch (err) {
      setError(errorMessage(err, "Couldn't delete this image."));
    } finally {
      setDeleting(null);
    }
  }

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function uploadInsideModal(file) {
    if (!file) return;
    const problem = validateImageFile(file);
    if (problem) {
      setError(problem);
      return;
    }
    setError("");
    setUploading(true);
    try {
      const res = await adminApi.upload(file, undefined, uploadDir);
      const entry = {
        id: res.id || Date.now(),
        url: res.url,
        filename: res.filename || file.name,
        mime: res.mime || file.type,
        size: res.size || file.size,
        createdAt: res.createdAt || new Date().toISOString(),
      };
      setItems((prev) => [entry, ...(prev || [])]);
      push("Image uploaded and added to your media library.");
      onPick(res.url);
    } catch (err) {
      setError(errorMessage(err, "Upload failed."));
    }
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  }

  const filtered = items || [];
  const pages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="adm-modal" role="dialog" aria-modal="true" aria-label="Media library" onClick={onClose}>
      <div className="adm-modal__card adm-modal__card--wide" onClick={(e) => e.stopPropagation()}>
        <div className="adm-modal__head">
          <div>
            <h2 className="adm-h2">Media library</h2>
            <p className="adm-hint">Pick any previously uploaded image, or upload a new one.</p>
          </div>
          <button type="button" className="adm-icon-btn" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="adm-lib-bar">
          <div className="adm-lib-search">
            <Search size={14} aria-hidden="true" />
            <input
              className="adm-input"
              type="search"
              placeholder="Search uploaded images by filename…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search uploaded images"
            />
          </div>
          <button
            type="button"
            className="adm-btn adm-btn--primary adm-btn--sm"
            onClick={() => fileRef.current && fileRef.current.click()}
            disabled={uploading}
          >
            <Upload size={14} aria-hidden="true" /> {uploading ? "Uploading…" : "Upload new"}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
            hidden
            onChange={(e) => uploadInsideModal(e.target.files[0])}
          />
        </div>

        {error && (
          <p className="adm-error" role="alert">
            {error}
            {!items && (
              <>
                {" "}
                <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => setReload((n) => n + 1)}>
                  Retry
                </button>
              </>
            )}
          </p>
        )}
        {!items && !error && <p className="adm-muted">Loading your uploads…</p>}
        {items && !items.length && !loading && !search && (
          <div className="adm-lib-empty">
            <ImagePlus size={26} aria-hidden="true" />
            <p>No images uploaded yet.</p>
            <p className="adm-hint">Click “Upload new” above to upload your first image (JPG, PNG, WebP, AVIF, or GIF up to {MAX_UPLOAD_MB} MB).</p>
          </div>
        )}
        {items && filtered.length === 0 && !loading && search && (
          <p className="adm-muted">No uploaded image matches “{search}”.</p>
        )}
        {filtered.length > 0 && (
          <ul className="adm-library">
            {filtered.map((m) => {
              const selected = currentUrl && m.url === currentUrl;
              return (
                <li key={m.id}>
                  <button
                    type="button"
                    className={selected ? "is-selected" : ""}
                    disabled={deleting !== null}
                    onClick={() => onPick(m.url)}
                    title={m.filename}
                  >
                    <img src={preview(m.url)} alt={m.filename || ""} loading="lazy" />
                    <span className="adm-library__name">{m.filename}</span>
                    <span className="adm-library__meta">
                      {[formatBytes(m.size), m.createdAt ? formatDate(m.createdAt).replace(/,.*$/, "") : ""].filter(Boolean).join(" · ")}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="adm-library__delete"
                    onClick={() => removeImage(m)}
                    disabled={deleting !== null || loading}
                    aria-label={`Delete ${m.filename || "image"}`}
                  >
                    <Trash2 size={13} aria-hidden="true" /> {deleting === m.id ? "Deleting…" : "Delete"}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        {pages > 1 && (
          <div className="adm-pager">
            <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" disabled={page <= 1 || loading || deleting !== null} onClick={() => setPage((p) => p - 1)}>
              Previous
            </button>
            <span className="adm-muted">Page {page} of {pages} · {total} total</span>
            <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" disabled={page >= pages || loading || deleting !== null} onClick={() => setPage((p) => p + 1)}>
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function ImageInput({ id, value, onChange, describedBy, uploadDir }) {
  const fileRef = useRef(null);
  const [progress, setProgress] = useState(null);
  const [uploadError, setUploadError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [library, setLibrary] = useState(false);
  const [imgState, setImgState] = useState({ ok: false, failed: false, dims: "" });
  const [showUrl, setShowUrl] = useState(false);
  const { push } = useToast();

  useEffect(() => {
    setImgState({ ok: false, failed: false, dims: "" });
  }, [value]);

  async function upload(file) {
    if (!file) return;
    const problem = validateImageFile(file);
    if (problem) {
      setUploadError(problem);
      push(problem, "error");
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    setUploadError("");
    setProgress(5);
    try {
      const res = await adminApi.upload(file, (pct) => setProgress(Math.max(5, pct)), uploadDir);
      onChange(res.url);
      push("Image uploaded. Click “Save changes” below to publish it on the website.");
    } catch (err) {
      const msg = errorMessage(err, "Upload failed. Please try again.");
      setUploadError(msg);
      push(msg, "error");
    }
    setProgress(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) upload(file);
  }

  const hasValue = Boolean(value && String(value).trim());
  const fileName = hasValue ? String(value).split("?")[0].split("/").pop() : "";

  return (
    <div
      className={"adm-image adm-image--drop" + (dragging ? " is-dragging" : "")}
      onDragOver={(e) => {
        e.preventDefault();
        if (!dragging) setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false);
      }}
      onDrop={handleDrop}
    >
      <div className="adm-image__thumb">
        {hasValue && !imgState.failed ? (
          <img
            src={preview(value)}
            alt=""
            onLoad={(e) =>
              setImgState({
                ok: true,
                failed: false,
                dims: e.currentTarget.naturalWidth ? e.currentTarget.naturalWidth + " × " + e.currentTarget.naturalHeight + " px" : "",
              })
            }
            onError={() => setImgState({ ok: false, failed: true, dims: "" })}
          />
        ) : (
          <div className="adm-image__empty">
            <ImagePlus size={22} aria-hidden="true" />
            <span>{imgState.failed ? "Preview unavailable" : "No image"}</span>
          </div>
        )}
      </div>

      <div className="adm-image__ctl">
        <div className="adm-image__info">
          {hasValue ? (
            <>
              <span className="adm-image__file" title={value}>{fileName || value}</span>
              {imgState.dims && <span className="adm-pill">{imgState.dims}</span>}
              {imgState.failed && <span className="adm-badge adm-badge--warn">Couldn't load preview</span>}
            </>
          ) : (
            <span className="adm-muted adm-small">Drop an image here or click “Upload image” below.</span>
          )}
        </div>

        <div className="adm-row">
          <button
            type="button"
            className="adm-btn adm-btn--primary adm-btn--sm"
            onClick={() => fileRef.current && fileRef.current.click()}
            disabled={progress !== null}
          >
            <Upload size={14} aria-hidden="true" />{" "}
            {progress !== null ? "Uploading " + progress + "%" : hasValue ? "Replace image" : "Upload image"}
          </button>
          <button
            type="button"
            className="adm-btn adm-btn--ghost adm-btn--sm"
            onClick={() => setLibrary(true)}
            disabled={progress !== null}
          >
            <Images size={14} aria-hidden="true" /> Choose from library
          </button>
          {hasValue && (
            <button
              type="button"
              className="adm-btn adm-btn--ghost adm-btn--sm"
              onClick={() => {
                onChange("");
                setUploadError("");
              }}
              disabled={progress !== null}
            >
              <Trash2 size={14} aria-hidden="true" /> Remove
            </button>
          )}
          <button
            type="button"
            className="adm-link adm-small adm-image__url-toggle"
            onClick={() => setShowUrl((s) => !s)}
          >
            <Link2 size={13} aria-hidden="true" /> {showUrl ? "Hide link" : "Paste URL"}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
            hidden
            onChange={(e) => upload(e.target.files[0])}
          />
        </div>

        {progress !== null && (
          <div className="adm-progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
            <div className="adm-progress__bar" style={{ width: progress + "%" }} />
          </div>
        )}

        {uploadError && (
          <p className="adm-error adm-small" role="alert">
            {uploadError}
          </p>
        )}

        <span className="adm-hint">JPG, PNG, WebP, AVIF or GIF · Max {MAX_UPLOAD_MB} MB · Drag &amp; drop supported</span>

        {showUrl && (
          <input
            id={id}
            className="adm-input adm-image__url-input"
            value={value || ""}
            onChange={(e) => {
              setUploadError("");
              onChange(e.target.value);
            }}
            placeholder="/api/uploads/… or https://…"
            aria-label="Image URL or path"
            aria-describedby={describedBy}
          />
        )}
      </div>

      {library && (
        <MediaLibrary
          currentUrl={value}
          uploadDir={uploadDir}
          onClose={() => setLibrary(false)}
          onPick={(url) => {
            onChange(url);
            setUploadError("");
            setLibrary(false);
            push("Image selected. Click “Save changes” below to publish it.");
          }}
        />
      )}
    </div>
  );
}

function VideoInput({ id, value, onChange, describedBy }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [value]);
  const hasValue = Boolean(value && String(value).trim());

  return (
    <div className="adm-video">
      <div className="adm-video__preview">
        {hasValue && !failed ? (
          <video
            key={value}
            src={preview(value)}
            controls
            muted
            playsInline
            preload="metadata"
            onError={() => setFailed(true)}
          />
        ) : (
          <div className="adm-image__empty">
            <Film size={22} aria-hidden="true" />
            <span>{failed ? "Video preview unavailable" : "No video set"}</span>
          </div>
        )}
      </div>
      <div className="adm-video__ctl">
        <input
          id={id}
          className="adm-input"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/media/video.mp4 or https://…"
          aria-describedby={describedBy}
        />
        {hasValue && (
          <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => onChange("")}>
            <Trash2 size={14} aria-hidden="true" /> Clear video
          </button>
        )}
      </div>
    </div>
  );
}

function Hint({ id, text }) {
  if (!text) return null;
  return (
    <span id={id} className="adm-hint">
      {text}
    </span>
  );
}

function Primitive({ name, value, onChange, pattern, meta, label, sectionKey }) {
  const m = fieldMeta(meta, pattern);
  const id = "f-" + pattern.replace(/[^a-z0-9]+/gi, "-") + "-" + Math.abs(hash(name));
  const hintId = id + "-hint";
  const text = label || m.label || human(name);
  const kind = kindOf(value);
  const hint = hintFor(m, name, kind, meta.label);

  if (m.type === "select") {
    const opts = m.options.some(([v]) => v === (value ?? "")) ? m.options : [...m.options, [value ?? "", String(value ?? "") || "(empty)"]];
    return (
      <div className="adm-field">
        <label className="adm-label" htmlFor={id}>
          {text}
        </label>
        <select id={id} className="adm-input" value={value ?? ""} onChange={(e) => onChange(e.target.value)} aria-describedby={hintId}>
          {opts.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <Hint id={hintId} text={hint} />
      </div>
    );
  }
  if (kind === "boolean") {
    return (
      <div className="adm-field adm-field--switch">
        <label className="adm-switch">
          <input type="checkbox" role="switch" checked={!!value} onChange={(e) => onChange(e.target.checked)} aria-describedby={hintId} />
          <span className="adm-switch__track" aria-hidden="true" />
          <span className="adm-switch__label">{text}</span>
        </label>
        <Hint id={hintId} text={hint} />
      </div>
    );
  }
  if (kind === "number" || m.type === "number") {
    return (
      <div className="adm-field">
        <label className="adm-label" htmlFor={id}>
          {text}
        </label>
        <input id={id} className="adm-input adm-input--short" type="number" step="any" value={value ?? ""} onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))} aria-describedby={hintId} />
        <Hint id={hintId} text={hint} />
      </div>
    );
  }
  const str = value == null ? "" : String(value);
  const isVideo = m.type === "media" || (!m.type && MEDIA_EXT.test(str));
  if (isVideo) {
    return (
      <div className="adm-field">
        <label className="adm-label" htmlFor={id}>
          {text}
        </label>
        <VideoInput id={id} value={str} onChange={onChange} describedBy={hintId} />
        <Hint id={hintId} text={hint} />
      </div>
    );
  }
  const explicitNonImage = m.type && m.type !== "image";
  const isImage =
    m.type === "image" ||
    (!explicitNonImage && !pattern.startsWith("labels.") && (IMAGE_KEYS.test(name) || IMAGE_EXT.test(str)) && !MEDIA_EXT.test(str));
  if (isImage) {
    return (
      <div className="adm-field">
        <label className="adm-label" htmlFor={id}>
          {text}
        </label>
        <ImageInput id={id} value={str} onChange={onChange} describedBy={hintId} uploadDir={sectionKey || "media"} />
        <Hint id={hintId} text={hint} />
      </div>
    );
  }
  const long = m.type === "textarea" || LONG_KEYS.has(name) || str.length > 90;
  const counted = m.count || /description$/.test(pattern);
  return (
    <div className="adm-field">
      <label className="adm-label" htmlFor={id}>
        {text}
      </label>
      {long ? (
        <textarea id={id} className="adm-input adm-textarea" rows={Math.min(10, Math.max(3, Math.ceil(str.length / 90)))} value={str} onChange={(e) => onChange(e.target.value)} aria-describedby={hintId} />
      ) : (
        <input id={id} className="adm-input" type={m.type === "email" ? "email" : m.type === "url" ? "url" : "text"} value={str} onChange={(e) => onChange(e.target.value)} aria-describedby={hintId} />
      )}
      <span className="adm-field__foot">
        <Hint id={hintId} text={hint} />
        {counted && <span className="adm-count">{str.length} characters</span>}
      </span>
    </div>
  );
}

function hash(s) {
  let h = 0;
  for (let i = 0; i < String(s).length; i++) h = (h * 31 + String(s).charCodeAt(i)) | 0;
  return h;
}

function move(list, from, to) {
  const next = list.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function ItemTools({ i, n, onMove, onRemove, onDuplicate, label }) {
  const stop = (fn) => (e) => {
    e.preventDefault();
    e.stopPropagation();
    fn();
  };
  return (
    <span className="adm-item__tools">
      <button type="button" className="adm-icon-btn" onClick={stop(() => onMove(i, i - 1))} disabled={i === 0} aria-label={"Move " + label + " up"} title="Move up">
        <ArrowUp size={14} />
      </button>
      <button type="button" className="adm-icon-btn" onClick={stop(() => onMove(i, i + 1))} disabled={i === n - 1} aria-label={"Move " + label + " down"} title="Move down">
        <ArrowDown size={14} />
      </button>
      {onDuplicate && (
        <button type="button" className="adm-icon-btn" onClick={stop(() => onDuplicate(i))} aria-label={"Duplicate " + label} title="Duplicate">
          <Copy size={14} />
        </button>
      )}
      <button type="button" className="adm-icon-btn adm-icon-btn--danger" onClick={stop(() => onRemove(i))} aria-label={"Remove " + label} title="Remove">
        <Trash2 size={14} />
      </button>
    </span>
  );
}

const itemTitle = (item, i) => {
  if (item && typeof item === "object") {
    for (const k of ["title", "name", "label", "q", "topic", "heading", "t", "before", "id", "key"]) if (typeof item[k] === "string" && item[k].trim()) return item[k];
  }
  return "Item " + (i + 1);
};

const DefaultsContext = createContext(null);

/** Find an original item for a list, so an emptied list can still add the right kind of item. */
function defaultListItem(defaults, pattern) {
  const tokens = pattern.match(/[^.[\]]+|\[\]/g) || [];
  let nodes = [defaults];
  tokens.forEach((token) => {
    const next = [];
    nodes.forEach((node) => {
      if (token === "[]") {
        if (Array.isArray(node)) next.push(...node);
      } else if (node && typeof node === "object" && !Array.isArray(node) && node[token] !== undefined) {
        next.push(node[token]);
      }
    });
    nodes = next;
  });
  for (const node of nodes) {
    if (Array.isArray(node) && node.length) return node[0];
  }
  return undefined;
}

function ListField({ name, value, onChange, pattern, meta, label, topId, sectionKey }) {
  const m = fieldMeta(meta, pattern);
  const defaults = useContext(DefaultsContext);
  const explicitTemplate = (meta.templates || {})[pattern];
  const original = defaultListItem(defaults, pattern);
  // Keep the current item's structure for nested lists, whose parent items can differ.
  const template = explicitTemplate !== undefined
    ? explicitTemplate
    : original && typeof original === "object" && !Array.isArray(original)
    ? blankLike(original)
    : undefined;
  const isStrings = value.length ? value.every((v) => typeof v === "string") : template === undefined || typeof template === "string";
  const text = label || m.label || human(name);
  const hint = m.hint || FIELD_HINTS[name] || (isStrings ? "One entry per line. Use the arrows to change the order." : "Click any item below to expand and edit it. Use the arrows to reorder.");
  const [fresh, setFresh] = useState(null);
  const [expandAll, setExpandAll] = useState(null);
  const addNoun = m.itemLabel || singularLabel(text);

  const onMove = (from, to) => to >= 0 && to < value.length && onChange(move(value, from, to));
  const onRemove = (i) => {
    const what = isStrings ? "“" + (value[i] || "empty line") + "”" : "“" + itemTitle(value[i], i) + "”";
    if (window.confirm("Remove " + what + "? You can still press Discard before saving to undo this.")) onChange(value.filter((_, j) => j !== i));
  };
  const onDuplicate = (i) => {
    const copy = JSON.parse(JSON.stringify(value[i]));
    if (copy && typeof copy === "object") {
      const selectors = {
        "servicesOverview:cards": ["key"],
        "servicesPage:details": ["key"],
        "servicesPage:why.pillars": ["id"],
        "careerPage:why.reasons": ["id"],
      }[sectionKey + ":" + pattern] || [];
      ["id", "key"].forEach((field) => {
        if (typeof copy[field] !== "string" || selectors.includes(field)) return;
        const base = copy[field] + "-copy";
        let candidate = base;
        let n = 2;
        while (value.some((item) => item && typeof item === "object" && item[field] === candidate)) {
          candidate = base + "-" + n;
          n += 1;
        }
        copy[field] = candidate;
      });
    }
    setFresh(copy);
    onChange([...value.slice(0, i + 1), copy, ...value.slice(i + 1)]);
  };
  const add = () => {
    let item;
    if (explicitTemplate !== undefined) item = JSON.parse(JSON.stringify(explicitTemplate));
    else if (value.length) item = isStrings ? "" : blankLike(value[0] || {});
    else item = template !== undefined ? JSON.parse(JSON.stringify(template)) : isStrings ? "" : blankLike({});
    if (item && typeof item === "object" && "id" in item && !item.id) item.id = "new-" + Date.now().toString(36);
    setFresh(item);
    onChange([...value, item]);
  };

  return (
    <fieldset className="adm-list-field" id={topId}>
      <legend className="adm-label">
        {text} <span className="adm-pill">{value.length}</span>
      </legend>
      <div className="adm-list-bar">
        <p className="adm-hint adm-hint--block">{hint}</p>
        {!isStrings && value.length > 1 && (
          <div className="adm-row">
            <button type="button" className="adm-link adm-small" onClick={() => setExpandAll((c) => (c === true ? null : true))}>
              Expand all
            </button>
            <span className="adm-muted">·</span>
            <button type="button" className="adm-link adm-small" onClick={() => setExpandAll((c) => (c === false ? null : false))}>
              Collapse all
            </button>
          </div>
        )}
      </div>
      {isStrings ? (
        <ul className="adm-strings">
          {value.map((v, i) => (
            <li key={i} className="adm-strings__row">
              <input className="adm-input" value={v} onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))} aria-label={text + " " + (i + 1)} />
              <ItemTools i={i} n={value.length} onMove={onMove} onRemove={onRemove} label={"line " + (i + 1)} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="adm-items">
          {value.map((item, i) => {
            const title = itemTitle(item, i);
            const openDefault = expandAll !== null ? expandAll : value.length <= 2 || item === fresh;
            return (
              <details key={(uid(item) || i) + "-" + String(expandAll)} className="adm-item" open={openDefault}>
                <summary className="adm-item__head">
                  <ChevronRight size={16} className="adm-item__chev" aria-hidden="true" />
                  <span className="adm-item__num">#{i + 1}</span>
                  <span className="adm-item__title">{title}</span>
                  <ItemTools i={i} n={value.length} onMove={onMove} onRemove={onRemove} onDuplicate={onDuplicate} label={title} />
                </summary>
                <div className="adm-item__body">
                  <Node
                    value={item}
                    onChange={(nv) => onChange(value.map((x, j) => (j === i ? nv : x)))}
                    pattern={pattern + "[]"}
                    meta={meta}
                    name={name}
                    sectionKey={sectionKey}
                  />
                </div>
              </details>
            );
          })}
        </div>
      )}
      <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={add}>
        <Plus size={14} aria-hidden="true" /> Add {addNoun}
      </button>
    </fieldset>
  );
}

function ObjectField({ value, onChange, pattern, meta, top, sectionKey }) {
  return (
    <div className="adm-fields">
      {Object.keys(value).map((k) => {
        if (top && k === "visible") return null;
        const childPattern = pattern ? pattern + "." + k : k;
        const v = value[k];
        const set = (nv) => onChange({ ...value, [k]: nv });
        const kind = kindOf(v);
        const topId = top ? "fld-" + k : undefined;
        if (kind === "object") {
          const m = fieldMeta(meta, childPattern);
          return (
            <details key={k} className="adm-group" id={topId} open>
              <summary className="adm-group__head">
                <ChevronRight size={16} className="adm-item__chev" aria-hidden="true" />
                <span className="adm-label">{m.label || human(k)}</span>
              </summary>
              {m.hint && <p className="adm-hint adm-hint--block">{m.hint}</p>}
              <ObjectField value={v} onChange={set} pattern={childPattern} meta={meta} sectionKey={sectionKey} />
            </details>
          );
        }
        if (kind === "array") return <ListField key={k} name={k} value={v} onChange={set} pattern={childPattern} meta={meta} topId={topId} sectionKey={sectionKey} />;
        return (
          <div key={k} id={topId}>
            <Primitive name={k} value={v} onChange={set} pattern={childPattern} meta={meta} sectionKey={sectionKey} />
          </div>
        );
      })}
    </div>
  );
}

function Node({ value, onChange, pattern, meta, name, sectionKey }) {
  const kind = kindOf(value);
  if (kind === "object") return <ObjectField value={value} onChange={onChange} pattern={pattern} meta={meta} sectionKey={sectionKey} />;
  if (kind === "array") return <ListField name={name} value={value} onChange={onChange} pattern={pattern} meta={meta} sectionKey={sectionKey} />;
  return <Primitive name={name} value={value} onChange={onChange} pattern={pattern} meta={meta} sectionKey={sectionKey} />;
}

export default function FieldEditor({ value, onChange, meta, sectionKey, defaults }) {
  return (
    <DefaultsContext.Provider value={defaults || null}>
      <ObjectField value={value || {}} onChange={onChange} pattern="" meta={meta} top sectionKey={sectionKey} />
    </DefaultsContext.Provider>
  );
}
