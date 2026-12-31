import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Braces, ChevronRight, ExternalLink, History, RotateCcw } from "lucide-react";
import { adminApi, errorMessage, formatDate } from "../adminApi";
import { AdminEditorSkeleton, AdminListSkeleton, ErrorNote, SaveStatus, useToast } from "../ui";
import FieldEditor, { human } from "../editor/FieldEditor";
import { sectionInfo } from "../editor/sectionMeta";
import { notifyContentSaved } from "../../data/content";
import { ensureVisible } from "../../data/visibility";

const prepare = (value, sectionKey) => {
  const next = ensureVisible(value, sectionKey);
  // Older saved hero content has no New Year settings; show the defaults in the editor.
  if (sectionKey === "hero" && next && typeof next === "object" && !Array.isArray(next) && (next.newYear === undefined || next.newYear === null)) {
    return { ...next, newYear: { enabled: true, label: "Countdown to 2027" } };
  }
  return next;
};

const clone = (v) => JSON.parse(JSON.stringify(v));
const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);

/**
 * The database (Postgres jsonb) stores object keys in its own order, so after a
 * save the fields would jump around. Put them back in the site's original order.
 */
function orderLike(value, ref) {
  if (Array.isArray(value)) {
    const refs = Array.isArray(ref) ? ref : [];
    return value.map((v, i) => orderLike(v, refs[i] !== undefined ? refs[i] : refs[0]));
  }
  if (!isObj(value)) return value;
  const r = isObj(ref) ? ref : {};
  const keys = [...Object.keys(r).filter((k) => k in value), ...Object.keys(value).filter((k) => !(k in r))];
  const out = {};
  keys.forEach((k) => {
    out[k] = orderLike(value[k], r[k]);
  });
  return out;
}
const siteUrl = (path) => (process.env.PUBLIC_URL || "") + (path || "/");

