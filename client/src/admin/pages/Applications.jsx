import { useEffect, useState } from "react";
import { adminApi, errorMessage, formatDate } from "../adminApi";
import { AdminStackSkeleton, Badge, ErrorNote, PageHead, useToast } from "../ui";

export default function Applications() {
  const { push } = useToast();
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(null);
  const [downloading, setDownloading] = useState(null);
  const [status, setFilterStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [reload, setReload] = useState(0);
  const pageSize = 25;

  useEffect(() => {
    let cancelled = false;
    setError("");
    adminApi
      .applications({ status, q, page, pageSize })
      .then((result) => {
        if (cancelled) return;
        const items = Array.isArray(result) ? result : result.items || [];
        const count = Array.isArray(result) ? items.length : result.total || 0;
        const last = Math.max(1, Math.ceil(count / pageSize));
        if (page > last) {
          setPage(last);
          return;
        }
        setRows(items);
        setTotal(count);
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err, "Couldn't load applications."));
      });
    return () => {
      cancelled = true;
    };
  }, [status, q, page, reload]);

  const changeFilter = (nextStatus, nextQ) => {
    setRows(null);
    setOpen(null);
    setFilterStatus(nextStatus);
    setQ(nextQ);
    setPage(1);
  };

  async function setStatus(row, nextStatus) {
    try {
      const updated = await adminApi.setApplicationStatus(row.id, nextStatus);
      setRows((rs) => (rs || []).map((r) => (r.id === row.id ? updated : r)));
      if (status !== "all" && updated.status !== status) setReload((n) => n + 1);
    } catch (err) {
      push(errorMessage(err), "error");
    }
  }

  async function expand(row) {
    setOpen(open === row.id ? null : row.id);
    if (row.status === "unread") setStatus(row, "read");
  }

  async function remove(row) {
    if (!window.confirm("Delete " + row.fullName + "'s application and its CV permanently?")) return;
    try {
      await adminApi.deleteApplication(row.id);
      setRows((rs) => (rs || []).filter((r) => r.id !== row.id));
      setReload((n) => n + 1);
      push("Application deleted.");
    } catch (err) {
      push(errorMessage(err), "error");
    }
  }

  async function download(row) {
    if (downloading !== null) return;
    setDownloading(row.id);
    try {
      const result = await adminApi.downloadResume(row.id);
      const link = document.createElement("a");
      let objectUrl = null;
      if (result.url) {
        link.href = result.url;
        link.rel = "noopener noreferrer";
      } else {
        objectUrl = URL.createObjectURL(result.blob);
        link.href = objectUrl;
        link.download = row.resumeName || "cv";
      }
      document.body.appendChild(link);
      link.click();
      link.remove();
      if (objectUrl) window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (err) {
      push(errorMessage(err, "Couldn't download this CV."), "error");
    } finally {
      setDownloading(null);
    }
  }

  const pages = Math.max(1, Math.ceil(total / pageSize));
  const filtered = status !== "all" || Boolean(q);

  return (
    <>
      <PageHead title="Applications" sub="CVs sent through the Career page." />
      <div className="adm-toolbar">
        <div className="adm-tabs" role="tablist" aria-label="Filter by status">
          {[["all", "All"], ["unread", "Unread"], ["read", "Read"]].map(([value, label]) => (
            <button key={value} type="button" role="tab" aria-selected={status === value} className={"adm-tab" + (status === value ? " is-active" : "")} onClick={() => changeFilter(value, q)}>
              {label}
            </button>
          ))}
        </div>
        <form
          className="adm-search"
          onSubmit={(e) => {
            e.preventDefault();
            changeFilter(status, search.trim());
          }}
        >
          <input className="adm-input" type="search" placeholder="Search name, email or position" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search applications" maxLength={100} />
          <button className="adm-btn adm-btn--ghost" type="submit">Search</button>
        </form>
      </div>
      {error ? (
        <ErrorNote onRetry={() => setReload((n) => n + 1)}>{error}</ErrorNote>
      ) : !rows ? (
        <AdminStackSkeleton rows={5} />
      ) : rows.length === 0 ? (
        <div className="adm-card">
          <p className="adm-muted">{filtered ? "No applications match." : "No applications yet."}</p>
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
                      <button type="button" className="adm-btn adm-btn--primary adm-btn--sm" disabled={downloading !== null} onClick={() => download(r)}>
                        {downloading === r.id ? "Downloading CV…" : `Download CV (${r.resumeName || "file"})`}
                      </button>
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
      {!error && rows && pages > 1 && (
        <div className="adm-pager">
          <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" disabled={page <= 1} onClick={() => { setRows(null); setOpen(null); setPage((p) => p - 1); }}>
            Previous
          </button>
          <span className="adm-muted">Page {page} of {pages} · {total} total</span>
          <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" disabled={page >= pages} onClick={() => { setRows(null); setOpen(null); setPage((p) => p + 1); }}>
            Next
          </button>
        </div>
      )}
    </>
  );
}
