import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { adminApi, errorMessage, fieldErrors } from "../adminApi";
import { PageHead, useToast } from "../ui";

function PwInput({ id, autoComplete, value, onChange, shown, onToggle }) {
  return (
    <div className="adm-pw-wrap">
      <input id={id} className="adm-input" type={shown ? "text" : "password"} autoComplete={autoComplete} value={value} onChange={onChange} />
      <button
        type="button"
        className="adm-pw-toggle"
        onClick={onToggle}
        aria-label={shown ? "Hide password" : "Show password"}
        title={shown ? "Hide password" : "Show password"}
      >
        {shown ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

export default function Password() {
  const { push } = useToast();
  const [v, setV] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [show, setShow] = useState({ currentPassword: false, newPassword: false, confirm: false });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setV((x) => ({ ...x, [k]: e.target.value }));
  const toggle = (k) => () => setShow((x) => ({ ...x, [k]: !x[k] }));

  async function submit(e) {
    e.preventDefault();
    const next = {};
    if (!v.currentPassword) next.currentPassword = "Enter your current password.";
    if (v.newPassword.length < 10) next.newPassword = "Use at least 10 characters.";
    if (v.newPassword !== v.confirm) next.confirm = "The two new passwords don't match.";
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }
    setBusy(true);
    setErrors({});
    try {
      await adminApi.changePassword(v.currentPassword, v.newPassword);
      setV({ currentPassword: "", newPassword: "", confirm: "" });
      push("Password changed.");
    } catch (err) {
      const fe = fieldErrors(err);
      if (Object.keys(fe).length) setErrors(fe);
      else push(errorMessage(err), "error");
    }
    setBusy(false);
  }

  return (
    <>
      <PageHead title="Password" sub="Change the superadmin login password. Use at least 10 characters." />
      <form className="adm-card adm-narrow" onSubmit={submit} noValidate>
        <div className="adm-field">
          <label className="adm-label" htmlFor="pw-cur">Current password</label>
          <PwInput id="pw-cur" autoComplete="current-password" value={v.currentPassword} onChange={set("currentPassword")} shown={show.currentPassword} onToggle={toggle("currentPassword")} />
          {errors.currentPassword && <span className="adm-error">{errors.currentPassword}</span>}
        </div>
        <div className="adm-field">
          <label className="adm-label" htmlFor="pw-new">New password</label>
          <PwInput id="pw-new" autoComplete="new-password" value={v.newPassword} onChange={set("newPassword")} shown={show.newPassword} onToggle={toggle("newPassword")} />
          <span className="adm-hint">Minimum 10 characters.</span>
          {errors.newPassword && <span className="adm-error">{errors.newPassword}</span>}
        </div>
        <div className="adm-field">
          <label className="adm-label" htmlFor="pw-rep">Repeat new password</label>
          <PwInput id="pw-rep" autoComplete="new-password" value={v.confirm} onChange={set("confirm")} shown={show.confirm} onToggle={toggle("confirm")} />
          {errors.confirm && <span className="adm-error">{errors.confirm}</span>}
        </div>
        <button className="adm-btn adm-btn--primary" type="submit" disabled={busy}>
          {busy ? "Saving…" : "Change password"}
        </button>
      </form>
    </>
  );
}
