import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import { useCmsSite } from "../../data/cms";
import { Arrow } from "../../ui/kit";
import { EXPERIENCE_OPTIONS as DEFAULT_EXPERIENCE, POSITION_OPTIONS as DEFAULT_POSITIONS } from "../../data/careers";
import { useSection } from "../../data/content";
import { RESUME_EXTENSIONS, RESUME_MAX_BYTES, submitCareerApplication } from "./careersApi";
import { trackCareerSuccess } from "../../analytics/tracker";

const EMPTY = {
  fullName: "",
  email: "",
  phone: "",
  position: "",
  experience: "",
  portfolio: "",
  resume: null,
  intro: "",
  consent: false,
  website: "",
};

const INTRO_MIN = 30;
const INTRO_MAX = 2000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[0-9+()\-\s.]{7,20}$/;

/** Server field name → form field name. */
const SERVER_FIELDS = {
  full_name: "fullName",
  email: "email",
  phone: "phone",
  position: "position",
  experience: "experience",
  portfolio_url: "portfolio",
  introduction: "intro",
  resume: "resume",
  consent: "consent",
};

const ORDER = ["fullName", "email", "phone", "position", "experience", "portfolio", "resume", "intro", "consent"];

function fileError(file) {
  if (!file) return "Please attach your resume.";
  const ext = (file.name.split(".").pop() || "").toLowerCase();
  if (!RESUME_EXTENSIONS.includes(ext)) return "Resume must be a PDF, DOC or DOCX file.";
  if (file.size > RESUME_MAX_BYTES) return "That file is larger than 5 MB. Please upload a smaller PDF, DOC or DOCX.";
  if (file.size === 0) return "That file is empty.";
  return "";
}

