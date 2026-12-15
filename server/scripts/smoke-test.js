/**
 * npm run smoke -- [baseUrl]
 * End-to-end check against a running API (default http://localhost:4000/api).
 * Needs SMOKE_EMAIL and SMOKE_PASSWORD (a superadmin login). Makes real changes:
 * saves the "faq" section unchanged, submits one test enquiry and deletes it again.
 * Run it against a local or staging database with MAIL_TRANSPORT=json or MAIL_ENABLED=false.
 */
require("../src/env");
const base = (process.argv[2] || process.env.SMOKE_BASE || "http://localhost:4000/api").replace(/\/+$/, "");
const email = process.env.SMOKE_EMAIL || process.env.SUPERADMIN_EMAIL;
const password = process.env.SMOKE_PASSWORD || process.env.SUPERADMIN_PASSWORD;
const origin = (process.env.SITE_ORIGIN || "http://localhost:3000").split(",")[0].trim();

let cookie = "";
let failures = 0;
const results = [];

async function call(method, path, body, extra = {}) {
  const headers = { Accept: "application/json", Origin: origin, ...(extra.headers || {}) };
  if (cookie) headers.Cookie = cookie;
  if (path.startsWith("/admin") && method !== "GET") headers["X-Requested-With"] = "aimantra-admin";
  let payload;
  if (body instanceof FormData) payload = body;
  else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }
  const res = await fetch(base + path, { method, headers, body: payload, redirect: "manual" });
  const set = res.headers.get("set-cookie");
  if (set) cookie = set.split(";")[0];
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* not JSON */
  }
  return { status: res.status, json, headers: res.headers };
}

async function step(name, fn) {
  try {
    const note = await fn();
    results.push(["PASS", name, note || ""]);
  } catch (err) {
    failures++;
    results.push(["FAIL", name, err.message]);
  }
}

function expect(cond, msg) {
  if (!cond) throw new Error(msg);
}

