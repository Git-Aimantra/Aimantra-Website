import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminApi, errorMessage, formatDate } from "../adminApi";
import { AdminDashboardSkeleton, Badge, ErrorNote, MailBadge, PageHead } from "../ui";

function Stat({ label, value, to, tone }) {
  const body = (
    <>
      <span className="adm-stat__value">{value}</span>
      <span className="adm-stat__label">{label}</span>
    </>
  );
  return to ? (
    <Link to={to} className={`adm-card adm-stat${tone ? " adm-stat--" + tone : ""}`}>
      {body}
    </Link>
  ) : (
    <div className="adm-card adm-stat">{body}</div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi
      .dashboard()
      .then(setData)
      .catch((err) => setError(errorMessage(err, "Couldn't load the dashboard.")));
  }, []);

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <AdminDashboardSkeleton />;
  const { enquiries, applications, recent, mail, content, storage } = data;

  return (
    <>
      <PageHead title="Dashboard" sub="Enquiries, applications and the state of the site content." />
      <div className="adm-stats">
        <Stat label="Enquiries" value={enquiries.total} to="/admin/enquiries" />
        <Stat label="Unread enquiries" value={enquiries.unread} to="/admin/enquiries?status=unread" tone={enquiries.unread ? "hot" : ""} />
        <Stat label="Last 7 days" value={enquiries.last7Days} to="/admin/enquiries" />
        <Stat label="Applications" value={applications.total + (applications.unread ? " (" + applications.unread + " new)" : "")} to="/admin/applications" />
      </div>

      {(!mail.configured || enquiries.mailFailed > 0) && (
        <div className="adm-card adm-notice">
          {!mail.configured && (
            <p>
              <b>Mail is not configured.</b> Enquiries are saved, but no notification or auto-reply is sent. Set GMAIL_USER,
              GMAIL_APP_PASSWORD and ADMIN_NOTIFY_EMAIL on the server.
            </p>
          )}
          {enquiries.mailFailed > 0 && (
            <p>
              <b>{enquiries.mailFailed}</b> enquir{enquiries.mailFailed === 1 ? "y has" : "ies have"} a failed email. Open the
              enquiry to see the error.
            </p>
          )}
        </div>
      )}

      <div className="adm-grid2">
        <section className="adm-card">
          <div className="adm-card__head">
            <h2 className="adm-h2">Recent enquiries</h2>
            <Link className="adm-link" to="/admin/enquiries">
              See all
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="adm-muted">No enquiries yet.</p>
          ) : (
            <ul className="adm-list">
              {recent.map((e) => (
                <li key={e.id}>
                  <Link to={"/admin/enquiries/" + e.id} className="adm-list__row">
                    <span className="adm-list__main">
                      {e.status === "unread" && <span className="adm-dot" aria-label="Unread" />}
                      <b>{e.name}</b> <span className="adm-muted">{e.email}</span>
                    </span>
                    <span className="adm-list__meta">
                      <MailBadge label="Admin" status={e.adminMailStatus} /> <MailBadge label="Reply" status={e.replyMailStatus} />
                      <span className="adm-muted">{formatDate(e.createdAt)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="adm-card">
          <h2 className="adm-h2">System</h2>
          <dl className="adm-dl">
            <dt>Content sections</dt>
            <dd>
              {content.sections} saved{content.lastUpdated ? ", last change " + formatDate(content.lastUpdated) : ""}
            </dd>
            <dt>Mail</dt>
            <dd>
              {mail.configured ? <Badge kind="ok">Ready ({mail.transport})</Badge> : <Badge kind="warn">Not configured</Badge>}
              {mail.adminTo && <span className="adm-muted"> Notifications go to {mail.adminTo}</span>}
            </dd>
            <dt>Image storage</dt>
            <dd>{storage}</dd>
          </dl>
          <Link className="adm-btn adm-btn--ghost adm-btn--sm" to="/admin/content">
            Edit site content
          </Link>
        </section>
      </div>
    </>
  );
}
