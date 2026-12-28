import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { adminApi, errorMessage, formatDate } from "../adminApi";
import { AdminTableSkeleton, ErrorNote, MailBadge, PageHead } from "../ui";

const TABS = [
  ["all", "All"],
  ["unread", "Unread"],
  ["read", "Read"],
];

export default function Enquiries() {
  const [params, setParams] = useSearchParams();
  const status = params.get("status") || "all";
  const page = Number(params.get("page") || 1);
  const q = params.get("q") || "";
  const [search, setSearch] = useState(q);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    setSearch(q);
  }, [q]);

  useEffect(() => {
    let cancelled = false;
    setData(null);
    setError("");
    adminApi
      .enquiries({ status, page, q, pageSize: 25 })
      .then((result) => !cancelled && setData(result))
      .catch((err) => !cancelled && setError(errorMessage(err, "Couldn't load enquiries.")));
    return () => {
      cancelled = true;
    };
  }, [status, page, q, reload]);

  const set = (patch) => {
    const next = { status, page: String(page), q, ...patch };
    Object.keys(next).forEach((k) => (!next[k] || (k === "status" && next[k] === "all") || (k === "page" && next[k] === "1")) && delete next[k]);
    setParams(next);
  };

  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <>
      <PageHead title="Enquiries" sub="Everything sent through the contact form." />
      <div className="adm-toolbar">
        <div className="adm-tabs" role="tablist" aria-label="Filter by status">
          {TABS.map(([v, label]) => (
            <button key={v} type="button" role="tab" aria-selected={status === v} className={"adm-tab" + (status === v ? " is-active" : "")} onClick={() => set({ status: v, page: "1" })}>
              {label}
            </button>
          ))}
        </div>
        <form
          className="adm-search"
          onSubmit={(e) => {
            e.preventDefault();
            set({ q: search.trim(), page: "1" });
          }}
        >
          <input className="adm-input" type="search" placeholder="Search name, email, company or message" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search enquiries" />
          <button className="adm-btn adm-btn--ghost" type="submit">
            Search
          </button>
        </form>
      </div>
      <ErrorNote onRetry={() => setReload((n) => n + 1)}>{error}</ErrorNote>
      {!data && !error && <AdminTableSkeleton rows={6} />}
      {data && (
        <div className="adm-card adm-table-wrap">
          {data.items.length === 0 ? (
            <p className="adm-muted">No enquiries match.</p>
          ) : (
            <table className="adm-table">
              <thead>
                <tr>
                  <th scope="col">From</th>
                  <th scope="col">Company</th>
                  <th scope="col">Received</th>
                  <th scope="col">Mail</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((e) => (
                  <tr key={e.id} className={e.status === "unread" ? "is-unread" : ""}>
                    <td>
                      <Link to={"/admin/enquiries/" + e.id} className="adm-table__link">
                        {e.status === "unread" && <span className="adm-dot" aria-label="Unread" />}
                        <b>{e.name}</b>
                        <span className="adm-muted">{e.email}</span>
                      </Link>
                    </td>
                    <td>{e.company || <span className="adm-muted">—</span>}</td>
                    <td className="adm-nowrap">{formatDate(e.createdAt)}</td>
                    <td className="adm-nowrap">
                      <MailBadge label="Admin" status={e.adminMailStatus} /> <MailBadge label="Reply" status={e.replyMailStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {pages > 1 && (
            <div className="adm-pager">
              <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" disabled={page <= 1} onClick={() => set({ page: String(page - 1) })}>
                Previous
              </button>
              <span className="adm-muted">
                Page {page} of {pages} · {data.total} total
              </span>
              <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" disabled={page >= pages} onClick={() => set({ page: String(page + 1) })}>
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
