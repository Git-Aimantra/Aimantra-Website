import { useEffect, useState } from "react";
import { adminApi, errorMessage, formatDate } from "../adminApi";
import { AdminStackSkeleton, Badge, ErrorNote, PageHead, useToast } from "../ui";

export default function Applications() {
  const { push } = useToast();
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(null);

  useEffect(() => {
    adminApi
      .applications()
      .then(setRows)
      .catch((err) => setError(errorMessage(err, "Couldn't load applications.")));
  }, []);

  async function setStatus(row, status) {
    try {
      const updated = await adminApi.setApplicationStatus(row.id, status);
      setRows((rs) => rs.map((r) => (r.id === row.id ? updated : r)));
    } catch (err) {
      push(errorMessage(err), "error");
    }
  }

  async function expand(row) {
    setOpen(open === row.id ? null : row.id);
    if (row.status === "unread") setStatus(row, "read");
  }

  async function remove(row) {
    if (!window.confirm("Delete " + row.fullName + "'s application permanently?")) return;
    try {
      await adminApi.deleteApplication(row.id);
      setRows((rs) => rs.filter((r) => r.id !== row.id));
      push("Application deleted.");
    } catch (err) {
      push(errorMessage(err), "error");
    }
  }

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!rows) return <AdminStackSkeleton rows={5} />;

  return (
    <>
      <PageHead title="Applications" sub="CVs sent through the Career page." />
      {rows.length === 0 ? (
        <div className="adm-card">
          <p className="adm-muted">No applications yet.</p>
        </div>
      ) : (
        <ul className="adm-stack">
          {rows.map((r) => (
            <li key={r.id} className="adm-card adm-app">
              <button type="button" className="adm-app__head" aria-expanded={open === r.id} onClick={() => expand(r)}>
                <span>
                  {r.status === "unread" && <span className="adm-dot" aria-label="Unread" />}
                  <b>{r.fullName}</b> <span className="adm-muted">{r.position || "General application"}</span>
                </span>
                <span className="adm-muted adm-nowrap">{formatDate(r.createdAt)}</span>
              </button>
              {open === r.id && (
                <div className="adm-app__body">
                  <dl className="adm-dl">
                    <dt>Email</dt>
                    <dd>{r.email}</dd>
                    <dt>Phone</dt>
                    <dd>{r.phone}</dd>
                    <dt>Experience</dt>
                    <dd>{r.experience || "—"}</dd>
                    {r.portfolioUrl && (
                      <>
                        <dt>Portfolio</dt>
                        <dd className="adm-break">{r.portfolioUrl}</dd>
                      </>
                    )}
                    <dt>Status</dt>
                    <dd>{r.status === "unread" ? <Badge kind="warn">Unread</Badge> : <Badge kind="ok">Read</Badge>}</dd>
                  </dl>
                  {r.introduction && <p className="adm-message">{r.introduction}</p>}
                  <div className="adm-row">
                    {r.resumeKey && (
                      <a className="adm-btn adm-btn--primary adm-btn--sm" href={adminApi.resumeUrl(r.id)} target="_blank" rel="noopener noreferrer">
                        Download CV ({r.resumeName || "file"})
                      </a>
                    )}
                    <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => setStatus(r, r.status === "read" ? "unread" : "read")}>
                      Mark as {r.status === "read" ? "unread" : "read"}
                    </button>
                    <button type="button" className="adm-btn adm-btn--danger adm-btn--sm" onClick={() => remove(r)}>
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
