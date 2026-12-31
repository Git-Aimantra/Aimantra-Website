import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  BarChart3,
  ExternalLink,
  Mail,
  MousePointerClick,
  Phone,
  RefreshCw,
  Smartphone,
  Users,
} from "lucide-react";
import { adminApi, errorMessage, formatDate } from "../adminApi";
import { ErrorNote, PageHead, Spinner } from "../ui";

const PRESETS = [
  { id: "today", label: "Today" },
  { id: "last_7_days", label: "Last 7 days" },
  { id: "last_30_days", label: "Last 30 days" },
  { id: "last_90_days", label: "Last 90 days" },
  { id: "custom", label: "Custom" },
];

function pctChange(current, previous) {
  const c = Number(current) || 0;
  const p = Number(previous) || 0;
  if (p === 0) return c === 0 ? 0 : 100;
  return Math.round(((c - p) / p) * 1000) / 10;
}

function formatDuration(seconds) {
  const s = Math.max(0, Math.round(Number(seconds) || 0));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  if (m < 60) return `${m}m ${r}s`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}m`;
}

function Delta({ current, previous, suffix = "%" }) {
  const d = pctChange(current, previous);
  const up = d > 0;
  const flat = d === 0;
  return (
    <span className={"anx-delta" + (flat ? " is-flat" : up ? " is-up" : " is-down")}>
      {flat ? "—" : `${up ? "+" : ""}${d}${suffix}`}
      <em> vs prior</em>
    </span>
  );
}

function StatCard({ label, value, previous, format = (v) => v, icon: Icon }) {
  return (
    <div className="adm-card adm-stat anx-stat">
      <div className="anx-stat__top">
        {Icon ? <Icon size={16} strokeWidth={1.8} aria-hidden="true" /> : null}
        <span className="adm-stat__label">{label}</span>
      </div>
      <span className="adm-stat__value">{format(value)}</span>
      {previous != null && <Delta current={value} previous={previous} />}
    </div>
  );
}

function BarList({ items, valueKey = "value", labelKey = "name", maxItems = 8 }) {
  const rows = (items || []).slice(0, maxItems);
  const max = Math.max(1, ...rows.map((r) => Number(r[valueKey]) || 0));
  if (!rows.length) return <p className="adm-muted">No data for this period.</p>;
  return (
    <ul className="anx-bars">
      {rows.map((r) => {
        const v = Number(r[valueKey]) || 0;
        return (
          <li key={String(r[labelKey]) + v}>
            <div className="anx-bars__label">
              <span title={r[labelKey]}>{r[labelKey] || "(not set)"}</span>
              <b>{v.toLocaleString("en-IN")}</b>
            </div>
            <div className="anx-bars__track" aria-hidden="true">
              <span style={{ width: `${Math.max(2, (v / max) * 100)}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Sparkline({ points }) {
  const vals = (points || []).map((p) => Number(p.sessions) || 0);
  if (vals.length < 2) return <p className="adm-muted">Not enough daily points yet.</p>;
  const w = 560;
  const h = 120;
  const max = Math.max(1, ...vals);
  const step = w / (vals.length - 1);
  const d = vals
    .map((v, i) => {
      const x = i * step;
      const y = h - (v / max) * (h - 8) - 4;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg className="anx-spark" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Sessions over time">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export default function Analytics() {
  const [preset, setPreset] = useState("last_30_days");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const requestRef = useRef(null);

  const cancelRequest = useCallback(() => {
    if (requestRef.current) {
      requestRef.current.abort();
      requestRef.current = null;
    }
  }, []);

  const load = useCallback((fresh = false) => {
    cancelRequest();
    setLoading(true);
    setError("");
    const params = { preset };
    if (fresh === true) params.fresh = 1;
    if (preset === "custom") {
      if (!customStart || !customEnd) {
        setLoading(false);
        setData(null);
        setError("Choose a start and end date for the custom range.");
        return;
      }
      params.start = customStart;
      params.end = customEnd;
    }
    const controller = new AbortController();
    requestRef.current = controller;
    const current = () => requestRef.current === controller;
    adminApi
      .analyticsOverview(params, controller.signal)
      .then((result) => {
        if (current()) setData(result);
      })
      .catch((err) => {
        if (!current()) return;
        setData(null);
        setError(errorMessage(err, "Couldn't load analytics."));
      })
      .finally(() => {
        if (current()) {
          requestRef.current = null;
          setLoading(false);
        }
      });
  }, [preset, customStart, customEnd, cancelRequest]);

  useEffect(() => {
    if (preset === "custom" && (!customStart || !customEnd)) {
      setLoading(false);
      setData(null);
      setError("");
      return undefined;
    }
    load();
    return cancelRequest;
  }, [load, preset, customStart, customEnd, cancelRequest]);

  const totals = data?.totals;
  const prev = data?.previousTotals;
  const events = data?.events || {};
  const prevEvents = data?.previousEvents || {};
  const leads = data?.leads || {};

  const eventRows = useMemo(
    () => [
      { label: "Contact form submissions (CRM)", value: leads.contactSubmissions, previous: leads.previousContactSubmissions },
      { label: "Job applications (CRM)", value: leads.jobApplications, previous: leads.previousJobApplications },
      { label: "generate_lead (GA4)", value: events.generate_lead, previous: prevEvents.generate_lead },
      { label: "WhatsApp clicks", value: events.whatsapp_click, previous: prevEvents.whatsapp_click },
      { label: "Phone clicks", value: events.phone_click, previous: prevEvents.phone_click },
      { label: "Email clicks", value: events.email_click, previous: prevEvents.email_click },
      { label: "CTA clicks", value: events.cta_click, previous: prevEvents.cta_click },
      { label: "Contact form started", value: events.contact_form_start, previous: prevEvents.contact_form_start },
      { label: "Project views", value: events.project_view, previous: prevEvents.project_view },
      { label: "Service views", value: events.service_view, previous: prevEvents.service_view },
    ],
    [events, prevEvents, leads]
  );

  return (
    <>
      <PageHead
        title="Analytics"
        sub="Live traffic from Google Analytics 4, plus CRM leads from your contact and career forms. Session recordings live in Microsoft Clarity."
      >
        <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => load(true)} disabled={loading}>
          <RefreshCw size={14} aria-hidden="true" /> Refresh
        </button>
        {data?.clarity?.dashboardUrl ? (
          <a className="adm-btn adm-btn--ghost adm-btn--sm" href={data.clarity.dashboardUrl} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={14} aria-hidden="true" /> Open Clarity
          </a>
        ) : null}
      </PageHead>

      <div className="anx-filters" role="group" aria-label="Date range">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={"adm-btn adm-btn--sm" + (preset === p.id ? " adm-btn--primary" : " adm-btn--ghost")}
            onClick={() => setPreset(p.id)}
          >
            {p.label}
          </button>
        ))}
        {preset === "custom" && (
          <div className="anx-custom">
            <label>
              From
              <input type="date" value={customStart} onChange={(e) => setCustomStart(e.target.value)} />
            </label>
            <label>
              To
              <input type="date" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} />
            </label>
          </div>
        )}
      </div>

      {error && (
        <ErrorNote onRetry={preset === "custom" && (!customStart || !customEnd) ? undefined : load}>{error}</ErrorNote>
      )}
      {loading && !data && <Spinner label="Loading analytics" />}

      {data && (
        <>
          {!data.configured && (
            <div className="adm-card anx-setup" role="status">
              <h2 className="adm-h2">Connect Google Analytics to unlock traffic charts</h2>
              <p>
                Lead counts below already come from your database. To show visitors, sessions, sources, devices and GA4
                events, set <code>GA4_PROPERTY_ID</code>, <code>GA4_CLIENT_EMAIL</code> and{" "}
                <code>GA4_PRIVATE_KEY</code> on the production API, and <code>REACT_APP_GA_MEASUREMENT_ID</code> on the
                production website.
              </p>
              {data.message && <p className="adm-muted">{data.message}</p>}
            </div>
          )}

          {data.error && (
            <>
              <ErrorNote onRetry={load}>
                GA4 API error: {data.error}
              </ErrorNote>
              <p className="adm-muted">
                Check <code>GA4_PROPERTY_ID</code>, the service-account key, Data API access, and Viewer permission on the property.
              </p>
            </>
          )}

          {data.range && (
            <p className="adm-muted anx-range">
              Showing {data.range.start} → {data.range.end}
              {data.range.previousStart
                ? ` · compared with ${data.range.previousStart} → ${data.range.previousEnd}`
                : ""}
              {data.configured ? " · source: Google Analytics 4" : " · GA4 not connected"}
            </p>
          )}

          <div className="adm-stats anx-stats">
            <StatCard label="Visitors" value={totals?.totalUsers} previous={prev?.totalUsers} icon={Users} format={(v) => (v == null ? "—" : Number(v).toLocaleString("en-IN"))} />
            <StatCard label="Sessions" value={totals?.sessions} previous={prev?.sessions} icon={Activity} format={(v) => (v == null ? "—" : Number(v).toLocaleString("en-IN"))} />
            <StatCard label="Active users" value={totals?.activeUsers} previous={prev?.activeUsers} icon={Users} format={(v) => (v == null ? "—" : Number(v).toLocaleString("en-IN"))} />
            <StatCard label="Page views" value={totals?.pageViews} previous={prev?.pageViews} icon={BarChart3} format={(v) => (v == null ? "—" : Number(v).toLocaleString("en-IN"))} />
            <StatCard
              label="New visitors"
              value={totals?.newUsers}
              previous={prev?.newUsers}
              format={(v) => (v == null ? "—" : Number(v).toLocaleString("en-IN"))}
            />
            <StatCard
              label="Returning"
              value={totals?.returningUsers}
              previous={prev?.returningUsers}
              format={(v) => (v == null ? "—" : Number(v).toLocaleString("en-IN"))}
            />
            <StatCard
              label="Avg engagement"
              value={totals?.avgSessionDuration}
              previous={prev?.avgSessionDuration}
              format={(v) => (v == null ? "—" : formatDuration(v))}
            />
            <StatCard
              label="Conversion rate"
              value={data.conversionRate}
              previous={data.previousConversionRate}
              format={(v) => (v == null ? "—" : `${v}%`)}
            />
          </div>

          <div className="adm-stats anx-stats">
            <StatCard
              label="Total leads"
              value={leads.totalLeads}
              previous={leads.previousTotalLeads}
              icon={MousePointerClick}
              format={(v) => (v ?? 0).toLocaleString("en-IN")}
            />
            <StatCard
              label="Contact submissions"
              value={leads.contactSubmissions}
              previous={leads.previousContactSubmissions}
              icon={Mail}
              format={(v) => (v ?? 0).toLocaleString("en-IN")}
            />
            <StatCard
              label="WhatsApp clicks"
              value={events.whatsapp_click}
              previous={prevEvents.whatsapp_click}
              format={(v) => (data.configured ? (v ?? 0).toLocaleString("en-IN") : "—")}
            />
            <StatCard
              label="Phone clicks"
              value={events.phone_click}
              previous={prevEvents.phone_click}
              icon={Phone}
              format={(v) => (data.configured ? (v ?? 0).toLocaleString("en-IN") : "—")}
            />
            <StatCard
              label="Email clicks"
              value={events.email_click}
              previous={prevEvents.email_click}
              icon={Mail}
              format={(v) => (data.configured ? (v ?? 0).toLocaleString("en-IN") : "—")}
            />
            <StatCard
              label="Devices (sessions)"
              value={(data.devices || []).reduce((s, d) => s + (Number(d.value) || 0), 0) || null}
              icon={Smartphone}
              format={(v) => (v == null ? "—" : v.toLocaleString("en-IN"))}
            />
          </div>

          <div className="anx-grid">
            <section className="adm-card">
              <div className="adm-card__head">
                <h2 className="adm-h2">Sessions over time</h2>
              </div>
              <Sparkline points={data.daily} />
            </section>

            <section className="adm-card">
              <div className="adm-card__head">
                <h2 className="adm-h2">Traffic sources</h2>
              </div>
              <BarList items={data.trafficSources} />
            </section>

            <section className="adm-card">
              <div className="adm-card__head">
                <h2 className="adm-h2">Devices</h2>
              </div>
              <BarList items={data.devices} />
            </section>

            <section className="adm-card">
              <div className="adm-card__head">
                <h2 className="adm-h2">Countries</h2>
              </div>
              <BarList items={data.countries} />
            </section>

            <section className="adm-card">
              <div className="adm-card__head">
                <h2 className="adm-h2">Cities</h2>
              </div>
              <BarList items={data.cities} />
            </section>

            <section className="adm-card">
              <div className="adm-card__head">
                <h2 className="adm-h2">Most visited pages</h2>
              </div>
              <div className="adm-table-wrap">
                {(data.topPages || []).length ? (
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>Path</th>
                        <th>Views</th>
                        <th>Avg engagement</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.topPages.map((p) => (
                        <tr key={p.path}>
                          <td>
                            <code>{p.path}</code>
                          </td>
                          <td>{Number(p.views || 0).toLocaleString("en-IN")}</td>
                          <td>{formatDuration(p.avgEngagement)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="adm-muted">No page data for this period.</p>
                )}
              </div>
            </section>
          </div>

          <section className="adm-card">
            <div className="adm-card__head">
              <h2 className="adm-h2">Conversions &amp; interactions</h2>
            </div>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Metric</th>
                    <th>This period</th>
                    <th>Change</th>
                  </tr>
                </thead>
                <tbody>
                  {eventRows.map((row) => (
                    <tr key={row.label}>
                      <td>{row.label}</td>
                      <td>{(row.value ?? 0).toLocaleString("en-IN")}</td>
                      <td>
                        <Delta current={row.value} previous={row.previous} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <p className="adm-muted" style={{ marginTop: "1rem" }}>
            Last refreshed {formatDate(new Date().toISOString())}. Heatmaps and session recordings are viewed in
            Microsoft Clarity (not embedded here).
          </p>
        </>
      )}
    </>
  );
}
