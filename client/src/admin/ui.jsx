import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { asset } from "../ui/asset";
import { Skeleton } from "../ui/Skeleton";

const ToastContext = createContext({ push: () => {} });

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const seq = useRef(0);
  const push = useCallback((message, kind = "ok") => {
    const id = ++seq.current;
    setToasts((t) => [...t, { id, message, kind }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === "error" ? 6000 : 3500);
  }, []);
  const value = useMemo(() => ({ push }), [push]);
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="adm-toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`adm-toast adm-toast--${t.kind}`}>
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

export function PageHead({ title, sub, children }) {
  return (
    <header className="adm-head">
      <div>
        <h1 className="adm-h1">{title}</h1>
        {sub && <p className="adm-sub">{sub}</p>}
      </div>
      {children && <div className="adm-head__actions">{children}</div>}
    </header>
  );
}

export function Badge({ kind = "muted", children }) {
  return <span className={`adm-badge adm-badge--${kind}`}>{children}</span>;
}

const MAIL_KIND = { sent: "ok", failed: "error", skipped: "muted", pending: "warn" };
export function MailBadge({ label, status }) {
  return (
    <Badge kind={MAIL_KIND[status] || "muted"}>
      {label}: {status || "n/a"}
    </Badge>
  );
}

const SAVE_TEXT = { dirty: "Unsaved changes", saving: "Saving…", saved: "Saved", clean: "Up to date" };
/** Unsaved / saving / saved pill used by the editors. */
export function SaveStatus({ status }) {
  return (
    <span className={`adm-status adm-status--${status}`} role="status" aria-live="polite">
      <span className="adm-status__dot" aria-hidden="true" />
      {SAVE_TEXT[status] || status}
    </span>
  );
}

/** Loading indicator: the AiMantra logo mark, rotating. `full` centres it on the whole screen. */
export function Spinner({ label = "Loading", full = false }) {
  return (
    <div className={"adm-loading" + (full ? " adm-loading--full" : "")} role="status">
      <picture className="adm-spin-logo" aria-hidden="true">
        <source type="image/webp" srcSet={asset("/logo-mark.webp")} />
        <img src={asset("/logo-mark.png")} alt="" width="44" height="44" decoding="async" />
      </picture>
      <span>{label}…</span>
    </div>
  );
}

export function ErrorNote({ children, onRetry }) {
  if (!children) return null;
  return (
    <p className="adm-error" role="alert">
      {children}
      {onRetry && (
        <>
          {" "}
          <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={onRetry}>
            Retry
          </button>
        </>
      )}
    </p>
  );
}

/** Shared admin page-header skeleton. */
function HeadSkeleton({ withAction = false }) {
  return (
    <div className="adm-head adm-skel-head" aria-hidden="true">
      <div className="adm-skel-stack">
        <Skeleton w={200} h={28} radius={8} />
        <Skeleton w={320} h={14} />
      </div>
      {withAction && <Skeleton w={180} h={38} radius={8} />}
    </div>
  );
}

/** Skeleton for Dashboard. */
export function AdminDashboardSkeleton() {
  return (
    <div className="adm-skel" aria-busy="true" aria-label="Loading dashboard">
      <HeadSkeleton />
      <div className="adm-stats">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="adm-card adm-stat adm-skel-stack" aria-hidden="true">
            <Skeleton w={64} h={32} radius={8} />
            <Skeleton w={110} h={13} />
          </div>
        ))}
      </div>
      <div className="adm-grid2">
        <div className="adm-card adm-skel-stack" aria-hidden="true">
          <div className="adm-card__head">
            <Skeleton w={150} h={20} />
            <Skeleton w={52} h={14} />
          </div>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="adm-skel-row">
              <Skeleton w="48%" h={15} />
              <Skeleton w={120} h={20} radius={999} />
            </div>
          ))}
        </div>
        <div className="adm-card adm-skel-stack" aria-hidden="true">
          <Skeleton w={100} h={20} />
          <Skeleton w="70%" h={15} />
          <Skeleton w="55%" h={15} />
          <Skeleton w="45%" h={15} />
          <Skeleton w={140} h={34} radius={8} style={{ marginTop: 8 }} />
        </div>
      </div>
    </div>
  );
}

