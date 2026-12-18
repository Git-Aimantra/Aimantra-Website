import { useEffect, useMemo, useRef, useState } from "react";
import { Arrow } from "../../ui/kit";
import { BUDGETS as DEFAULT_BUDGETS, SERVICES as DEFAULT_SERVICES, TIMELINES as DEFAULT_TIMELINES } from "./contactData";
import { useSection } from "../../data/content";
import { mailtoHref, submitInquiry } from "./contactApi";
import { trackContactFail, trackContactStart, trackContactSuccess } from "../../analytics/tracker";

const EMPTY = {
  name: "",
  email: "",
  phone: "",
  company: "",
  service: "",
  budget: "",
  timeline: "",
  message: "",
  website: "",
};
const ORDER = ["name", "email", "phone", "company", "service", "budget", "timeline", "message"];
const REQUIRED = ["name", "email", "phone", "service", "message"];
const MSG_MIN = 20;
const MSG_MAX = 2000;
/** A person can't complete the form faster than this; most bots do. */
const MIN_FILL_MS = 3000;

export function validate(v) {
  const e = {};
  const name = v.name.trim();
  if (!name) e.name = "Please enter your full name.";
  else if (name.length < 2) e.name = "Please enter your full name.";
  else if (name.length > 200) e.name = "Please keep your name under 200 characters.";

  const email = v.email.trim();
  if (!email) e.email = "Please enter your work email.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) e.email = "Enter a valid email address, like name@company.com.";

  const phone = v.phone.trim();
  const digits = phone.replace(/\D/g, "");
  if (!phone) e.phone = "Please enter a phone number so we can reach you.";
  else if (!/^[+\d\s().-]+$/.test(phone) || digits.length < 7 || digits.length > 15)
    e.phone = "Enter a valid phone number. Include the country code if you\u2019re outside India.";

  if (v.company.trim().length > 200) e.company = "Please keep the company name under 200 characters.";
  if (!v.service) e.service = "Choose the service you\u2019re interested in.";

  const msg = v.message.trim();
  if (!msg) e.message = "Tell us a little about your project.";
  else if (msg.length < MSG_MIN) e.message = `Add a little more detail (at least ${MSG_MIN} characters).`;
  else if (msg.length > MSG_MAX) e.message = `Please keep it under ${MSG_MAX} characters.`;
  return e;
}

const SERVER_FIELD = { name: "name", email: "email", company: "company", message: "message" };