(async () => {
  if (!email || !password) {
    console.error("Set SMOKE_EMAIL and SMOKE_PASSWORD (or SUPERADMIN_EMAIL / SUPERADMIN_PASSWORD).");
    process.exit(2);
  }
  let enquiryId;
  let faq;

  await step("GET /health", async () => {
    const r = await call("GET", "/health");
    expect(r.status === 200 && r.json.ok, "status " + r.status);
    return "db " + r.json.db;
  });
  await step("GET /content returns every section", async () => {
    const r = await call("GET", "/content");
    expect(r.status === 200, "status " + r.status);
    const keys = Object.keys(r.json.sections || {});
    expect(keys.length >= 10, "only " + keys.length + " sections");
    expect(r.headers.get("etag"), "no ETag");
    faq = r.json.sections.faq;
    return keys.length + " sections";
  });
  await step("Admin routes need a login", async () => {
    const r = await call("GET", "/admin/dashboard");
    expect(r.status === 401, "status " + r.status);
  });
  await step("Wrong password is rejected", async () => {
    const r = await call("POST", "/admin/auth/login", { email, password: password + "-wrong" });
    expect(r.status === 401, "status " + r.status);
  });
  await step("Login", async () => {
    const r = await call("POST", "/admin/auth/login", { email, password });
    expect(r.status === 200 && cookie.startsWith("am_admin="), "status " + r.status);
  });
  await step("Writes without the CSRF header are refused", async () => {
    const res = await fetch(base + "/admin/content/faq", {
      method: "PUT",
      headers: { "Content-Type": "application/json", Cookie: cookie, Origin: origin },
      body: JSON.stringify({ data: faq }),
    });
    expect(res.status === 403, "status " + res.status);
  });
  await step("PUT /admin/content/faq", async () => {
    const r = await call("PUT", "/admin/content/faq", { data: faq });
    expect(r.status === 200 && r.json.updatedAt, "status " + r.status + " " + JSON.stringify(r.json));
  });
  await step("Shape check rejects a wrong type", async () => {
    const r = await call("PUT", "/admin/content/faq", { data: { ...faq, items: "not a list" } });
    expect(r.status === 400, "status " + r.status);
  });
  /* ---------- Dynamic content (navigation, SEO, page copy) and version history ---------- */
  let navbar;
  await step("GET /content includes the page sections", async () => {
    const r = await call("GET", "/content");
    const keys = Object.keys(r.json.sections || {});
    const missing = ["navbar", "seo", "homepage", "servicesPage", "projectsPage", "careerPage", "contactPage", "legal", "notFound"].filter((k) => !keys.includes(k));
    expect(!missing.length, "missing " + missing.join(", ") + " (run npm run db:seed)");
    navbar = r.json.sections.navbar;
    return keys.length + " sections";
  });
  await step("GET /admin/content lists every section", async () => {
    const r = await call("GET", "/admin/content");
    expect(r.status === 200 && Array.isArray(r.json), "status " + r.status);
    expect(r.json.length >= 26, "only " + r.json.length);
    return r.json.length + " sections";
  });
  await step("GET /admin/content/seo fills in new fields", async () => {
    const r = await call("GET", "/admin/content/seo");
    expect(r.status === 200 && r.json.data.pages && r.json.data.pages.home, "status " + r.status);
  });
  await step("Mixed-shape lists save (servicesPage unchanged)", async () => {
    const g = await call("GET", "/admin/content/servicesPage");
    const r = await call("PUT", "/admin/content/servicesPage", { data: g.json.data });
    expect(r.status === 200, "status " + r.status + " " + JSON.stringify(r.json).slice(0, 200));
  });
  let revisionId;
  await step("Admin edit shows on the public API", async () => {
    const edited = { ...navbar, ctaLabel: "Smoke test label" };
    const p = await call("PUT", "/admin/content/navbar", { data: edited });
    expect(p.status === 200, "put " + p.status);
    const r = await call("GET", "/content");
    expect(r.json.sections.navbar.ctaLabel === "Smoke test label", "public API still shows " + r.json.sections.navbar.ctaLabel);
  });
  await step("Version history keeps the previous version", async () => {
    const r = await call("GET", "/admin/content/navbar/revisions");
    expect(r.status === 200 && r.json.length >= 1, "status " + r.status);
    revisionId = r.json[0].id;
    const v = await call("GET", "/admin/content/navbar/revisions/" + revisionId);
    expect(v.status === 200 && v.json.data.ctaLabel === navbar.ctaLabel, "revision has " + (v.json && v.json.data && v.json.data.ctaLabel));
    return r.json.length + " version(s)";
  });
  await step("Restore the previous navigation", async () => {
    const v = await call("GET", "/admin/content/navbar/revisions/" + revisionId);
    const p = await call("PUT", "/admin/content/navbar", { data: v.json.data });
    expect(p.status === 200, "put " + p.status);
    const r = await call("GET", "/content");
    expect(r.json.sections.navbar.ctaLabel === navbar.ctaLabel, "not restored");
  });
  await step("Unknown section is a 404", async () => {
    const r = await call("GET", "/admin/content/nope");
    expect(r.status === 404, "status " + r.status);
  });
  await step("GET /admin/media", async () => {
    const r = await call("GET", "/admin/media");
    expect(r.status === 200 && Array.isArray(r.json), "status " + r.status);
    return r.json.length + " file(s)";
  });

  await step("POST /contact", async () => {
    const r = await call("POST", "/contact", {
      type: "contact",
      name: "Smoke Test",
      email: "smoke-test@example.com",
      company: "Smoke Co",
      message: "Service: Website Development\nPhone: +91 90000 00000\nBudget: Not specified\nTimeline: Not specified\n\nAutomated smoke test.",
      website: "",
      elapsed_ms: 5000,
    });
    expect(r.status === 201 && r.json.id, "status " + r.status + " " + JSON.stringify(r.json));
    enquiryId = r.json.id;
    return "id " + enquiryId;
  });
  await step("Contact validation returns field errors", async () => {
    const r = await call("POST", "/contact", { type: "contact", name: "", email: "nope", message: "", elapsed_ms: 5000 });
    expect(r.status === 400 && r.json.email, "status " + r.status);
  });
  await step("GET /admin/enquiries lists it", async () => {
    const r = await call("GET", "/admin/enquiries?q=smoke-test");
    expect(r.status === 200, "status " + r.status);
    const row = r.json.items.find((e) => e.id === enquiryId);
    expect(row, "not found");
    return "admin mail " + row.adminMailStatus + ", reply " + row.replyMailStatus;
  });
  await step("Mark read and delete the test enquiry", async () => {
    const a = await call("PATCH", "/admin/enquiries/" + enquiryId, { status: "read" });
    expect(a.status === 200 && a.json.status === "read", "patch " + a.status);
    const d = await call("DELETE", "/admin/enquiries/" + enquiryId);
    expect(d.status === 200, "delete " + d.status);
  });
  await step("GET /admin/dashboard", async () => {
    const r = await call("GET", "/admin/dashboard");
    expect(r.status === 200 && r.json.enquiries, "status " + r.status);
    return "mail " + (r.json.mail.configured ? "configured" : "not configured") + ", storage " + r.json.storage;
  });
  await step("Mail template preview", async () => {
    const s = await call("GET", "/admin/settings/mail");
    const p = await call("POST", "/admin/settings/mail/preview", { templates: s.json.templates });
    expect(p.status === 200 && /<html/i.test(p.json.autoReply.html), "status " + p.status);
  });
  await step("Logout", async () => {
    const r = await call("POST", "/admin/auth/logout");
    expect(r.status === 200, "status " + r.status);
    cookie = "";
    const me = await call("GET", "/admin/auth/me");
    expect(me.status === 401, "still signed in");
  });

  for (const [s, n, note] of results) console.log(s + "  " + n + (note ? "  (" + note + ")" : ""));
  console.log(failures ? failures + " check(s) failed" : "All " + results.length + " checks passed");
  process.exit(failures ? 1 : 0);
})();
