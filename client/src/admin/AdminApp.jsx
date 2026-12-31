import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useState } from "react";
import { asset } from "../ui/asset";
import { Navigate, NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { adminApi, errorMessage, setUnauthorizedHandler } from "./adminApi";
import { BarChart3, ChevronDown, ExternalLink, FileText, CircleHelp, Inbox, KeyRound, LayoutDashboard, LogOut, Mail, Menu, Moon, Sun, UserRoundCheck, X } from "lucide-react";
import { useTheme } from "../theme/ThemeContext";
import { AdminPageSkeleton, AdminShellSkeleton, ErrorNote, ToastProvider, useToast } from "./ui";
import { GROUP_ORDER, SECTION_KEYS, sectionInfo } from "./editor/sectionMeta";
import "./admin.css";

const Login = lazy(() => import("./pages/Login"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const ContentList = lazy(() => import("./pages/ContentList"));
const ContentEditor = lazy(() => import("./pages/ContentEditor"));
const Enquiries = lazy(() => import("./pages/Enquiries"));
const EnquiryDetail = lazy(() => import("./pages/EnquiryDetail"));
const Applications = lazy(() => import("./pages/Applications"));
const MailSettings = lazy(() => import("./pages/MailSettings"));
const Password = lazy(() => import("./pages/Password"));
const Analytics = lazy(() => import("./pages/Analytics"));
const Help = lazy(() => import("./pages/Help"));

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);


/** Official horizontal lockup — same asset as the public site. */
export function BrandLogo({ className = "", alt = "AiMantra" }) {
  return (
    <picture className={"adm-brand__lockup" + (className ? " " + className : "")}>
      <source type="image/webp" srcSet={asset("/logo-horizontal.webp")} />
      <img src={asset("/logo-horizontal.png")} alt={alt} width="1037" height="193" decoding="async" />
    </picture>
  );
}

const MAIN_NAV = [
  { to: "/admin", label: "Dashboard", end: true, Icon: LayoutDashboard },
  { to: "/admin/analytics", label: "Analytics", end: true, Icon: BarChart3 },
  { to: "/admin/content", label: "All content", end: true, Icon: FileText },
  { to: "/admin/help", label: "Help", end: true, Icon: CircleHelp },
];
const INBOX_NAV = [
  { to: "/admin/enquiries", label: "Enquiries", Icon: Inbox },
  { to: "/admin/applications", label: "Job applications", Icon: UserRoundCheck },
];
const SETTINGS_NAV = [
  { to: "/admin/mail", label: "Email templates", Icon: Mail },
  { to: "/admin/password", label: "Password", Icon: KeyRound },
];

/* Content sections grouped by page, for the sidebar. */
const CONTENT_GROUPS = GROUP_ORDER.map((g) => ({ g, keys: SECTION_KEYS.filter((k) => sectionInfo(k).group === g) })).filter((x) => x.keys.length);

/** Light / dark switch for the admin. Shares the website's saved choice ("am-theme", default light). */
export function AdminThemeToggle({ withText = false, className = "" }) {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";
  const label = dark ? "Switch to light mode" : "Switch to dark mode";
  return (
    <button
      type="button"
      className={"adm-theme-toggle" + (withText ? " adm-theme-toggle--row" : "") + (className ? " " + className : "")}
      onClick={toggle}
      aria-label={label}
      aria-pressed={dark}
      title={label}
    >
      {dark ? <Sun size={17} strokeWidth={1.8} aria-hidden="true" /> : <Moon size={17} strokeWidth={1.8} aria-hidden="true" />}
      {withText && <span>{dark ? "Light mode" : "Dark mode"}</span>}
    </button>
  );
}

const navClass = ({ isActive }) => "adm-nav__link" + (isActive ? " is-active" : "");

function NavItems({ items }) {
  return items.map(({ to, label, end, Icon }) => (
    <NavLink key={to} to={to} end={end} className={navClass}>
      <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
      <span>{label}</span>
    </NavLink>
  ));
}

function ContentGroup({ g, keys, pathname }) {
  const active = keys.some((k) => pathname === "/admin/content/" + k);
  const [open, setOpen] = useState(active || !g.startsWith("Not shown"));
  useEffect(() => {
    if (active) setOpen(true);
  }, [active]);
  return (
    <div className={"adm-navgroup" + (open ? " is-open" : "")}>
      <button type="button" className="adm-navgroup__btn" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span>{g}</span>
        <ChevronDown size={15} aria-hidden="true" />
      </button>
      {open && (
        <div className="adm-navgroup__links">
          {keys.map((k) => (
            <NavLink key={k} to={"/admin/content/" + k} className={({ isActive }) => "adm-nav__sub" + (isActive ? " is-active" : "")}>
              {sectionInfo(k).label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
}

function Layout({ children }) {
  const { email, signOut } = useAuth();
  const { push } = useToast();
  const [signingOut, setSigningOut] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <div className={`adm-shell${open ? " is-open" : ""}`}>
      <header className="adm-topbar">
        <button type="button" className="adm-menu" aria-expanded={open} aria-controls="adm-side" onClick={() => setOpen((o) => !o)}>
          {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          <span>{open ? "Close" : "Menu"}</span>
        </button>
        <BrandLogo className="adm-brand__lockup--top" />
        <span className="adm-brand__tag">Admin</span>
        <AdminThemeToggle className="adm-theme-toggle--top" />
      </header>
      <div className="adm-scrim" onClick={() => setOpen(false)} aria-hidden="true" />
      <aside className="adm-side" id="adm-side">
        <div className="adm-brand">
          <BrandLogo />
          <span className="adm-brand__tag">Superadmin</span>
        </div>
        <nav className="adm-nav" aria-label="Admin">
          <NavItems items={MAIN_NAV} />
          <p className="adm-nav__heading">Website content</p>
          {CONTENT_GROUPS.map(({ g, keys }) => (
            <ContentGroup key={g} g={g} keys={keys} pathname={pathname} />
          ))}
          <p className="adm-nav__heading">Inbox</p>
          <NavItems items={INBOX_NAV} />
          <p className="adm-nav__heading">Settings</p>
          <NavItems items={SETTINGS_NAV} />
        </nav>
        <div className="adm-side__foot">
          <AdminThemeToggle withText />
          <a className="adm-nav__link" href="/" target="_blank" rel="noopener noreferrer">
            <ExternalLink size={17} strokeWidth={1.8} aria-hidden="true" />
            <span>View website</span>
          </a>
          <div className="adm-who">
            <span className="adm-who__avatar" aria-hidden="true">{(email || "?").slice(0, 1).toUpperCase()}</span>
            <span className="adm-side__who" title={email}>
              {email}
            </span>
            <button
              type="button"
              className="adm-icon-btn"
              disabled={signingOut}
              onClick={async () => {
                setSigningOut(true);
                try {
                  await signOut();
                } catch (err) {
                  push(`Couldn't log out. ${errorMessage(err, "Please try again.")}`, "error");
                } finally {
                  setSigningOut(false);
                }
              }}
              aria-label="Log out"
              title="Log out"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>
      <main id="main" className="adm-main">
        <Suspense fallback={<AdminPageSkeleton />}>{children}</Suspense>
      </main>
    </div>
  );
}

function Protected({ children }) {
  const { status, error, retryAuth } = useAuth();
  const location = useLocation();
  if (status === "loading") return <AdminShellSkeleton />;
  if (status === "error") {
    return (
      <div className="adm-login">
        <div className="adm-card adm-login__card">
          <ErrorNote onRetry={retryAuth}>{error}</ErrorNote>
        </div>
      </div>
    );
  }
  if (status !== "in") return <Navigate to="/admin/login" replace state={{ from: location.pathname + location.search + location.hash }} />;
  return <Layout>{children}</Layout>;
}

export default function AdminApp() {
  const [auth, setAuth] = useState({ status: "loading", email: "" });
  const [authAttempt, setAuthAttempt] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.classList.add("adm-root");
    const prev = document.title;
    document.title = "Admin | AiMantra";
    return () => {
      document.documentElement.classList.remove("adm-root");
      document.title = prev;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    adminApi
      .me()
      .then((me) => !cancelled && setAuth({ status: "in", email: me.email }))
      .catch((err) => {
        if (cancelled) return;
        const code = err && err.response && err.response.status;
        if (code === 401 || code === 403) {
          setAuth({ status: "out", email: "" });
        } else {
          setAuth({ status: "error", email: "", error: errorMessage(err, "Couldn't check your session.") });
        }
      });
    setUnauthorizedHandler(() => setAuth({ status: "out", email: "" }));
    return () => {
      cancelled = true;
      setUnauthorizedHandler(null);
    };
  }, [authAttempt]);

  const retryAuth = useCallback(() => {
    setAuth({ status: "loading", email: "" });
    setAuthAttempt((n) => n + 1);
  }, []);
  const signIn = useCallback((email) => setAuth({ status: "in", email }), []);
  const signOut = useCallback(async () => {
    await adminApi.logout();
    setAuth({ status: "out", email: "" });
    navigate("/admin/login", { replace: true });
  }, [navigate]);

  return (
    <AuthContext.Provider value={{ ...auth, signIn, signOut, retryAuth }}>
      <ToastProvider>
        <div className="adm">
          <Suspense fallback={<AdminShellSkeleton />}>
            <Routes>
              <Route path="login" element={<Login />} />
              <Route index element={<Protected><Dashboard /></Protected>} />
              <Route path="analytics" element={<Protected><Analytics /></Protected>} />
              <Route path="content" element={<Protected><ContentList /></Protected>} />
              <Route path="content/:key" element={<Protected><ContentEditor /></Protected>} />
              <Route path="help" element={<Protected><Help /></Protected>} />
              <Route path="enquiries" element={<Protected><Enquiries /></Protected>} />
              <Route path="enquiries/:id" element={<Protected><EnquiryDetail /></Protected>} />
              <Route path="applications" element={<Protected><Applications /></Protected>} />
              <Route path="mail" element={<Protected><MailSettings /></Protected>} />
              <Route path="password" element={<Protected><Password /></Protected>} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Routes>
          </Suspense>
        </div>
      </ToastProvider>
    </AuthContext.Provider>
  );
}
