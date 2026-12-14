import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useState } from "react";
import { Navigate, NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { adminApi, setUnauthorizedHandler } from "./adminApi";
import { Spinner, ToastProvider } from "./ui";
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

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const NAV = [
  { to: "/admin", label: "Dashboard", end: true },
  { to: "/admin/content", label: "Content" },
  { to: "/admin/enquiries", label: "Enquiries" },
  { to: "/admin/applications", label: "Applications" },
  { to: "/admin/mail", label: "Mail templates" },
  { to: "/admin/password", label: "Password" },
];

function Layout({ children }) {
  const { email, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  return (
    <div className={`adm-shell${open ? " is-open" : ""}`}>
      <aside className="adm-side">
        <div className="adm-brand">
          <span className="adm-brand__mark">
            <b>Ai</b>MANTRA
          </span>
          <span className="adm-brand__tag">Admin</span>
        </div>
        <button type="button" className="adm-menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          Menu
        </button>
        <nav className="adm-nav" aria-label="Admin">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => "adm-nav__link" + (isActive ? " is-active" : "")}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="adm-side__foot">
          <a className="adm-nav__link" href="/" target="_blank" rel="noopener noreferrer">
            View site ↗
          </a>
          <p className="adm-side__who" title={email}>
            {email}
          </p>
          <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={signOut}>
            Log out
          </button>
        </div>
      </aside>
      <main id="main" className="adm-main">
        <Suspense fallback={<Spinner />}>{children}</Suspense>
      </main>
    </div>
  );
}

function Protected({ children }) {
  const { status } = useAuth();
  const location = useLocation();
  if (status === "loading") return <Spinner label="Checking your session" />;
  if (status !== "in") return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  return <Layout>{children}</Layout>;
}

export default function AdminApp() {
  const [auth, setAuth] = useState({ status: "loading", email: "" });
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
      .catch(() => !cancelled && setAuth({ status: "out", email: "" }));
    setUnauthorizedHandler(() => setAuth({ status: "out", email: "" }));
    return () => {
      cancelled = true;
      setUnauthorizedHandler(null);
    };
  }, []);

  const signIn = useCallback((email) => setAuth({ status: "in", email }), []);
  const signOut = useCallback(async () => {
    try {
      await adminApi.logout();
    } catch {
      /* the cookie is cleared server-side when possible */
    }
    setAuth({ status: "out", email: "" });
    navigate("/admin/login", { replace: true });
  }, [navigate]);

  return (
    <AuthContext.Provider value={{ ...auth, signIn, signOut }}>
      <ToastProvider>
        <div className="adm">
          <Suspense fallback={<Spinner />}>
            <Routes>
              <Route path="login" element={<Login />} />
              <Route index element={<Protected><Dashboard /></Protected>} />
              <Route path="content" element={<Protected><ContentList /></Protected>} />
              <Route path="content/:key" element={<Protected><ContentEditor /></Protected>} />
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
