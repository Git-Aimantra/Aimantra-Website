import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { asset } from "../ui/asset";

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

export function ErrorNote({ children }) {
  if (!children) return null;
  return (
    <p className="adm-error" role="alert">
      {children}
    </p>
  );
}
