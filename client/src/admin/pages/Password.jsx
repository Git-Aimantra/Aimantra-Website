import { useState } from "react";
import { adminApi, errorMessage, fieldErrors } from "../adminApi";
import { PageHead, useToast } from "../ui";

export default function Password() {
  const { push } = useToast();
  const [v, setV] = useState({ current: "", next: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    const errs = {};
    if (!v.current) errs.currentPassword = "Enter your current password.";
    if (v.next.length < 10) errs.newPassword = "Use at least 10 characters.";
    if (v.next !== v.confirm) errs.confirm = "The two new passwords don't match.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await adminApi.changePassword(v.current, v.next);
      setV({ current: "", next: "", confirm: "" });
      push("Password changed. Other sessions have been signed out.");
    } catch (err) {
      setErrors(fieldErrors(err));
      push(errorMessage(err, "Couldn't change the password."), "error");
    }
    setBusy(false);
  }

  return (
    <>
      <PageHead title="Change password" />
      <form className="adm-card adm-narrow" onSubmit={submit} noValidate>
        <label className="adm-field">
          <span className="adm-label">Current password</span>
          <input className="adm-input" type="password" autoComplete="current-password" value={v.current} onChange={set("current")} />
          {errors.currentPassword && <span className="adm-error">{errors.currentPassword}</span>}
        </label>
        <label className="adm-field">
          <span className="adm-label">New password</span>
          <input className="adm-input" type="password" autoComplete="new-password" value={v.next} onChange={set("next")} />
          <span className="adm-hint">At least 10 characters. A long passphrase is best.</span>
          {errors.newPassword && <span className="adm-error">{errors.newPassword}</span>}
        </label>
        <label className="adm-field">
          <span className="adm-label">Repeat new password</span>
          <input className="adm-input" type="password" autoComplete="new-password" value={v.confirm} onChange={set("confirm")} />
          {errors.confirm && <span className="adm-error">{errors.confirm}</span>}
        </label>
        <button className="adm-btn adm-btn--primary" type="submit" disabled={busy}>
          {busy ? "Saving…" : "Change password"}
        </button>
      </form>
    </>
  );
}
