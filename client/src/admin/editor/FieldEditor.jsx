import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ChevronRight, Copy, ImagePlus, Images, Plus, Trash2, Upload, X } from "lucide-react";
import { adminApi, errorMessage } from "../adminApi";
import { AdminMediaSkeleton, useToast } from "../ui";
import { FIELD_HINTS } from "./sectionMeta";
import { asset } from "../../ui/asset";

/*
 * Recursive form for a section's JSON. Text, numbers, switches, images, lists
 * of text and lists of items (add / duplicate / remove / reorder) are rendered
 * from the data itself; sectionMeta adds labels, hints, selects and templates.
 * Every field shows a hint: its own, a generic one for its name, or a fallback.
 */

const IMAGE_KEYS = /^(image|src|poster|desktop|mobile|previewImage|workflow|posterJpg|posterSmall|posterSmallJpg|posterAvif)$/;
const IMAGE_EXT = /\.(png|jpe?g|webp|avif|gif|svg)(\?.*)?$/i;
const MEDIA_EXT = /\.(mp4|webm|mov)(\?.*)?$/i;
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
      o[k] = k === "id" || k === "key" ? "new-" + Date.now().toString(36) : blankLike(v[k]);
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
  if (kind === "boolean") return "Tick to switch this on.";
  if (kind === "number") return "A number.";
  return sectionLabel ? "Shown in “" + sectionLabel + "”." : "";
}

const preview = (src) => asset(src);