function HistoryMenu({ sectionKey, onLoad }) {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    setRows(null);
    setError("");
    adminApi
      .revisions(sectionKey)
      .then(setRows)
      .catch((err) => setError(errorMessage(err, "Couldn't load previous versions.")));
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open, sectionKey]);
  return (
    <div className="adm-menu-wrap" ref={ref}>
      <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <History size={14} aria-hidden="true" /> Previous versions
      </button>
      {open && (
        <div className="adm-pop" role="menu">
          <p className="adm-pop__title">Version history</p>
          <p className="adm-hint">Click any earlier save to load it into the form so you can inspect it. Nothing changes on the live site until you press “Save changes”.</p>
          {error && <p className="adm-error">{error}</p>}
          {!rows && !error && <AdminListSkeleton rows={4} />}
          {rows && !rows.length && <p className="adm-muted adm-small">No earlier versions yet. One is kept each time you save.</p>}
          {rows && rows.length > 0 && (
            <ul className="adm-pop__list">
              {rows.map((r, idx) => (
                <li key={r.id}>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpen(false);
                      onLoad(r);
                    }}
                  >
                    <span>{formatDate(r.createdAt)}</span>
                    {idx === 0 && <span className="adm-pill">Latest backup</span>}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default function ContentEditor() {
  const { key } = useParams();
  const info = sectionInfo(key);
  const { push } = useToast();
  const [saved, setSaved] = useState(null);
  const [draft, setDraft] = useState(null);
  const [defaults, setDefaults] = useState(null);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [busy, setBusy] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [mode, setMode] = useState("form");
  const [jsonText, setJsonText] = useState("");
  const [jsonError, setJsonError] = useState("");
  const [problems, setProblems] = useState([]);
  const version = useRef(undefined);
  const saving = useRef(false);
  const activeKey = useRef(key);
  activeKey.current = key;

  useEffect(() => {
    let cancelled = false;
    setSaved(null);
    setDraft(null);
    setError("");
    setMode("form");
    setProblems([]);
    setJsonError("");
    setJustSaved(false);
    version.current = undefined;
    adminApi
      .section(key)
      .then((d) => {
        if (cancelled) return;
        const data = prepare(orderLike(d.data, d.defaults), key);
        setSaved(data);
        setDraft(clone(data));
        setDefaults(prepare(d.defaults, key));
        setUpdatedAt(d.edited ? d.updatedAt : null);
        version.current = d.updatedAt || null;
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err, "Couldn't load this section."));
      });
    return () => {
      cancelled = true;
    };
  }, [key, reload]);

  const dirty = useMemo(() => {
    if (!saved) return false;
    if (mode === "json") return jsonText !== JSON.stringify(saved, null, 2);
    return JSON.stringify(draft) !== JSON.stringify(saved);
  }, [saved, draft, mode, jsonText]);

  useEffect(() => {
    if (dirty) setJustSaved(false);
    if (!dirty) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    const confirmLeave = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target.closest && e.target.closest("a[href]");
      if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      if (!window.confirm("Leave this section and discard your unsaved changes?")) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", confirmLeave, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", confirmLeave, true);
    };
  }, [dirty]);

  const current = useCallback(() => {
    if (mode !== "json") return draft;
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("The section must be a JSON object.");
    return parsed;
  }, [mode, draft, jsonText]);

  function switchMode() {
    if (mode === "form") {
      setJsonText(JSON.stringify(draft, null, 2));
      setJsonError("");
      setMode("json");
      return;
    }
    try {
      setDraft(current());
      setJsonError("");
      setMode("form");
    } catch (e) {
      setJsonError("Fix the JSON first: " + e.message);
    }
  }

  const save = useCallback(async () => {
    if (saving.current) return;
    let value;
    try {
      value = current();
    } catch (e) {
      setJsonError("Invalid JSON: " + e.message);
      return;
    }
    saving.current = true;
    setBusy(true);
    setProblems([]);
    try {
      const d = await adminApi.saveSection(key, value, version.current);
      notifyContentSaved();
      if (activeKey.current === key) {
        const data = prepare(orderLike(d.data, defaults || value), key);
        setSaved(data);
        setDraft(clone(data));
        if (mode === "json") setJsonText(JSON.stringify(data, null, 2));
        setUpdatedAt(d.updatedAt);
        version.current = d.updatedAt || null;
        setJustSaved(true);
      }
      push(info.label + " saved. The live site now has this change.");
    } catch (err) {
      const status = err.response && err.response.status;
      const data = status === 400 || status === 409 ? err.response.data : null;
      if (activeKey.current === key && data && typeof data === "object") {
        setProblems(Object.entries(data).flatMap(([k, v]) => (Array.isArray(v) ? v : [v]).map((x) => String(x))));
      }
      push(errorMessage(err, "Couldn't save."), "error");
    }
    saving.current = false;
    setBusy(false);
  }, [current, key, mode, push, info.label, defaults]);

  // Ctrl+S / Cmd+S saves.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (dirty && !busy) save();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dirty, busy, save]);

  function discard() {
    if (!window.confirm("Discard your unsaved changes?")) return;
    setDraft(clone(saved));
    setJsonText(JSON.stringify(saved, null, 2));
    setJsonError("");
    setProblems([]);
  }

  function restoreDefaults() {
    if (!window.confirm("Load the original website content into the form? Nothing changes on the site until you press Save.")) return;
    const original = prepare(clone(defaults), key);
    setDraft(original);
    setJsonText(JSON.stringify(original, null, 2));
    setMode("form");
    push("Original content loaded into the form. Press “Save changes” to publish it, or Discard to cancel.");
  }

  async function loadRevision(r) {
    if (busy) return;
    if (dirty && !window.confirm("Replace your unsaved changes with the version from " + formatDate(r.createdAt) + "?")) return;
    try {
      const d = await adminApi.revision(key, r.id);
      if (activeKey.current !== key || saving.current) return;
      const data = prepare(orderLike(d.data, defaults), key);
      setDraft(clone(data));
      setJsonText(JSON.stringify(data, null, 2));
      setMode("form");
      push("Version from " + formatDate(r.createdAt) + " loaded. Press “Save changes” to make it live.");
    } catch (err) {
      push(errorMessage(err, "Couldn't load that version."), "error");
    }
  }

  if (error) return <ErrorNote onRetry={() => setReload((n) => n + 1)}>{error}</ErrorNote>;
  if (!draft) return <AdminEditorSkeleton />;

  const status = busy ? "saving" : dirty ? "dirty" : justSaved ? "saved" : "clean";
  const topKeys = draft && typeof draft === "object" ? Object.keys(draft).filter((k) => k !== "visible") : [];
  const shown = draft.visible !== false;

  function setShown(next) {
    const apply = (value) => prepare({ ...value, visible: next }, key);
    if (mode === "json") {
      try {
        const parsed = apply(current());
        setDraft(parsed);
        setJsonText(JSON.stringify(parsed, null, 2));
        setJsonError("");
      } catch (e) {
        setJsonError("Fix the JSON first: " + e.message);
      }
      return;
    }
    setDraft((prev) => apply(prev));
  }

  return (
    <div className="adm-editor-page">
      <nav className="adm-crumbs" aria-label="Breadcrumb">
        <Link to="/admin/content">Website content</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span>{info.group}</span>
        <ChevronRight size={14} aria-hidden="true" />
        <span>{info.label}</span>
      </nav>
      <header className="adm-head adm-head--editor">
        <div>
          <h1 className="adm-h1">{info.label}</h1>
          {info.description && <p className="adm-sub">{info.description}</p>}
          <p className="adm-meta">
            <SaveStatus status={status} />
            <span className="adm-muted adm-small">
              {updatedAt ? "Last saved " + formatDate(updatedAt) : "Using original website content"}
            </span>
            {info.viewPath && (
              <span className="adm-pill">Page: {info.viewPath}</span>
            )}
          </p>
          <div className={"adm-showbar" + (shown ? "" : " is-hidden")}>
            <label className="adm-switch">
              <input type="checkbox" role="switch" checked={shown} onChange={(e) => setShown(e.target.checked)} disabled={busy} />
              <span className="adm-switch__track" aria-hidden="true" />
              <span className="adm-switch__label">Show this section</span>
            </label>
            <p className="adm-hint">
              {shown
                ? "Turn this off and save to hide the section on the website. The content stays saved in the admin."
                : "This section is hidden on the website. Turn Show on and save to publish it again."}
            </p>
          </div>
        </div>
        <div className="adm-head__actions">
          <a className="adm-btn adm-btn--ghost adm-btn--sm" href={siteUrl(info.viewPath)} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={14} aria-hidden="true" /> View on site
          </a>
          <HistoryMenu sectionKey={key} onLoad={loadRevision} />
          <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={restoreDefaults} disabled={!defaults || busy}>
            <RotateCcw size={14} aria-hidden="true" /> Reset to original
          </button>
          <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={switchMode} disabled={busy} title="For advanced users">
            <Braces size={14} aria-hidden="true" /> {mode === "form" ? "Advanced (JSON)" : "Back to form"}
          </button>
        </div>
      </header>

      {info.notes && (
        <div className="adm-tip" role="note">
          <span className="adm-tip__icon" aria-hidden="true">i</span>
          <p>{info.notes}</p>
        </div>
      )}
      {problems.length > 0 && (
        <div className="adm-card adm-notice adm-notice--error" role="alert">
          <p>
            <b>Not saved.</b> Please fix:
          </p>
          <ul>
            {problems.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      )}

      {mode === "form" && topKeys.length > 3 && (
        <nav className="adm-outline" aria-label="Jump to a part of this section">
          {topKeys.map((k) => (
            <a key={k} href={"#fld-" + k} onClick={(e) => {
              e.preventDefault();
              const el = document.getElementById("fld-" + k);
              if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
            }}>
              {(info.fields[k] && info.fields[k].label) || human(k)}
            </a>
          ))}
        </nav>
      )}

      <div className="adm-card adm-editor">
        <fieldset disabled={busy} aria-busy={busy} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
        {mode === "form" ? (
          <FieldEditor value={draft} onChange={setDraft} meta={info} sectionKey={key} defaults={defaults} />
        ) : (
          <>
            <p className="adm-hint adm-hint--block">Advanced: the raw content of this section. Keep the same structure; the server refuses changes that would break the site.</p>
            <textarea className="adm-input adm-json" spellCheck={false} value={jsonText} onChange={(e) => setJsonText(e.target.value)} aria-label="Section JSON" />
            <ErrorNote>{jsonError}</ErrorNote>
          </>
        )}
        </fieldset>
      </div>

      <div className={"adm-savebar is-" + status} role="region" aria-label="Save changes">
        <span className="adm-savebar__msg">
          <SaveStatus status={status} />
          <span className="adm-savebar__help">
            {dirty
              ? "You have unsaved edits. Press “Save changes” (or Ctrl+S) to publish them."
              : justSaved
              ? "Saved — your updates are live on the website."
              : "Edit any field above; nothing goes live until you press Save."}
          </span>
        </span>
        <div className="adm-row">
          <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={discard} disabled={!dirty || busy}>
            Discard
          </button>
          <button type="button" className="adm-btn adm-btn--primary" onClick={save} disabled={!dirty || busy}>
            {busy ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
