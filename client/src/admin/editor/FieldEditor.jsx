import { useRef, useState } from "react";
import { adminApi, errorMessage } from "../adminApi";
import { useToast } from "../ui";

/*
 * Recursive form for a section's JSON. Text, numbers, switches, images,
 * lists of text and lists of items (add / remove / reorder) are rendered
 * from the data itself; sectionMeta adds labels, selects and templates.
 */

const IMAGE_KEYS = /^(image|src|poster|desktop|mobile|previewImage|workflow|posterJpg|posterSmall|posterSmallJpg|posterAvif)$/;
const IMAGE_EXT = /\.(png|jpe?g|webp|avif|gif|svg)(\?.*)?$/i;
const MEDIA_EXT = /\.(mp4|webm|mov)(\?.*)?$/i;
const LONG_KEYS = new Set([
  "text", "summary", "body", "quote", "intro", "a", "line", "bring", "card", "description",
  "aside", "market", "ours", "alt", "mobileAlt", "caption", "overview", "previewAlt", "ctaText", "proof",
]);
const LABELS = {
  t: "Text", c: "Style", q: "Question", a: "Answer", num: "Number", id: "ID", to: "Link", alt: "Image description (alt text)",
  mobileAlt: "Phone image description", ctaTitle: "Call to action title", ctaText: "Call to action text", ctaButton: "Button text",
  eyebrow: "Small label above the heading", aside: "Text beside the heading", mapsUrl: "Maps link",
};

const human = (key) =>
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

function fieldMeta(meta, pattern) {
  const f = meta.fields || {};
  if (f[pattern]) return f[pattern];
  const group = pattern.includes(".") ? pattern.replace(/[^.]+$/, "*") : null;
  return (group && f[group]) || {};
}

const preview = (src) => (/^\//.test(src) ? (process.env.PUBLIC_URL || "") + src : src);

function ImageInput({ id, value, onChange }) {
  const fileRef = useRef(null);
  const [progress, setProgress] = useState(null);
  const { push } = useToast();
  async function upload(file) {
    if (!file) return;
    setProgress(0);
    try {
      const res = await adminApi.upload(file, setProgress);
      onChange(res.url);
      push("Image uploaded. Save the section to publish it.");
    } catch (err) {
      push(errorMessage(err, "Upload failed."), "error");
    }
    setProgress(null);
    if (fileRef.current) fileRef.current.value = "";
  }
  return (
    <div className="adm-image">
      <div className="adm-image__thumb">
        {value && IMAGE_EXT.test(value.split("?")[0]) ? <img src={preview(value)} alt="" /> : value ? <span className="adm-muted">No preview</span> : <span className="adm-muted">No image</span>}
      </div>
      <div className="adm-image__ctl">
        <input id={id} className="adm-input" value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder="/path/in/public or https://…" />
        <div className="adm-row">
          <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => fileRef.current && fileRef.current.click()} disabled={progress !== null}>
            {progress !== null ? "Uploading " + progress + "%" : "Upload image"}
          </button>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" hidden onChange={(e) => upload(e.target.files[0])} />
        </div>
      </div>
    </div>
  );
}