function validUrl(v) {
  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

function validate(name, v) {
  switch (name) {
    case "fullName":
      return v.trim().length < 2 ? "Please enter your full name." : "";
    case "email":
      if (!v.trim()) return "Please enter your email address.";
      return EMAIL_RE.test(v.trim()) ? "" : "Enter a valid email address, like name@example.com.";
    case "phone":
      if (!v.trim()) return "Please enter your phone number.";
      return PHONE_RE.test(v.trim()) && v.replace(/\D/g, "").length >= 7 ? "" : "Enter a valid phone number.";
    case "position":
      return v ? "" : "Choose the kind of role you're interested in.";
    case "experience":
      return v ? "" : "Choose your experience level.";
    case "portfolio":
      return !v.trim() || validUrl(v.trim()) ? "" : "Enter a full link, starting with https://";
    case "resume":
      return fileError(v);
    case "intro": {
      const n = v.trim().length;
      if (!n) return "Tell us a little about yourself.";
      if (n < INTRO_MIN) return `A few more words, please (at least ${INTRO_MIN} characters).`;
      return n > INTRO_MAX ? `Please keep it under ${INTRO_MAX} characters.` : "";
    }
    case "consent":
      return v ? "" : "Please confirm we may use your details for this application.";
    default:
      return "";
  }
}

function formatSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * General application ("Don't see your role?"). Exposes setPosition() so job
 * cards can pre-fill the role. Never reports success unless the server says 201.
 */
const ApplicationForm = forwardRef(function ApplicationForm({ positions = [] }, ref) {
  const uid = useId();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  const [serverError, setServerError] = useState(null);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const formRef = useRef(null);
  const fileRef = useRef(null);
  const alertRef = useRef(null);
  const successRef = useRef(null);

  const careers = useSection("careers");
  const { email } = useCmsSite();
  const mailto = (subject) => `mailto:${email}?subject=${encodeURIComponent(subject)}`;
  const POSITION_OPTIONS = careers.positionOptions || DEFAULT_POSITIONS;
  const EXPERIENCE_OPTIONS = careers.experienceOptions || DEFAULT_EXPERIENCE;
  const allPositions = [...positions.filter((p) => !POSITION_OPTIONS.includes(p)), ...POSITION_OPTIONS];

  useImperativeHandle(ref, () => ({
    setPosition(title) {
      setValues((v) => ({ ...v, position: title }));
      setErrors((e) => ({ ...e, position: "" }));
      if (status === "success") setStatus("idle");
    },
  }));

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
    if (status === "error") alertRef.current?.focus();
  }, [status]);

  const id = (name) => `${uid}-${name}`;
  const err = (name) => errors[name] || "";

  const set = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    if (touched[name] || errors[name]) setErrors((e) => ({ ...e, [name]: validate(name, value) }));
  };

  const onChange = (e) => {
    const { name, type, checked, value } = e.target;
    set(name, type === "checkbox" ? checked : value);
  };

  const onBlur = (e) => {
    const { name } = e.target;
    if (!name || name === "website") return;
    setTouched((t) => ({ ...t, [name]: true }));
    setErrors((er) => ({ ...er, [name]: validate(name, values[name]) }));
  };

  const pickFile = (file) => {
    setTouched((t) => ({ ...t, resume: true }));
    setValues((v) => ({ ...v, resume: file || null }));
    setErrors((er) => ({ ...er, resume: fileError(file) }));
  };

  const clearFile = () => {
    if (!values.resume) return;
    pickFile(null);
    if (fileRef.current) fileRef.current.value = "";
    fileRef.current?.focus();
  };

  const focusField = (name) => {
    const el = formRef.current?.querySelector(`[name="${name}"]`);
    el?.focus();
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;
    const next = {};
    ORDER.forEach((n) => {
      const m = validate(n, values[n]);
      if (m) next[n] = m;
    });
    setErrors(next);
    setTouched(Object.fromEntries(ORDER.map((n) => [n, true])));
    setServerError(null);
    const first = ORDER.find((n) => next[n]);
    if (first) {
      focusField(first);
      return;
    }
    setStatus("sending");
    setProgress(0);
    try {
      await submitCareerApplication(values, { onProgress: setProgress });
      trackCareerSuccess({ role: values.position || "general" });
      setStatus("success");
    } catch (ex) {
      if (ex.kind === "invalid" && ex.fields) {
        const mapped = {};
        Object.entries(ex.fields).forEach(([k, v]) => {
          if (SERVER_FIELDS[k]) mapped[SERVER_FIELDS[k]] = v;
        });
        setErrors((er) => ({ ...er, ...mapped }));
        const firstBad = ORDER.find((n) => mapped[n]);
        setServerError({ kind: ex.kind, message: ex.message });
        setStatus("idle");
        if (firstBad) focusField(firstBad);
        return;
      }
      setServerError({ kind: ex.kind || "failed", message: ex.message || "Something went wrong." });
      setStatus("error");
    }
  };

  const reset = () => {
    setValues(EMPTY);
    setErrors({});
    setTouched({});
    setServerError(null);
    setStatus("idle");
    if (fileRef.current) fileRef.current.value = "";
  };

  if (status === "success") {
    const first = values.fullName.trim().split(/\s+/)[0];
    return (
      <div className="crx-form crx-form--done" role="status" aria-live="polite">
        <span className="crx-done__mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="26" height="26">
            <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h3 className="crx-done__title" tabIndex={-1} ref={successRef}>
          Thank you, {first}. Your application is with our team.
        </h3>
        <p>
          We've received your details and resume for <b>{values.position}</b>. If there's a fit, we'll reach out at{" "}
          <b>{values.email}</b> to arrange a conversation.
        </p>
        <button type="button" className="btn btn--ghost btn--sm" onClick={reset}>
          Send another application
        </button>
      </div>
    );
  }

  const sending = status === "sending";
  const introCount = values.intro.trim().length;

  const describe = (name, hint) => [hint && id(`${name}-hint`), err(name) && id(`${name}-err`)].filter(Boolean).join(" ") || undefined;
  const errorText = (name) =>
    err(name) ? (
      <span className="crx-err" id={id(`${name}-err`)}>
        {err(name)}
      </span>
    ) : null;

  return (
    <form ref={formRef} className="crx-form" onSubmit={onSubmit} noValidate aria-describedby={id("req")} aria-busy={sending}>
      <div className="crx-form__head">
        <h3 className="crx-form__title">General application</h3>
        <p id={id("req")}>
          Fields marked <span aria-hidden="true">*</span>
          <span className="sr-only">with an asterisk</span> are required.
        </p>
      </div>

      {serverError && (
        <div className="crx-alert" role="alert" tabIndex={-1} ref={alertRef}>
          <p>{serverError.message}</p>
          {serverError.kind !== "invalid" && email && (
            <p>
              <a href={mailto("Careers application")}>Email {email}</a>
            </p>
          )}
        </div>
      )}

      <fieldset className="crx-form__set" disabled={sending}>
        <div className="crx-form__row">
          <div className="field">
            <label className="field__label" htmlFor={id("fullName")}>
              Full name <em aria-hidden="true">*</em>
            </label>
            <input
              className="input"
              id={id("fullName")}
              name="fullName"
              type="text"
              autoComplete="name"
              value={values.fullName}
              onChange={onChange}
              onBlur={onBlur}
              aria-required="true"
              aria-invalid={!!err("fullName")}
              aria-describedby={describe("fullName")}
            />
            {errorText("fullName")}
          </div>
          <div className="field">
            <label className="field__label" htmlFor={id("email")}>
              Email address <em aria-hidden="true">*</em>
            </label>
            <input
              className="input"
              id={id("email")}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={values.email}
              onChange={onChange}
              onBlur={onBlur}
              aria-required="true"
              aria-invalid={!!err("email")}
              aria-describedby={describe("email")}
            />
            {errorText("email")}
          </div>
        </div>

        <div className="crx-form__row">
          <div className="field">
            <label className="field__label" htmlFor={id("phone")}>
              Phone number <em aria-hidden="true">*</em>
            </label>
            <input
              className="input"
              id={id("phone")}
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+91"
              value={values.phone}
              onChange={onChange}
              onBlur={onBlur}
              aria-required="true"
              aria-invalid={!!err("phone")}
              aria-describedby={describe("phone")}
            />
            {errorText("phone")}
          </div>
          <div className="field">
            <label className="field__label" htmlFor={id("portfolio")}>
              LinkedIn or portfolio URL
            </label>
            <input
              className="input"
              id={id("portfolio")}
              name="portfolio"
              type="url"
              inputMode="url"
              autoComplete="url"
              placeholder="https://"
              value={values.portfolio}
              onChange={onChange}
              onBlur={onBlur}
              aria-invalid={!!err("portfolio")}
              aria-describedby={describe("portfolio")}
            />
            {errorText("portfolio")}
          </div>
        </div>

        <div className="crx-form__row">
          <div className="field">
            <label className="field__label" htmlFor={id("position")}>
              Position of interest <em aria-hidden="true">*</em>
            </label>
            <select
              className="input"
              id={id("position")}
              name="position"
              value={values.position}
              onChange={onChange}
              onBlur={onBlur}
              aria-required="true"
              aria-invalid={!!err("position")}
              aria-describedby={describe("position")}
            >
              <option value="">Select…</option>
              {allPositions.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            {errorText("position")}
          </div>
          <div className="field">
            <label className="field__label" htmlFor={id("experience")}>
              Experience <em aria-hidden="true">*</em>
            </label>
            <select
              className="input"
              id={id("experience")}
              name="experience"
              value={values.experience}
              onChange={onChange}
              onBlur={onBlur}
              aria-required="true"
              aria-invalid={!!err("experience")}
              aria-describedby={describe("experience")}
            >
              <option value="">Select…</option>
              {EXPERIENCE_OPTIONS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            {errorText("experience")}
          </div>
        </div>

        <div className="field">
          <span className="field__label" id={id("resume-label")}>
            Resume <em aria-hidden="true">*</em>
          </span>
          <label
            className={`crx-drop ${dragging ? "is-drag" : ""} ${values.resume ? "has-file" : ""} ${err("resume") ? "is-bad" : ""}`.trim()}
            htmlFor={id("resume")}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              if (sending) return;
              pickFile(e.dataTransfer.files?.[0]);
            }}
          >
            <input
              ref={fileRef}
              className="crx-drop__input"
              id={id("resume")}
              name="resume"
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={(e) => pickFile(e.target.files?.[0])}
              aria-required="true"
              aria-invalid={!!err("resume")}
              aria-labelledby={id("resume-label")}
              aria-describedby={describe("resume", true)}
            />
            <span className="crx-drop__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5z" />
                <path d="M14 3v5h5M12 18v-6M9 14.5l3-3 3 3" />
              </svg>
            </span>
            {values.resume ? (
              <span className="crx-drop__text">
                <b>{values.resume.name}</b>
                <small>{formatSize(values.resume.size)}</small>
              </span>
            ) : (
              <span className="crx-drop__text">
                <b>
                  Drop your resume here or <u>browse</u>
                </b>
                <small id={id("resume-hint")}>PDF, DOC or DOCX, up to 5 MB</small>
              </span>
            )}
          </label>
          <div className="crx-drop__actions">
            <button
              type="button"
              className="btn btn--ghost btn--sm crx-drop__clear"
              onClick={clearFile}
              disabled={!values.resume || sending}
            >
              Remove
            </button>
          </div>
          {values.resume && (
            <span className="sr-only" id={id("resume-hint")}>
              PDF, DOC or DOCX, up to 5 MB
            </span>
          )}
          {errorText("resume")}
        </div>

        <div className="field">
          <label className="field__label" htmlFor={id("intro")}>
            Short introduction <em aria-hidden="true">*</em>
          </label>
          <textarea
            className="input"
            id={id("intro")}
            name="intro"
            rows={5}
            maxLength={INTRO_MAX + 200}
            placeholder="What do you like to build, and what would you bring to AiMantra?"
            value={values.intro}
            onChange={onChange}
            onBlur={onBlur}
            aria-required="true"
            aria-invalid={!!err("intro")}
            aria-describedby={describe("intro", true)}
          />
          <span className="crx-form__meta">
            <span id={id("intro-hint")}>At least {INTRO_MIN} characters.</span>
            <span className={introCount > INTRO_MAX ? "is-over" : ""} aria-hidden="true">
              {introCount} / {INTRO_MAX}
            </span>
          </span>
          {errorText("intro")}
        </div>

        <div className="crx-hp" aria-hidden="true">
          <label htmlFor={id("website")}>Leave this empty</label>
          <input id={id("website")} name="website" type="text" tabIndex={-1} autoComplete="off" value={values.website} onChange={onChange} />
        </div>

        <div className="field">
          <label className="crx-check" htmlFor={id("consent")}>
            <input
              id={id("consent")}
              name="consent"
              type="checkbox"
              checked={values.consent}
              onChange={onChange}
              onBlur={onBlur}
              aria-required="true"
              aria-invalid={!!err("consent")}
              aria-describedby={describe("consent")}
            />
            <span>
              AiMantra may use these details and my resume to assess this application. See our{" "}
              <a href="/privacy" target="_blank" rel="noopener noreferrer">
                privacy policy
              </a>
              .
            </span>
          </label>
          {errorText("consent")}
        </div>
      </fieldset>

      <div className="crx-form__foot">
        <button type="submit" className="btn btn--brand crx-form__submit" disabled={sending}>
          {sending ? (
            <>
              <span className="spinner" aria-hidden="true" /> Sending{progress > 0 && progress < 100 ? ` ${progress}%` : "…"}
            </>
          ) : (
            <>
              Submit application <Arrow />
            </>
          )}
        </button>
        {email && (
        <p className="crx-form__alt">
          Prefer email? <a href={mailto("Careers application")}>{email}</a>
        </p>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {sending ? "Sending your application." : ""}
      </p>
    </form>
  );
});

export default ApplicationForm;
