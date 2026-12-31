import { useEffect, useRef, useState } from "react";
import { adminApi, errorMessage, fieldErrors } from "../adminApi";
import { AdminMailSkeleton, Badge, ErrorNote, PageHead, useToast } from "../ui";

const PLACEHOLDERS = ["{{name}}", "{{firstName}}", "{{email}}", "{{company}}", "{{phone}}", "{{message}}", "{{siteEmail}}", "{{sitePhone}}"];

export default function MailSettings() {
  const { push } = useToast();
  const [form, setForm] = useState(null);
  const [status, setStatus] = useState(null);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(null);
  const [tab, setTab] = useState("autoReply");
  const [previewSource, setPreviewSource] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");
  const [previewEnabled, setPreviewEnabled] = useState(false);
  const previewRequest = useRef(0);
  const saving = useRef(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setError("");
    adminApi
      .mailSettings()
      .then((d) => {
        if (cancelled) return;
        setForm(d.templates);
        setStatus(d.status);
      })
      .catch((err) => !cancelled && setError(errorMessage(err, "Couldn't load the mail settings.")));
    return () => {
      cancelled = true;
    };
  }, [reload]);

  const setReply = (k, v) => setForm((f) => ({ ...f, autoReply: { ...f.autoReply, [k]: v } }));
  const setNotify = (k, v) => setForm((f) => ({ ...f, adminNotify: { ...f.adminNotify, [k]: v } }));

  async function save(e) {
    e.preventDefault();
    if (saving.current) return;
    saving.current = true;
    setBusy(true);
    setErrors({});
    const submitted = form;
    try {
      const d = await adminApi.saveMailSettings(submitted);
      setForm((current) => (current === submitted ? d.templates : current));
      push("Mail templates saved.");
    } catch (err) {
      setErrors(fieldErrors(err));
      push(errorMessage(err, "Couldn't save."), "error");
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  async function renderPreview(source) {
    const request = ++previewRequest.current;
    setPreviewLoading(true);
    setPreviewError("");
    try {
      const result = await adminApi.previewMail(source);
      if (request !== previewRequest.current) return;
      setPreview(result);
      setPreviewSource(JSON.stringify(source));
    } catch (err) {
      if (request === previewRequest.current) {
        setPreviewError(errorMessage(err, "Couldn't render the preview."));
      }
    } finally {
      if (request === previewRequest.current) setPreviewLoading(false);
    }
  }

  function showPreview() {
    setPreviewEnabled(true);
    renderPreview(form);
  }

  const previewState = useRef({});
  previewState.current = { previewEnabled, previewSource, renderPreview };

  useEffect(() => {
    const state = previewState.current;
    if (!state.previewEnabled || !form) return undefined;
    // Ignore any preview that was requested for an earlier version of the form.
    previewRequest.current += 1;
    if (JSON.stringify(form) === state.previewSource) {
      setPreviewLoading(false);
      setPreviewError("");
      return undefined;
    }
    const timer = window.setTimeout(() => previewState.current.renderPreview(form), 400);
    return () => window.clearTimeout(timer);
  }, [form]);

  if (error) return <ErrorNote onRetry={() => setReload((n) => n + 1)}>{error}</ErrorNote>;
  if (!form) return <AdminMailSkeleton />;

  return (
    <>
      <PageHead
        title="Mail templates"
        sub="Reply mail sent back to visitors after they contact you, plus the notification that lands in your inbox."
      />
      <div className="adm-card adm-notice">
        <p>
          Mail status:{" "}
          {status.configured ? <Badge kind="ok">Ready ({status.transport})</Badge> : <Badge kind="warn">Not configured</Badge>}{" "}
          {status.from && <span className="adm-muted">Sent from {status.from}.</span>}{" "}
          {status.adminTo ? <span className="adm-muted">Notifications go to {status.adminTo}.</span> : <span className="adm-muted">ADMIN_NOTIFY_EMAIL is not set.</span>}
        </p>
      </div>
      <form className="adm-grid2 adm-grid2--wide" onSubmit={save}>
        <section className="adm-card">
          <fieldset disabled={busy} aria-busy={busy} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
          <h2 className="adm-h2">Reply mail (visitor auto-reply)</h2>
          <label className="adm-check">
            <input type="checkbox" checked={!!form.autoReply.enabled} onChange={(e) => setReply("enabled", e.target.checked)} /> Send an automatic reply when someone submits the contact form
          </label>
          <label className="adm-field">
            <span className="adm-label">Subject</span>
            <input className="adm-input" value={form.autoReply.subject} onChange={(e) => setReply("subject", e.target.value)} />
            {errors["autoReply.subject"] && <span className="adm-error">{errors["autoReply.subject"]}</span>}
          </label>
          <label className="adm-field">
            <span className="adm-label">Heading</span>
            <input className="adm-input" value={form.autoReply.heading} onChange={(e) => setReply("heading", e.target.value)} />
          </label>
          <label className="adm-field">
            <span className="adm-label">Body</span>
            <textarea className="adm-input adm-textarea adm-textarea--tall" value={form.autoReply.body} onChange={(e) => setReply("body", e.target.value)} />
            <span className="adm-hint">Plain text. A blank line starts a new paragraph.</span>
            {errors["autoReply.body"] && <span className="adm-error">{errors["autoReply.body"]}</span>}
          </label>
          <h2 className="adm-h2">Your notification email</h2>
          <label className="adm-field">
            <span className="adm-label">Subject</span>
            <input className="adm-input" value={form.adminNotify.subject} onChange={(e) => setNotify("subject", e.target.value)} />
            {errors["adminNotify.subject"] && <span className="adm-error">{errors["adminNotify.subject"]}</span>}
          </label>
          <p className="adm-hint">
            Placeholders: {PLACEHOLDERS.map((p) => (
              <code key={p}>{p}</code>
            ))}
          </p>
          <div className="adm-row">
            <button className="adm-btn adm-btn--primary" type="submit" disabled={busy}>
              {busy ? "Saving…" : "Save templates"}
            </button>
            <button className="adm-btn adm-btn--ghost" type="button" onClick={showPreview} disabled={previewLoading}>
              {previewLoading ? "Rendering…" : "Preview"}
            </button>
          </div>
          </fieldset>
        </section>
        <section className="adm-card">
          <div className="adm-card__head">
            <h2 className="adm-h2">Preview</h2>
            {preview && (
              <div className="adm-tabs">
                <button type="button" className={"adm-tab" + (tab === "autoReply" ? " is-active" : "")} onClick={() => setTab("autoReply")}>
                  Auto-reply
                </button>
                <button type="button" className={"adm-tab" + (tab === "adminNotify" ? " is-active" : "")} onClick={() => setTab("adminNotify")}>
                  Notification
                </button>
              </div>
            )}
          </div>
          {previewLoading && <p className="adm-muted" role="status">Rendering preview…</p>}
          {previewError && <p className="adm-error" role="alert">{previewError}</p>}
          {preview && previewSource !== JSON.stringify(form) && (
            <p className="adm-hint" role="status">This preview is out of date. The template has changed.</p>
          )}
          {preview ? (
            <>
              <p className="adm-muted">Subject: {preview[tab].subject}</p>
              <iframe className="adm-mail-frame" title="Email preview" sandbox="" srcDoc={preview[tab].html} />
            </>
          ) : (
            <p className="adm-muted">Press Preview to see the emails with sample details.</p>
          )}
        </section>
      </form>
    </>
  );
}