function Primitive({ name, value, onChange, pattern, meta, label }) {
  const m = fieldMeta(meta, pattern);
  const id = "f-" + pattern.replace(/[^a-z0-9]+/gi, "-") + "-" + Math.abs(hash(name));
  const text = label || m.label || human(name);
  const kind = kindOf(value);

  if (m.type === "select") {
    return (
      <label className="adm-field" htmlFor={id}>
        <span className="adm-label">{text}</span>
        <select id={id} className="adm-input" value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
          {m.options.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        {m.hint && <span className="adm-hint">{m.hint}</span>}
      </label>
    );
  }
  if (kind === "boolean") {
    return (
      <label className="adm-check">
        <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} /> {text}
      </label>
    );
  }
  if (kind === "number" || m.type === "number") {
    return (
      <label className="adm-field" htmlFor={id}>
        <span className="adm-label">{text}</span>
        <input id={id} className="adm-input adm-input--short" type="number" step="any" value={value ?? ""} onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))} />
      </label>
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
        <ImageInput id={id} value={str} onChange={onChange} />
        {m.hint && <span className="adm-hint">{m.hint}</span>}
      </div>
    );
  }
  const long = m.type === "textarea" || LONG_KEYS.has(name) || str.length > 90;
  return (
    <label className="adm-field" htmlFor={id}>
      <span className="adm-label">{text}</span>
      {long ? (
        <textarea id={id} className="adm-input adm-textarea" rows={Math.min(10, Math.max(3, Math.ceil(str.length / 90)))} value={str} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input id={id} className="adm-input" type={m.type === "email" ? "email" : "text"} value={str} onChange={(e) => onChange(e.target.value)} />
      )}
      {m.hint && <span className="adm-hint">{m.hint}</span>}
    </label>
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

function ItemTools({ i, n, onMove, onRemove, label }) {
  return (
    <span className="adm-item__tools">
      <button type="button" className="adm-icon-btn" onClick={() => onMove(i, i - 1)} disabled={i === 0} aria-label={"Move " + label + " up"}>
        ↑
      </button>
      <button type="button" className="adm-icon-btn" onClick={() => onMove(i, i + 1)} disabled={i === n - 1} aria-label={"Move " + label + " down"}>
        ↓
      </button>
      <button type="button" className="adm-icon-btn adm-icon-btn--danger" onClick={() => onRemove(i)} aria-label={"Remove " + label}>
        ✕
      </button>
    </span>
  );
}

const itemTitle = (item, i) => {
  if (item && typeof item === "object") {
    for (const k of ["title", "name", "label", "q", "topic", "t", "id", "key"]) if (typeof item[k] === "string" && item[k].trim()) return item[k];
  }
  return "Item " + (i + 1);
};

function ListField({ name, value, onChange, pattern, meta, label }) {
  const m = fieldMeta(meta, pattern);
  const template = (meta.templates || {})[pattern];
  const isStrings = value.length ? value.every((v) => typeof v === "string") : template === undefined || typeof template === "string";
  const text = label || m.label || human(name);
  const [fresh, setFresh] = useState(null);

  const onMove = (from, to) => to >= 0 && to < value.length && onChange(move(value, from, to));
  const onRemove = (i) => {
    const what = isStrings ? "“" + (value[i] || "empty") + "”" : "“" + itemTitle(value[i], i) + "”";
    if (window.confirm("Remove " + what + "?")) onChange(value.filter((_, j) => j !== i));
  };
  const add = () => {
    const item = template !== undefined ? JSON.parse(JSON.stringify(template)) : isStrings ? "" : blankLike(value[0] || {});
    if (item && typeof item === "object" && "id" in item && !item.id) item.id = "new-" + Date.now().toString(36);
    setFresh(item);
    onChange([...value, item]);
  };

  return (
    <fieldset className="adm-list-field">
      <legend className="adm-label">
        {text} <span className="adm-muted">({value.length})</span>
      </legend>
      {m.hint && <p className="adm-hint">{m.hint}</p>}
      {isStrings ? (
        <ul className="adm-strings">
          {value.map((v, i) => (
            <li key={i} className="adm-strings__row">
              <input className="adm-input" value={v} onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))} aria-label={text + " " + (i + 1)} />
              <ItemTools i={i} n={value.length} onMove={onMove} onRemove={onRemove} label={"item " + (i + 1)} />
            </li>
          ))}
        </ul>
      ) : (
        <ol className="adm-items">
          {value.map((item, i) => (
            <li key={uid(item) || i} className="adm-item">
              <details open={item === fresh || value.length <= 2}>
                <summary className="adm-item__head">
                  <span className="adm-item__title">
                    <span className="adm-muted">{String(i + 1).padStart(2, "0")}</span> {itemTitle(item, i)}
                  </span>
                  <ItemTools i={i} n={value.length} onMove={onMove} onRemove={onRemove} label={itemTitle(item, i)} />
                </summary>
                <div className="adm-item__body">
                  <Node value={item} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} pattern={pattern + "[]"} meta={meta} name={name} />
                </div>
              </details>
            </li>
          ))}
        </ol>
      )}
      <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={add}>
        + Add {isStrings ? "line" : "item"}
      </button>
    </fieldset>
  );
}

function ObjectField({ value, onChange, pattern, meta }) {
  return (
    <div className="adm-fields">
      {Object.keys(value).map((k) => {
        const childPattern = pattern ? pattern + "." + k : k;
        const v = value[k];
        const set = (nv) => onChange({ ...value, [k]: nv });
        const kind = kindOf(v);
        if (kind === "object") {
          const m = fieldMeta(meta, childPattern);
          return (
            <fieldset key={k} className="adm-group">
              <legend className="adm-label">{m.label || human(k)}</legend>
              <ObjectField value={v} onChange={set} pattern={childPattern} meta={meta} />
            </fieldset>
          );
        }
        if (kind === "array") return <ListField key={k} name={k} value={v} onChange={set} pattern={childPattern} meta={meta} />;
        return <Primitive key={k} name={k} value={v} onChange={set} pattern={childPattern} meta={meta} />;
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
  return <ObjectField value={value || {}} onChange={onChange} pattern="" meta={meta} />;
}
