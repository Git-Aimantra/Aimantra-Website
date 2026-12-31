import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { adminApi, errorMessage, formatDate } from "../adminApi";
import { AdminDetailSkeleton, Badge, ErrorNote, MailBadge, PageHead, useToast } from "../ui";

export default function EnquiryDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { push } = useToast();
  const [e, setE] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setError("");
    adminApi
      .enquiry(id)
      .then(async (row) => {
        if (cancelled) return;
        setE(row);
        if (row.status === "unread") {
          try {
            const updated = await adminApi.setEnquiryStatus(row.id, "read");
            if (!cancelled) setE(updated);
          } catch {
            /* stays unread */
          }
        }
      })
      .catch((err) => !cancelled && setError(errorMessage(err, "Couldn't load this enquiry.")));
    return () => {
      cancelled = true;
    };
  }, [id, reload]);

  async function toggle() {
    setBusy(true);
    try {
      const next = e.status === "read" ? "unread" : "read";
      setE(await adminApi.setEnquiryStatus(e.id, next));
      push(next === "read" ? "Marked as read." : "Marked as unread.");
    } catch (err) {
      push(errorMessage(err), "error");
    }
    setBusy(false);
  }

  async function remove() {
    if (!window.confirm("Delete this enquiry permanently?")) return;
    setBusy(true);
    try {
      await adminApi.deleteEnquiry(e.id);
      push("Enquiry deleted.");
      navigate("/admin/enquiries", { replace: true });
    } catch (err) {
      push(errorMessage(err), "error");
      setBusy(false);
    }
  }

  if (error) return <ErrorNote onRetry={() => setReload((n) => n + 1)}>{error}</ErrorNote>;
  if (!e) return <AdminDetailSkeleton />;
  const meta = e.meta || {};

  return (
    <>
      <PageHead title={e.name} sub={"Received " + formatDate(e.createdAt)}>
        <Link className="adm-btn adm-btn--ghost adm-btn--sm" to="/admin/enquiries">
          ← All enquiries
        </Link>
        <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={toggle} disabled={busy}>
          Mark as {e.status === "read" ? "unread" : "read"}
        </button>
        <button type="button" className="adm-btn adm-btn--danger adm-btn--sm" onClick={remove} disabled={busy}>
          Delete
        </button>
      </PageHead>
      <div className="adm-grid2 adm-grid2--wide">
        <section className="adm-card">
          <h2 className="adm-h2">Message</h2>
          <p className="adm-message">{e.message}</p>
        </section>
        <section className="adm-card">
          <h2 className="adm-h2">Details</h2>
          <dl className="adm-dl">
            <dt>Status</dt>
            <dd>{e.status === "unread" ? <Badge kind="warn">Unread</Badge> : <Badge kind="ok">Read</Badge>}</dd>
            <dt>Email</dt>
            <dd>{e.email}</dd>
            {e.company && (
              <>
                <dt>Company</dt>
                <dd>{e.company}</dd>
              </>
            )}
            {e.phone && (
              <>
                <dt>Phone</dt>
                <dd>{e.phone}</dd>
              </>
            )}
            <dt>Form</dt>
            <dd>{e.type}</dd>
            <dt>Emails</dt>
            <dd>
              <MailBadge label="Admin notification" status={e.adminMailStatus} /> <MailBadge label="Auto-reply" status={e.replyMailStatus} />
              {e.mailError && (
                <span className={"adm-error--inline " + (e.adminMailStatus === "failed" || e.replyMailStatus === "failed" ? "adm-error" : "adm-muted")}>
                  {e.mailError}
                </span>
              )}
            </dd>
            {meta.referer && (
              <>
                <dt>Page</dt>
                <dd className="adm-break">{meta.referer}</dd>
              </>
            )}
            {(meta.ua || meta.userAgent) && (
              <>
                <dt>Browser</dt>
                <dd className="adm-muted adm-break">{(meta.ua || meta.userAgent)}</dd>
              </>
            )}
          </dl>
        </section>
      </div>
    </>
  );
}