/** Skeleton for ContentList. */
export function AdminContentListSkeleton() {
  return (
    <div className="adm-skel" aria-busy="true" aria-label="Loading content sections">
      <HeadSkeleton withAction />
      <div className="adm-section-group" aria-hidden="true">
        <div className="adm-section-group__head adm-skel-stack">
          <Skeleton w={160} h={20} />
          <Skeleton w={260} h={14} />
        </div>
        <ul className="adm-tiles">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <li key={i} className="adm-card adm-tile adm-skel-stack">
              <Skeleton w={34} h={34} radius={8} />
              <Skeleton w="62%" h={18} />
              <Skeleton w="92%" h={14} />
              <Skeleton w="72%" h={14} />
              <div className="adm-skel-row" style={{ marginTop: "auto", paddingTop: 12 }}>
                <Skeleton w={96} h={12} />
                <Skeleton w={68} h={30} radius={8} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Skeleton for ContentEditor. */
export function AdminEditorSkeleton() {
  return (
    <div className="adm-skel" aria-busy="true" aria-label="Loading section editor">
      <div className="adm-skel-stack" aria-hidden="true">
        <Skeleton w={180} h={14} />
        <HeadSkeleton withAction />
      </div>
      <div className="adm-card adm-skel-stack" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="adm-skel-stack" style={{ gap: 8 }}>
            <Skeleton w={130} h={13} />
            <Skeleton w="100%" h={i === 2 ? 96 : 40} radius={8} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Skeleton for Enquiries table. */
export function AdminTableSkeleton({ rows = 6 }) {
  return (
    <div className="adm-card adm-table-wrap adm-skel-stack" aria-busy="true" aria-label="Loading enquiries">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="adm-skel-row" aria-hidden="true">
          <Skeleton w="34%" h={16} />
          <Skeleton w="18%" h={16} />
          <Skeleton w="14%" h={16} />
          <Skeleton w={130} h={22} radius={999} />
        </div>
      ))}
    </div>
  );
}

/** Skeleton for EnquiryDetail. */
export function AdminDetailSkeleton() {
  return (
    <div className="adm-skel" aria-busy="true" aria-label="Loading enquiry details">
      <HeadSkeleton withAction />
      <div className="adm-grid2 adm-grid2--wide" aria-hidden="true">
        <div className="adm-card adm-skel-stack">
          <Skeleton w={110} h={20} />
          <Skeleton w="95%" h={16} />
          <Skeleton w="88%" h={16} />
          <Skeleton w="76%" h={16} />
          <Skeleton w="60%" h={16} />
        </div>
        <div className="adm-card adm-skel-stack">
          <Skeleton w={90} h={20} />
          <Skeleton w="50%" h={16} />
          <Skeleton w="72%" h={16} />
          <Skeleton w="64%" h={16} />
          <Skeleton w="80%" h={22} radius={999} />
        </div>
      </div>
    </div>
  );
}

/** Skeleton for Applications list. */
export function AdminStackSkeleton({ rows = 5 }) {
  return (
    <div className="adm-skel" aria-busy="true" aria-label="Loading applications">
      <HeadSkeleton />
      <ul className="adm-stack" aria-hidden="true">
        {Array.from({ length: rows }).map((_, i) => (
          <li key={i} className="adm-card adm-app">
            <div className="adm-app__head">
              <Skeleton w="46%" h={18} />
              <Skeleton w={110} h={14} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Skeleton for MailSettings. */
export function AdminMailSkeleton() {
  return (
    <div className="adm-skel" aria-busy="true" aria-label="Loading mail settings">
      <HeadSkeleton />
      <div className="adm-card adm-notice" aria-hidden="true">
        <Skeleton w="68%" h={16} />
      </div>
      <div className="adm-grid2 adm-grid2--wide" aria-hidden="true">
        <div className="adm-card adm-skel-stack">
          <Skeleton w={180} h={20} />
          <Skeleton w="100%" h={40} radius={8} />
          <Skeleton w="100%" h={40} radius={8} />
          <Skeleton w="100%" h={140} radius={8} />
        </div>
        <div className="adm-card adm-skel-stack">
          <Skeleton w={110} h={20} />
          <Skeleton w="85%" h={16} />
          <Skeleton w="70%" h={16} />
        </div>
      </div>
    </div>
  );
}

/** Skeleton for small popovers/lists (e.g. revision history). */
export function AdminListSkeleton({ rows = 4 }) {
  return (
    <div className="adm-skel-stack" style={{ paddingBlock: 6 }} aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} w={i % 2 ? "78%" : "92%"} h={16} />
      ))}
    </div>
  );
}

/** Skeleton for MediaModal image grid. */
export function AdminMediaSkeleton({ count = 6 }) {
  return (
    <ul className="adm-library" aria-busy="true" aria-label="Loading uploaded images">
      {Array.from({ length: count }).map((_, i) => (
        <li key={i} aria-hidden="true">
          <div className="adm-skel-media-card">
            <Skeleton w="100%" h={110} radius={8} />
            <Skeleton w="75%" h={12} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Skeleton for route transitions inside Admin Layout. */
export function AdminPageSkeleton() {
  return <AdminDashboardSkeleton />;
}

/** Full-shell skeleton while checking session / loading admin bundle. */
export function AdminShellSkeleton() {
  return (
    <div className="adm-shell" aria-busy="true" aria-label="Loading admin">
      <aside className="adm-side adm-skel-side" aria-hidden="true">
        <div className="adm-brand">
          <Skeleton w={128} h={24} radius={6} />
        </div>
        <div className="adm-skel-stack" style={{ padding: "8px 4px" }}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} w={i % 2 ? "76%" : "88%"} h={32} radius={8} />
          ))}
        </div>
      </aside>
      <main id="main" className="adm-main">
        <AdminDashboardSkeleton />
      </main>
    </div>
  );
}
