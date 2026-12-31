import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BarChart3,
  Briefcase,
  ExternalLink,
  Film,
  FolderKanban,
  Home,
  Inbox,
  Layers,
  Mail,
  UserRound,
  UserRoundCheck,
  CircleHelp,
} from "lucide-react";
import { adminApi, errorMessage, formatDate } from "../adminApi";
import { AdminDashboardSkeleton, Badge, ErrorNote, MailBadge, PageHead } from "../ui";

const QUICK_ACTIONS = [
  { to: "/admin/help", title: "Help", desc: "Ask where to edit a section and jump straight there.", Icon: CircleHelp },
  { to: "/admin/analytics", title: "Analytics", desc: "Visitors, traffic sources, devices, and conversion events.", Icon: BarChart3 },
  { to: "/admin/content/hero", title: "Hero & background video", desc: "Change the homepage background video and the label above the product links.", Icon: Film },
  { to: "/admin/content/homepage", title: "Homepage layout", desc: "Show or hide homepage sections.", Icon: Home },
  { to: "/admin/content/projects", title: "Projects & case studies", desc: "Update project screenshots, descriptions, and reels.", Icon: FolderKanban },
  { to: "/admin/content/servicesOverview", title: "Services", desc: "Edit the homepage service cards and their descriptions.", Icon: Layers },
  { to: "/admin/content/founder", title: "Founder & leadership", desc: "Update founder photo, bio, and quote.", Icon: UserRound },
  { to: "/admin/enquiries", title: "Contact enquiries", desc: "Read messages sent through the Contact form.", Icon: Inbox },
  { to: "/admin/applications", title: "Job applications", desc: "Review CVs and career submissions.", Icon: UserRoundCheck },
  { to: "/admin/mail", title: "Email templates", desc: "Customize admin alerts and visitor auto-replies.", Icon: Mail },
];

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
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setError("");
    adminApi
      .dashboard()
      .then((d) => !cancelled && setData(d))
      .catch((err) => !cancelled && setError(errorMessage(err, "Couldn't load the dashboard.")));
    return () => {
      cancelled = true;
    };
  }, [reload]);

  if (error) return <ErrorNote onRetry={() => setReload((n) => n + 1)}>{error}</ErrorNote>;
  if (!data) return <AdminDashboardSkeleton />;
  const { enquiries, applications, recent, mail, content, storage } = data;

  return (
    <>
      <PageHead title="Dashboard" sub="Manage your website text, images, enquiries, and job applications from one place.">
        <a className="adm-btn adm-btn--ghost adm-btn--sm" href="/" target="_blank" rel="noopener noreferrer">
          <ExternalLink size={14} aria-hidden="true" /> View live site
        </a>
        <Link className="adm-btn adm-btn--primary adm-btn--sm" to="/admin/content">
          <Briefcase size={14} aria-hidden="true" /> Edit website content
        </Link>
      </PageHead>

      <div className="adm-guide" role="region" aria-label="How editing works">
        <div className="adm-guide__step">
          <span className="adm-guide__num">1</span>
          <div>
            <strong>Pick a section</strong>
            <span>Choose any page from the sidebar or Quick actions below.</span>
          </div>
        </div>
        <div className="adm-guide__step">
          <span className="adm-guide__num">2</span>
          <div>
            <strong>Edit text or upload images</strong>
            <span>Drag &amp; drop photos or pick from your uploaded media library.</span>
          </div>
        </div>
        <div className="adm-guide__step">
          <span className="adm-guide__num">3</span>
          <div>
            <strong>Save &amp; publish</strong>
            <span>Changes go live automatically — and every save keeps a backup version you can restore anytime.</span>
          </div>
        </div>
      </div>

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
              <b>Mail is not configured.</b> Enquiries are saved, but no notification or auto-reply is sent.{" "}
              {mail.configurationHelp ||
                (mail.transport === "ses"
                  ? "Set MAIL_FROM_EMAIL, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY and ADMIN_NOTIFY_EMAIL on the server."
                  : "Set GMAIL_USER, GMAIL_APP_PASSWORD and ADMIN_NOTIFY_EMAIL on the server.")}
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

      <section className="adm-section-group">
        <div className="adm-section-group__head">
          <h2 className="adm-h2">Quick actions</h2>
          <p className="adm-hint">Jump straight to the most common website updates.</p>
        </div>
        <div className="adm-quick">
          {QUICK_ACTIONS.map(({ to, title, desc, Icon }) => (
            <Link key={to} to={to} className="adm-card adm-quick__card">
              <span className="adm-tile__icon" aria-hidden="true">
                <Icon size={18} strokeWidth={1.8} />
              </span>
              <span className="adm-quick__body">
                <span className="adm-quick__title">{title}</span>
                <span className="adm-quick__desc">{desc}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <div className="adm-grid2">
        <section className="adm-card">
          <div className="adm-card__head">
            <h2 className="adm-h2">Recent enquiries</h2>
            <Link className="adm-link" to="/admin/enquiries">
              See all
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="adm-muted">No enquiries yet. Messages from the Contact page will appear here.</p>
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
          <h2 className="adm-h2">System status</h2>
          <dl className="adm-dl">
            <dt>Content sections</dt>
            <dd>
              {content.sections} stored sections{content.lastUpdated ? ", last updated " + formatDate(content.lastUpdated) : ""}
            </dd>
            <dt>Email delivery</dt>
            <dd>
              {mail.configured ? <Badge kind="ok">Ready ({mail.transport})</Badge> : <Badge kind="warn">Not configured</Badge>}
              {mail.adminTo && <span className="adm-muted"> Notifications go to {mail.adminTo}</span>}
            </dd>
            <dt>Image storage</dt>
            <dd>{storage}</dd>
          </dl>
          <Link className="adm-btn adm-btn--ghost adm-btn--sm" to="/admin/content">
            Browse all content sections
          </Link>
        </section>
      </div>
    </>
  );
}