function MediaLibrary({ onPick, onClose }) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    adminApi
      .media()
      .then((rows) => setItems(rows.filter((r) => /^image\//.test(r.mime || ""))))
      .catch((err) => setError(errorMessage(err, "Couldn't load your uploads.")));
  }, []);
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="adm-modal" role="dialog" aria-modal="true" aria-label="Choose an uploaded image" onClick={onClose}>
      <div className="adm-modal__card" onClick={(e) => e.stopPropagation()}>
        <div className="adm-modal__head">
          <h2 className="adm-h2">Your uploaded images</h2>
          <button type="button" className="adm-icon-btn" onClick={onClose} aria-label="Close">
            <X size={15} />
          </button>
        </div>
        {error && <p className="adm-error">{error}</p>}
        {!items && !error && <AdminMediaSkeleton count={6} />}
        {items && !items.length && <p className="adm-muted">Nothing uploaded yet. Use “Upload image” to add one.</p>}
        {items && items.length > 0 && (
          <ul className="adm-library">
            {items.map((m) => (
              <li key={m.id}>
                <button type="button" onClick={() => onPick(m.url)} title={m.filename}>
                  <img src={preview(m.url)} alt="" loading="lazy" />
                  <span>{m.filename}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function ImageInput({ id, value, onChange, describedBy }) {
  const fileRef = useRef(null);
  const [progress, setProgress] = useState(null);
  const [library, setLibrary] = useState(false);
  const { push } = useToast();
  async function upload(file) {
    if (!file) return;
    setProgress(0);
    try {
      const res = await adminApi.upload(file, setProgress);
      onChange(res.url);
      push("Image uploaded. Press Save to publish it.");
    } catch (err) {
      push(errorMessage(err, "Upload failed."), "error");
    }
    setProgress(null);
    if (fileRef.current) fileRef.current.value = "";
  }
  const isImg = value && IMAGE_EXT.test(value.split("?")[0]);
  return (
    <div className="adm-image">
      <div className="adm-image__thumb">
        {isImg ? <img src={preview(value)} alt="" /> : <ImagePlus size={22} aria-hidden="true" className="adm-muted" />}
      </div>
      <div className="adm-image__ctl">
        <input id={id} className="adm-input" value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder="/media/photo.webp or https://…" aria-describedby={describedBy} />
        <div className="adm-row">
          <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => fileRef.current && fileRef.current.click()} disabled={progress !== null}>
            <Upload size={14} aria-hidden="true" /> {progress !== null ? "Uploading " + progress + "%" : "Upload image"}
          </button>
          <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => setLibrary(true)}>
            <Images size={14} aria-hidden="true" /> Choose uploaded
          </button>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" hidden onChange={(e) => upload(e.target.files[0])} />
        </div>
      </div>
      {library && (
        <MediaLibrary
          onClose={() => setLibrary(false)}
          onPick={(url) => {
            onChange(url);
            setLibrary(false);
            push("Image chosen. Press Save to publish it.");
          }}
        />
      )}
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

function Primitive({ name, value, onChange, pattern, meta, label }) {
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
  const isImage = m.type === "image" || (m.type !== "media" && (IMAGE_KEYS.test(name) || IMAGE_EXT.test(str)) && !MEDIA_EXT.test(str));
  if (isImage) {
    return (
      <div className="adm-field">
        <label className="adm-label" htmlFor={id}>
          {text}
        </label>
        <ImageInput id={id} value={str} onChange={onChange} describedBy={hintId} />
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

function ListField({ name, value, onChange, pattern, meta, label, topId }) {
  const m = fieldMeta(meta, pattern);
  const template = (meta.templates || {})[pattern];
  const isStrings = value.length ? value.every((v) => typeof v === "string") : template === undefined || typeof template === "string";
  const text = label || m.label || human(name);
  const hint = m.hint || FIELD_HINTS[name] || (isStrings ? "One entry per line. Use the arrows to change the order." : "Click an item to open it. Use the arrows to change the order.");
  const [fresh, setFresh] = useState(null);

  const onMove = (from, to) => to >= 0 && to < value.length && onChange(move(value, from, to));
  const onRemove = (i) => {
    const what = isStrings ? "“" + (value[i] || "empty line") + "”" : "“" + itemTitle(value[i], i) + "”";
    if (window.confirm("Remove " + what + "? You can still press Discard before saving to undo this.")) onChange(value.filter((_, j) => j !== i));
  };
  const onDuplicate = (i) => {
    const copy = JSON.parse(JSON.stringify(value[i]));
    if (copy && typeof copy === "object") {
      if (typeof copy.id === "string") copy.id = copy.id + "-copy";
      if (typeof copy.key === "string") copy.key = copy.key + "-copy";
    }
    setFresh(copy);
    onChange([...value.slice(0, i + 1), copy, ...value.slice(i + 1)]);
  };
  const add = () => {
    const item = template !== undefined ? JSON.parse(JSON.stringify(template)) : isStrings ? "" : blankLike(value[0] || {});
    if (item && typeof item === "object" && "id" in item && !item.id) item.id = "new-" + Date.now().toString(36);
    setFresh(item);
    onChange([...value, item]);
  };

  return (
    <fieldset className="adm-list-field" id={topId}>
      <legend className="adm-label">
        {text} <span className="adm-pill">{value.length}</span>
      </legend>
      <p className="adm-hint adm-hint--block">{hint}</p>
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
        <ol className="adm-items">
          {value.map((item, i) => (
            <li key={uid(item) || i} className="adm-item">
              <details open={item === fresh || value.length === 1}>
                <summary className="adm-item__head">
                  <ChevronRight size={16} className="adm-item__chev" aria-hidden="true" />
                  <span className="adm-item__title">
                    <span className="adm-item__num">{String(i + 1).padStart(2, "0")}</span> {itemTitle(item, i)}
                  </span>
                  <ItemTools i={i} n={value.length} onMove={onMove} onRemove={onRemove} onDuplicate={onDuplicate} label={itemTitle(item, i)} />
                </summary>
                <div className="adm-item__body">
                  <Node value={item} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} pattern={pattern + "[]"} meta={meta} name={name} />
                </div>
              </details>
            </li>
          ))}
        </ol>
      )}
      <button type="button" className="adm-btn adm-btn--soft adm-btn--sm" onClick={add}>
        <Plus size={14} aria-hidden="true" /> Add {isStrings ? "line" : "item"}
      </button>
    </fieldset>
  );
}

function ObjectField({ value, onChange, pattern, meta, top }) {
  return (
    <div className="adm-fields">
      {Object.keys(value).map((k) => {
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
              <ObjectField value={v} onChange={set} pattern={childPattern} meta={meta} />
            </details>
          );
        }
        if (kind === "array") return <ListField key={k} name={k} value={v} onChange={set} pattern={childPattern} meta={meta} topId={topId} />;
        return (
          <div key={k} id={topId}>
            <Primitive name={k} value={v} onChange={set} pattern={childPattern} meta={meta} />
          </div>
        );
      })}
    </div>
  );
}

function Node({ value, onChange, pattern, meta, name }) {
  const kind = kindOf(value);
  if (kind === "object") return <ObjectField value={value} onChange={onChange} pattern={pattern} meta={meta} />;
  if (kind === "array") return <ListField name={name} value={value} onChange={onChange} pattern={pattern} meta={meta} />;
  return <Primitive name={name} value={value} onChange={onChange} pattern={pattern} meta={meta} />;
}

export default function FieldEditor({ value, onChange, meta }) {
  return <ObjectField value={value || {}} onChange={onChange} pattern="" meta={meta} top />;
}
