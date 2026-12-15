import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { adminApi, errorMessage } from "../adminApi";
import { AdminThemeToggle, BrandLogo, useAuth } from "../AdminApp";

export default function Login() {
  const { status, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (status === "in") return <Navigate to="/admin" replace />;

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    setBusy(true);
    try {
      const me = await adminApi.login(email.trim(), password);
      signIn(me.email);
      const to = location.state && location.state.from && location.state.from !== "/admin/login" ? location.state.from : "/admin";
      navigate(to, { replace: true });
    } catch (err) {
      setError(errorMessage(err, "Invalid email or password."));
      setBusy(false);
    }
  }

  return (
    <div className="adm-login">
      <AdminThemeToggle className="adm-theme-toggle--login" />
      <form className="adm-card adm-login__card" onSubmit={submit} noValidate>
        <div className="adm-brand adm-brand--center">
          <BrandLogo className="adm-brand__lockup--login" />
          <span className="adm-brand__tag">Admin</span>
        </div>
        <h1 className="adm-h1">Admin login</h1>
        <p className="adm-sub">Sign in to edit the website and read enquiries.</p>
        <label className="adm-field">
          <span className="adm-label">Email</span>
          <input className="adm-input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="adm-field">
          <span className="adm-label">Password</span>
          <input
            className="adm-input"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {error && (
          <p className="adm-error" role="alert">
            {error}
          </p>
        )}
        <button className="adm-btn adm-btn--primary adm-btn--block" type="submit" disabled={busy}>
          {busy ? "Signing in…" : "Log in"}
        </button>
        <a className="adm-link adm-login__back" href="/">
          ← Back to the website
        </a>
      </form>
    </div>
  );
}