export default function ContactForm({ siteEmail, prefill }) {
  const options = useSection("contact");
  const SERVICES = options.formServices || DEFAULT_SERVICES;
  const BUDGETS = options.budgets || DEFAULT_BUDGETS;
  const TIMELINES = options.timelines || DEFAULT_TIMELINES;
  const [values, setValues] = useState(EMPTY);
  const [touched, setTouched] = useState({});
  const [serverErrors, setServerErrors] = useState({});
  const [attempted, setAttempted] = useState(false);
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState(null);
  const [sent, setSent] = useState(null);
  const startedAt = useRef(Date.now());
  const startedTracked = useRef(false);
  const refs = useRef({});
  const doneRef = useRef(null);
  const failRef = useRef(null);

  const clientErrors = useMemo(() => validate(values), [values]);
  const errors = { ...clientErrors, ...serverErrors };
  const doneCount = REQUIRED.filter((k) => !clientErrors[k]).length;

  useEffect(() => {
    if (!prefill?.text) return;
    setValues((v) => (v.message.trim() ? v : { ...v, message: prefill.text }));
  }, [prefill]);

  useEffect(() => {
    if (sent) doneRef.current?.focus();
  }, [sent]);

  useEffect(() => {
    // Field-level server errors move focus to the field instead.
    if (failure && failure.kind !== "invalid") failRef.current?.focus();
  }, [failure]);

  const visible = (k) => (touched[k] || attempted) && errors[k];

  const onChange = (e) => {
    const { name, value } = e.target;
    if (!startedTracked.current && name !== "website" && String(value || "").trim()) {
      startedTracked.current = true;
      trackContactStart();
    }
    setValues((v) => ({ ...v, [name]: value }));
    if (serverErrors[name]) {
      setServerErrors((s) => {
        const n = { ...s };
        delete n[name];
        return n;
      });
    }
  };
  const onBlur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));

  const fieldProps = (name, hintId) => {
    const err = visible(name);
    const described = [hintId, err ? `ctx-${name}-err` : ""].filter(Boolean).join(" ");
    return {
      id: `ctx-${name}`,
      name,
      value: values[name],
      onChange,
      onBlur,
      ref: (el) => {
        refs.current[name] = el;
      },
      "aria-invalid": err ? "true" : "false",
      "aria-describedby": described || undefined,
      "aria-required": REQUIRED.includes(name) ? "true" : undefined,
      className: "input",
    };
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;
    setAttempted(true);
    setFailure(null);
    const errs = validate(values);
    const firstBad = ORDER.find((k) => errs[k]);
    if (firstBad) {
      refs.current[firstBad]?.focus();
      return;
    }
    if (values.website) {
      setFailure({ kind: "blocked", message: "This inquiry couldn\u2019t be sent." });
      return;
    }
    const elapsed = Date.now() - startedAt.current;
    if (elapsed < MIN_FILL_MS) {
      setFailure({ kind: "fast", message: "That was quick! Please take a moment to check your details, then send again." });
      return;
    }
    setSending(true);
    try {
      const data = await submitInquiry(values, { elapsedMs: elapsed });
      // Only after the API confirms success — failed submits are not leads.
      trackContactSuccess({ source: values.service || "website" });
      setSent({ id: data?.id, first: values.name.trim().split(/\s+/)[0], email: values.email.trim() });
    } catch (err) {
      trackContactFail(err.kind || "failed");
      const fields = {};
      Object.entries(err.fields || {}).forEach(([k, msg]) => {
        if (SERVER_FIELD[k]) fields[SERVER_FIELD[k]] = msg;
      });
      setServerErrors(fields);
      setFailure({ kind: err.kind || "failed", message: err.message || "Your inquiry wasn\u2019t sent." });
      const firstServer = ORDER.find((k) => fields[k]);
      if (firstServer) refs.current[firstServer]?.focus();
    } finally {
      setSending(false);
    }
  };

  const reset = () => {
    setValues(EMPTY);
    setTouched({});
    setServerErrors({});
    setAttempted(false);
    setFailure(null);
    setSent(null);
    startedAt.current = Date.now();
    startedTracked.current = false;
    window.setTimeout(() => refs.current.name?.focus(), 0);
  };

  if (sent) {
    return (
      <div className="ctx-done" id="ctx-done" role="status" tabIndex={-1} ref={doneRef}>
        <span className="ctx-done__mark" aria-hidden="true">
          <svg viewBox="0 0 52 52">
            <circle cx="26" cy="26" r="24" />
            <path d="M15 27l7 7 15-16" />
          </svg>
        </span>
        <h3 className="ctx-done__title">Thank you{sent.first ? `, ${sent.first}` : ""}.</h3>
        <p>
          Your inquiry reached the AiMantra team
          {sent.id ? (
            <>
              {" "}
              (reference <strong>#{sent.id}</strong>)
            </>
          ) : null}
          . We&rsquo;ll get back to you at <strong>{sent.email}</strong>.
        </p>
        <button type="button" className="btn btn--ghost btn--sm" onClick={reset}>
          Send another inquiry
        </button>
      </div>
    );
  }

  const invalidCount = attempted ? ORDER.filter((k) => errors[k]).length : 0;
  const msgLen = values.message.trim().length;

  return (
    <form className="ctx-form" onSubmit={onSubmit} noValidate aria-describedby="ctx-form-note" aria-busy={sending}>
      <div className="ctx-form__progress" aria-hidden="true">
        <span style={{ "--done": doneCount / REQUIRED.length }} />
        <em>
          {doneCount} of {REQUIRED.length} required
        </em>
      </div>
      <p id="ctx-form-note" className="ctx-form__note">
        Fields marked <span aria-hidden="true">*</span>
        <span className="sr-only">with an asterisk</span> are required.
      </p>

      {invalidCount > 0 && (
        <p className="form-error ctx-form__summary" role="alert">
          Please check {invalidCount === 1 ? "the highlighted field" : `the ${invalidCount} highlighted fields`}.
        </p>
      )}

      <div className="ctx-grid">
        <Field name="name" label="Full Name" required error={visible("name")}>
          <input {...fieldProps("name")} type="text" autoComplete="name" placeholder="Your full name" maxLength={200} />
        </Field>
        <Field name="email" label="Work Email" required error={visible("email")}>
          <input
            {...fieldProps("email")}
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="name@company.com"
            spellCheck={false}
          />
        </Field>
        <Field name="phone" label="Phone Number" required error={visible("phone")}>
          <input {...fieldProps("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 ..." maxLength={24} />
        </Field>
        <Field name="company" label="Company Name" optional error={visible("company")}>
          <input {...fieldProps("company")} type="text" autoComplete="organization" placeholder="Where you work" maxLength={200} />
        </Field>
        <Field name="service" label="Service Interested In" required error={visible("service")} wide>
          <select {...fieldProps("service")}>
            <option value="">Choose a service</option>
            {SERVICES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Field>
        <Field name="budget" label="Project Budget" optional>
          <select {...fieldProps("budget")}>
            <option value="">Select a range</option>
            {BUDGETS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Field>
        <Field name="timeline" label="Project Timeline" optional>
          <select {...fieldProps("timeline")}>
            <option value="">When would you like to start?</option>
            {TIMELINES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Field>
        <Field
          name="message"
          label="Tell Us About Your Project"
          required
          error={visible("message")}
          wide
          hint={
            <span id="ctx-message-hint" className={`ctx-count${msgLen > MSG_MAX ? " is-over" : ""}`}>
              What you&rsquo;re planning, who it&rsquo;s for and anything you already know. {msgLen} / {MSG_MAX}
            </span>
          }
        >
          <textarea {...fieldProps("message", "ctx-message-hint")} rows={6} placeholder="A few lines is plenty to start." />
        </Field>
      </div>

      {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
      <div className="ctx-hp" aria-hidden="true">
        <label htmlFor="ctx-website">Website</label>
        <input id="ctx-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={values.website} onChange={onChange} />
      </div>

      {failure && (
        <div className="ctx-fail" role="alert" tabIndex={-1} ref={failRef}>
          <strong>{failure.message}</strong>
          {failure.kind !== "fast" && failure.kind !== "invalid" && failure.kind !== "blocked" && (
            <span>
              Your details are still in the form, so you can try again
              {siteEmail ? (
                <>
                  {" "}
                  or <a href={mailtoHref(siteEmail, values)}>email it to {siteEmail}</a> instead
                </>
              ) : null}
              .
            </span>
          )}
        </div>
      )}

      <div className="ctx-form__foot">
        <button type="submit" className="btn btn--brand ctx-submit" aria-disabled={sending ? "true" : undefined}>
          {sending ? (
            <>
              <span className="spinner" aria-hidden="true" /> Sending&hellip;
            </>
          ) : (
            <>
              Send Project Inquiry <Arrow />
            </>
          )}
        </button>
        <span className="sr-only" aria-live="polite">
          {sending ? "Sending your inquiry" : ""}
        </span>
      </div>
    </form>
  );
}

function Field({ name, label, required, optional, error, hint, wide, children }) {
  return (
    <div className={`field ctx-field${wide ? " ctx-field--wide" : ""}${error ? " has-error" : ""}`}>
      <label className="field__label" htmlFor={`ctx-${name}`}>
        {label}
        {required && <em aria-hidden="true">*</em>}
        {optional && <span className="ctx-opt">Optional</span>}
      </label>
      {children}
      {hint}
      {error && (
        <span className="ctx-err" id={`ctx-${name}-err`}>
          {error}
        </span>
      )}
    </div>
  );
}
