import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { adminApi, errorMessage } from "../adminApi";
import { AdminThemeToggle, BrandLogo, useAuth } from "../AdminApp";

export default function Login() {
  const { status, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const from = location.state && location.state.from;
  const destination =
    typeof from === "string" &&
    /^\/admin(?:[/?#]|$)/.test(from) &&
    !/^\/admin\/login(?:[/?#]|$)/.test(from)
      ? from
      : "/admin";

  if (status === "in") return <Navigate to={destination} replace />;

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Enter both your email and password.");
      return;
    }
    setBusy(true);
    try {
      const me = await adminApi.login(email.trim(), password);
      signIn(me.email);
      navigate(destination, { replace: true });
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
          <span className="adm-brand__tag">Superadmin</span>
        </div>
        <h1 className="adm-h1">Admin login</h1>
        <p className="adm-sub">Sign in to update website content, upload images, and review enquiries.</p>
        <label className="adm-field">
          <span className="adm-label">Email</span>
          <input className="adm-input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <div className="adm-field">
          <label className="adm-label" htmlFor="adm-login-pw">Password</label>
          <div className="adm-pw-wrap">
            <input
              id="adm-login-pw"
              className="adm-input"
              type={showPw ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              className="adm-pw-toggle"
              onClick={() => setShowPw((s) => !s)}
              aria-label={showPw ? "Hide password" : "Show password"}
              title={showPw ? "Hide password" : "Show password"}
            >
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>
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
