import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { adminApi, errorMessage, formatDate } from "../adminApi";
import { ErrorNote, PageHead, Spinner, useToast } from "../ui";
import FieldEditor from "../editor/FieldEditor";
import { sectionInfo } from "../editor/sectionMeta";

const clone = (v) => JSON.parse(JSON.stringify(v));

export default function ContentEditor() {
  const { key } = useParams();
  const info = sectionInfo(key);
  const { push } = useToast();
  const [saved, setSaved] = useState(null);
  const [draft, setDraft] = useState(null);
  const [defaults, setDefaults] = useState(null);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState("form");
  const [jsonText, setJsonText] = useState("");
  const [jsonError, setJsonError] = useState("");
  const [problems, setProblems] = useState([]);

  useEffect(() => {
    setSaved(null);
    setDraft(null);
    setError("");
    setMode("form");
    adminApi
      .section(key)
      .then((d) => {
        setSaved(d.data);
        setDraft(clone(d.data));
        setDefaults(d.defaults);
        setUpdatedAt(d.updatedAt);
      })
      .catch((err) => setError(errorMessage(err, "Couldn't load this section.")));
  }, [key]);

  const dirty = useMemo(() => {
    if (!saved) return false;
    if (mode === "json") return jsonText !== JSON.stringify(saved, null, 2);
    return JSON.stringify(draft) !== JSON.stringify(saved);
  }, [saved, draft, mode, jsonText]);

  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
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

  async function save() {
    let value;
    try {
      value = current();
    } catch (e) {
      setJsonError("Invalid JSON: " + e.message);
      return;
    }
    setBusy(true);
    setProblems([]);
    try {
      const d = await adminApi.saveSection(key, value);
      setSaved(d.data);
      setDraft(clone(d.data));
      if (mode === "json") setJsonText(JSON.stringify(d.data, null, 2));
      setUpdatedAt(d.updatedAt);
      push(info.label + " saved. The site updates within a minute.");
    } catch (err) {
      const data = err.response && err.response.status === 400 ? err.response.data : null;
      if (data && typeof data === "object") {
        setProblems(Object.entries(data).map(([k, v]) => (k === "detail" ? "" : k + ": ") + (Array.isArray(v) ? v.join(" ") : v)));
      }
      push(errorMessage(err, "Couldn't save."), "error");
    }
    setBusy(false);
  }

  function discard() {
    if (!window.confirm("Discard your unsaved changes?")) return;
    setDraft(clone(saved));
    setJsonText(JSON.stringify(saved, null, 2));
    setJsonError("");
  }

  function restoreDefaults() {
    if (!window.confirm("Replace this section with the original website content? Nothing is saved until you press Save.")) return;
    setDraft(clone(defaults));
    setJsonText(JSON.stringify(defaults, null, 2));
    setMode("form");
  }

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!draft) return <Spinner />;

  return (
    <>
      <PageHead title={info.label} sub={info.description}>
        <Link className="adm-btn adm-btn--ghost adm-btn--sm" to="/admin/content">
          ← All sections
        </Link>
        <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={switchMode}>
          {mode === "form" ? "Edit as JSON" : "Back to form"}
        </button>
        <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={restoreDefaults} disabled={!defaults}>
          Restore original
        </button>
      </PageHead>
      <p className="adm-muted adm-small">{updatedAt ? "Last saved " + formatDate(updatedAt) : "Not saved yet: the site shows the original content."}</p>
      {info.notes && (
        <div className="adm-card adm-notice">
          <p>{info.notes}</p>
        </div>
      )}
      {problems.length > 0 && (
        <div className="adm-card adm-notice adm-notice--error" role="alert">
          <p>
            <b>Not saved.</b>
          </p>
          <ul>
            {problems.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="adm-card adm-editor">
        {mode === "form" ? (
          <FieldEditor value={draft} onChange={setDraft} meta={info} />
        ) : (
          <>
            <textarea className="adm-input adm-json" spellCheck={false} value={jsonText} onChange={(e) => setJsonText(e.target.value)} aria-label="Section JSON" />
            <ErrorNote>{jsonError}</ErrorNote>
          </>
        )}
      </div>
      <div className={"adm-savebar" + (dirty ? " is-dirty" : "")}>
        <span>{dirty ? "You have unsaved changes." : "All changes saved."}</span>
        <div className="adm-row">
          <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={discard} disabled={!dirty || busy}>
            Discard
          </button>
          <button type="button" className="adm-btn adm-btn--primary" onClick={save} disabled={!dirty || busy}>
            {busy ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
    </>
  );
}
