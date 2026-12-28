/**
 * Projects page + project-detail copy.
 *
 * Every statement here comes from one of two places:
 *   - repo data: src/data/work.js (summary, built, services, sector, type, url)
 *   - the live product itself (its public pages, meta description and
 *     public front-end code), checked December 2026.
 * No metrics, testimonials, client results or invented features.
 * The `sources` field on each project records where its copy came from.
 */
import { useEffect, useState } from "react";
import { mapAssets } from "../../ui/asset";
import { byId as STATIC_BY_ID } from "../../data/work";
import { useCmsProjectMap } from "../../data/cms";

const byId = mapAssets(STATIC_BY_ID);
const c = (name) => `/work/cases/${name}`;

/*
 * Detail layer for the six featured products. Core text (name, sector,
 * type, summary, built, services, url, host, note) comes from the CMS via
 * useCmsProjectMap(), falling back to work.js, so edits made in the admin
 * show up here. Layout, media and project chapters live below.
 */
const DEFS = [
  {
    id: "ayurmuni",
    layout: "feature",
    aliases: ["ayur-muni"],
    industry: "Healthcare · Ayurveda",
    industryKey: "healthcare",
    tagline: "Ayurvedic care online: verified doctors, Prakriti, diet and yoga in one place.",
    challenge:
      "Someone looking for Ayurvedic care needs a doctor they can trust, an understanding of their own constitution and a routine they can actually follow. AyurMuni brings these together: on the live site, people consult verified Ayurvedic doctors online, shop authentic Ayurvedic products and medicines, and follow personalised diet and yoga plans.",
    approach:
      "The product is organised around what a visitor is looking for. The navigation leads with Prakriti, Doctors, Diet, Products, Yoga and Health Concerns, and doctors are listed with their names and MD Ayurveda qualifications before anyone books.",
    solution:
      "One platform for consultation, self-assessment and everyday care, on the web and on mobile: verified doctors, Prakriti assessment, medicines and products, diet and yoga programmes, and care-plan packages.",
    stack: ["React", "Vite"],
    hero: { src: "/work/ayurmuni-desktop.webp", w: 1600, h: 1000 },
    phone: { src: "/work/ayurmuni-mobile.webp", alt: byId.ayurmuni.mobileAlt },
    peeks: [
      {
        src: "/about/ayurmuni-04.jpg",
        w: 1200,
        h: 520,
        label: "Doctors",
        alt: "AyurMuni doctor listings with names and MD Ayurveda qualifications",
      },
      { src: "/about/ayurmuni-03.jpg", w: 1200, h: 460, label: "Health concerns", alt: "AyurMuni health-concern categories" },
      { src: "/about/ayurmuni-08.jpg", w: 1180, h: 520, label: "Medicines", alt: "AyurMuni medicines and products catalogue" },
    ],
    gallery: [
      { src: "/work/ayurmuni-desktop.webp", w: 1600, h: 1000, label: "Home", alt: byId.ayurmuni.alt },
      {
        src: "/about/ayurmuni-01.jpg",
        w: 1280,
        h: 800,
        label: "Care programmes",
        alt: "AyurMuni home banner: Ayurvedic care for concerns such as obesity, diabetes and thyroid, with a body-type test",
      },
      {
        src: "/about/ayurmuni-04.jpg",
        w: 1200,
        h: 520,
        label: "Doctors",
        alt: "AyurMuni doctor listings with names and MD Ayurveda qualifications",
      },
      { src: "/about/ayurmuni-03.jpg", w: 1200, h: 460, label: "Health concerns", alt: "AyurMuni health-concern categories" },
      { src: "/about/ayurmuni-07.jpg", w: 1180, h: 420, label: "Featured brands", alt: "AyurMuni featured brands and doctors" },
      { src: "/about/ayurmuni-08.jpg", w: 1180, h: 520, label: "Medicines", alt: "AyurMuni medicines and products catalogue" },
    ],
    reel: { src: "/work/reel-ayurmuni.mp4", poster: "/work/reel-ayurmuni.webp", alt: "Screen recording of the AyurMuni website" },
    preview: "/ayurmuni-preview/index.html",
    sources: { repo: "work.js summary, built, services", live: "ayurmuni.com meta description and navigation" },
  },
  {
    id: "consultai",
    layout: "stage",
    aliases: ["consult-ai"],
    industry: "AI · Infrastructure tenders",
    industryKey: "ai",
    tagline: "Tender intelligence for infrastructure contractors and consultants.",
    /* Workflow steps as named on civilmantra.consult-ai.in */
    steps: [
      "Discover tenders",
      "Examine tender specifications",
      "Evaluate bid documentation & costing",
      "Expert consultation & guidance",
      "Value engineering",
      "Analytics & insights",
    ],
    challenge:
      "Civil tenders run to long RFP documents. Before a contractor can decide whether to bid, someone has to find the right tenders and pull out what each one asks for, such as turnover in the last five years, similar work experience and bid capacity.",
    approach:
      "Put AI where the reading happens and keep engineers in the loop. Consult AI extracts RFP criteria and scope, and engineers review what the AI extracts before it shapes a bid or no-bid decision.",
    solution:
      "One workspace from discovery to bid strategy: discover tenders, examine tender specifications, evaluate bid documentation and costing, get expert guidance, request value engineering and read bid analytics.",
    stack: ["React"],
    hero: { src: "/work/consultai-desktop.webp", w: 1600, h: 1000 },
    phone: { src: "/work/consultai-mobile.webp", alt: byId.consultai.mobileAlt },
    reel: {
      src: "/work/reel-consultai.mp4",
      poster: "/work/reel-consultai.webp",
      alt: "Screen recording of the Consult AI platform",
    },
    workflow: {
      src: "/about/consultai-workflow.webp",
      w: 1301,
      h: 358,
      alt: "Consult AI workflow: discover tenders, examine specifications, evaluate bid documentation and costing, expert consultation, value engineering, analytics",
    },
    gallery: [
      { src: "/work/consultai-desktop.webp", w: 1600, h: 1000, label: "Landing page", alt: byId.consultai.alt },
      {
        src: "/about/consultai-workflow.webp",
        w: 1301,
        h: 358,
        label: "Workflow",
        alt: "Consult AI workflow from tender discovery to analytics",
      },
    ],
    sources: {
      repo: "work.js summary, built, services, note; reel-consultai.mp4",
      live: "civilmantra.consult-ai.in product copy",
    },
  },
  {
    id: "hrms",
    layout: "compact",
    aliases: ["cipl-hrms"],
    industry: "Human Resources",
    industryKey: "hr",
    tagline: "Employee records, attendance, leave and payroll in one secure system.",
    challenge:
      "HR work at CIPL touches every employee: their records, their attendance, their leave and their pay. Those workflows needed to sit in one secure place, with access controlled by role.",
    approach:
      "Security first. The portal opens on a sign-in, and role-based access decides what each person can open. Records, attendance, leave and payroll workflows live side by side in the same system.",
    solution:
      "A custom HR system for the CIPL team, covering employee records, attendance, leave workflows and payroll workflows behind role-based access.",
    stack: ["React", "Recharts", "jsPDF"],
    hero: { src: "/work/hrms-dashboard.png", w: 1460, h: 662 },
    phone: { src: "/work/hrms-mobile.webp", alt: byId.hrms.mobileAlt },
    screens: [
      {
        src: "/work/hrms-dashboard.png",
        w: 1460,
        h: 662,
        label: "Dashboard",
        alt: byId.hrms.screens[0].alt,
      },
      {
        src: "/work/hrms-attendance.png",
        w: 1501,
        h: 672,
        label: "Attendance",
        alt: byId.hrms.screens[1].alt,
      },
      {
        src: "/work/hrms-tickets.png",
        w: 1024,
        h: 485,
        label: "Tickets",
        alt: byId.hrms.screens[2].alt,
      },
    ],
    gallery: [
      { src: "/work/hrms-dashboard.png", w: 1460, h: 662, label: "Dashboard", alt: byId.hrms.screens[0].alt },
      { src: "/work/hrms-attendance.png", w: 1501, h: 672, label: "Attendance", alt: byId.hrms.screens[1].alt },
      { src: "/work/hrms-tickets.png", w: 1024, h: 485, label: "Tickets", alt: byId.hrms.screens[2].alt },
    ],
    sources: { repo: "work.js summary, built, services, screens", live: "HRMS product screens (dashboard, attendance, tickets)" },
  },
  {
    id: "bd",
    /* Same panel + desktop/phone language as HRMS — the old full-bleed "wide" layout fought the rest of the page. */
    layout: "compact",
    aliases: ["business-development", "bd-portal"],
    industry: "Business Development · Bidding",
    industryKey: "business",
    tagline: "Every bid, from tender notice to final submission.",
    card: "One register for the team to find opportunities, decide what to bid on and deliver complete proposals before the deadline.",
    overview:
      "One register for the team to find opportunities, decide what to bid on and deliver complete proposals before the deadline. " +
      "Search Tender gathers central, state and other portal links such as eProcure, Defence and IREPS, and the Tender Dashboard follows the pipeline from New Tenders to Financial.",
    challenge:
      "Tender notices are published across central, state and other portals. A bidding team has to keep checking them, decide which opportunities are worth pursuing, and keep every proposal moving towards submission.",
    approach:
      "The portal follows the bid itself: discover tenders, evaluate the bid, prepare the proposal, submit on time. At evaluation the team reviews eligibility, scope and competition, then records the bid or no-bid decision. Access is role-based, and every sign-in is tied to an employee account.",
    solution:
      "Search Tender keeps the portal links in one page with last-opened tracking. The Tender Dashboard shows the pipeline from New Tenders through Finalized, Bid Prep, Submitted, Tech Open and Financial, with conversion stats, sector and tender-type views, a trend chart and an EMD tracker.",
    stack: ["React", "jsPDF"],
    screensRatio: "1355 / 586",
    hero: { src: c("bd-dashboard.webp"), w: 1355, h: 586 },
    screens: [
      { src: c("bd-dashboard.webp"), w: 1355, h: 586, label: "Tender Dashboard", alt: byId.bd.screens[0].alt },
      { src: c("bd-search.webp"), w: 1358, h: 512, label: "Search Tender", alt: byId.bd.screens[1].alt },
    ],
    /* Sign-in is mobile / detail extra — not a third switcher tab (wrong aspect in the ultrawide frame). */
    extra: {
      src: c("bd-signin.webp"),
      w: 1440,
      h: 900,
      label: "Sign in",
      alt: "Business Development Portal sign-in: discover tenders, evaluate the bid, prepare the proposal, submit on time",
    },
    phone: { src: "/work/bd-mobile.webp", alt: byId.bd.mobileAlt },
    /* The BD screen recording lives in work.js; the detail page uses the still screens instead. */
    reel: null,
    sources: { repo: "work.js summary, built, services, screens", live: "businessdevelopment.aimantra.co sign-in page copy" },
  },
  {
    id: "dpr",
    layout: "split",
    aliases: ["dpr-portal"],
    industry: "Enterprise · Project reporting",
    industryKey: "enterprise",
    tagline: "Project reporting for railways, highways and ropeways.",
    card: "A dashboard tracks project status, budget and payments. Project Details opens each section with billing progress, and an EOT Timeline records extensions of time.",
    challenge:
      "Each project in a railway, highway and ropeway portfolio carries its own status, budget, payments and schedule, and the portfolio still has to be reported as a whole.",
    approach:
      "Start with the whole portfolio, then go deeper. The dashboard opens on totals and payments, each project has its own details and billing progress, and extensions of time sit on an EOT Timeline.",
    solution:
      "A dashboard with projects completed, in progress and not started, total budget and amount to be billed, a payment summary, overall progress, status distribution and a sector budget split. Project Details shows section cost, LOA date, billing progress and balances. An EOT Timeline records extensions against the scheduled completion.",
    stack: ["React"],
    hero: { src: c("dpr-dashboard.png"), w: 1487, h: 672 },
    screens: [
      { src: c("dpr-dashboard.png"), w: 1487, h: 672, label: "Dashboard", alt: byId.dpr.screens[0].alt },
      { src: c("dpr-railways.png"), w: 1600, h: 632, label: "Project Details", alt: byId.dpr.screens[1].alt },
      { src: c("dpr-letters.png"), w: 1496, h: 672, label: "EOT Timeline", alt: byId.dpr.screens[2].alt },
    ],
    extra: { src: "/work/dpr-signin.webp", w: 750, h: 670, label: "Sign in", alt: "DPR Portal sign-in screen" },
    sources: {
      repo: "work.js summary, built, services, screens",
      live: "dpr.aimantra.co sign-in page and public front-end code",
    },
  },
  {
    id: "pms",
    layout: "compact",
    aliases: ["pms-portal"],
    industry: "Enterprise · Project management",
    industryKey: "enterprise",
    tagline: "Projects, contractors, letters and fleet tracking in one portal.",
    card: "Manage every project from one register: billing, COS, EOT and letters at portfolio level, contractor-wise execution inside each project, plus dedicated letter tracking and vehicle billing.",
    challenge:
      "Infrastructure consultancy teams manage dozens of active projects simultaneously across contractors, letters, extensions of time, changes of scope and site vehicles. Keeping billing, correspondence, GFC drawings and fleet logs aligned requires one structured workspace instead of scattered trackers.",
    approach:
      "Organise everything around the project record. Start from the All Projects register showing billing, COS, EOT and letter counts side by side, then drill into Project Details by contractor view, with dedicated modules for Letter Tracking and Vehicle management.",
    solution:
      "Four connected views in one enterprise portal: All Projects with contractor-level billing, COS, EOT and letter summaries; Project Details with tabs for contractor details, site progress, bills, GFC drawings, milestones, EOT, COS and letters; Letter Tracking with multi-filter search, bulk documents, stats and TAT duration; and Vehicle Tracking covering logs, BOQ rates, documents, bulk upload and billing.",
    stack: ["React"],
    screensRatio: "1917 / 911",
    hero: { src: c("pms-all-projects.png"), w: 1917, h: 910 },
    screens: [
      { src: c("pms-all-projects.png"), w: 1917, h: 910, label: "All Projects", alt: byId.pms.screens[0].alt },
      { src: c("pms-project-details.jpg"), w: 1912, h: 905, label: "Project Details", alt: byId.pms.screens[1].alt },
      { src: c("pms-letter-tracking.jpg"), w: 1917, h: 911, label: "Letter Tracking", alt: byId.pms.screens[2].alt },
      { src: c("pms-vehicle-details.jpg"), w: 1917, h: 910, label: "Vehicle Tracking", alt: byId.pms.screens[3].alt },
    ],
    gallery: [
      { src: c("pms-all-projects.png"), w: 1917, h: 910, label: "All Projects", alt: byId.pms.screens[0].alt },
      { src: c("pms-project-details.jpg"), w: 1912, h: 905, label: "Project Details", alt: byId.pms.screens[1].alt },
      { src: c("pms-letter-tracking.jpg"), w: 1917, h: 911, label: "Letter Tracking", alt: byId.pms.screens[2].alt },
      { src: c("pms-vehicle-details.jpg"), w: 1917, h: 910, label: "Vehicle Tracking", alt: byId.pms.screens[3].alt },
    ],
    sources: {
      repo: "work.js summary, built, services, screens",
      live: "PMS Portal product screens (All Projects, Project Details, Letter Tracking, Vehicle Tracking)",
    },
  },
];

export const INDUSTRIES = [
  {
    key: "healthcare",
    name: "Healthcare",
    line: "Consultations, self-assessment and care routines people can follow.",
    ids: ["ayurmuni"],
  },
  {
    key: "business",
    name: "Business Management",
    line: "Pipelines, registers and decisions, so a team knows what to work on next.",
    ids: ["bd"],
  },
  {
    key: "hr",
    name: "Human Resources",
    line: "Records, attendance, leave and payroll behind role-based access.",
    ids: ["hrms"],
  },
  {
    key: "enterprise",
    name: "Enterprise Solutions",
    line: "Portals that bring a whole portfolio of projects, budgets and letters into one view.",
    ids: ["dpr", "pms", "bd", "hrms"],
  },
  {
    key: "ai",
    name: "AI-Powered Experiences",
    line: "AI that reads long documents, with people reviewing what it extracts.",
    ids: ["consultai"],
  },
];


/** Detail-layer media paths → AWS when REACT_APP_ASSET_BASE_URL is set. */
const DETAIL = mapAssets(DEFS);
const list = (v) =>
  Array.isArray(v)
    ? v
    : String(v || "")
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

const isEmpty = (v) =>
  v === undefined || v === null || v === "" ||
  (Array.isArray(v) && v.length === 0) ||
  (typeof v === "object" && v !== null && !Array.isArray(v) && Object.keys(v).length === 0);

function canonical(v) {
  if (Array.isArray(v)) return v.map(canonical);
  if (v && typeof v === "object") {
    return Object.keys(v).sort().reduce((out, k) => {
      out[k] = canonical(v[k]);
      return out;
    }, {});
  }
  return v;
}

function same(a, b) {
  if (isEmpty(a) && isEmpty(b)) return true;
  return JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
}

function dimensions(ratio, fallback = { w: 1600, h: 1000 }) {
  const parts = String(ratio || "").split(/[/:]/).map((x) => Number(x.trim()));
  return parts.length === 2 && parts[0] > 0 && parts[1] > 0 ? { w: parts[0], h: parts[1] } : fallback;
}

function media(v, p, label = "") {
  if (!v) return null;
  if (typeof v === "string") return { src: v, w: 1600, h: 1000, label, alt: p.alt || `${p.name || p.id} screen` };
  if (typeof v !== "object" || !v.src) return null;
  const size = v.w && v.h ? { w: v.w, h: v.h } : dimensions(v.ratio);
  return { ...v, ...size, label: v.label || label, alt: v.alt || p.alt || "" };
}

/** Preserve specialized images when screens are reordered or only their text changes. */
function mergeScreens(b, original, def) {
  const current = Array.isArray(b.screens) ? b.screens : [];
  const before = Array.isArray(original.screens) ? original.screens : [];
  const details = def.screens || [];
  const used = new Set();
  const result = current.map((screen, i) => {
    if (!screen || typeof screen !== "object") return media(screen, b);
    let match = before.findIndex((o, j) => !used.has(j) && o.src === screen.src);
    if (match < 0 && i < before.length && !used.has(i) && !current.some((x) => x && x.src === before[i].src)) match = i;
    if (match < 0 || !details[match]) return media(screen, b);
    used.add(match);
    const out = { ...details[match] };
    const prev = before[match];
    Object.keys({ ...prev, ...screen }).forEach((k) => {
      if (same(prev[k], screen[k])) return;
      out[k] = screen[k];
      if (k === "ratio") Object.assign(out, dimensions(screen.ratio));
      if (k === "label" && out.tab !== undefined && same(prev.tab, screen.tab)) out.tab = screen.label;
    });
    return out.src ? out : null;
  }).filter(Boolean);
  return result.length ? result : null;
}

function merge(base, def) {
  const b = base || {};
  const original = byId[def.id] || {};
  const changed = (field) => b[field] !== undefined && !same(b[field], original[field]);
  const out = {
    ...b,
    ...def,
    name: b.name || def.id,
    short: b.short || "",
    sector: b.sector || "",
    type: b.type || "",
    summary: b.summary || "",
    overview: def.overview || b.summary || "",
    built: list(b.built),
    services: list(b.services),
    url: b.url || "",
    host: b.host || "",
    note: b.note || "",
    alt: b.alt || `${b.name || def.id} screen`,
    mobileAlt: b.mobileAlt || "",
    screensRatio: def.screensRatio || b.screensRatio || null,
    caption: b.caption || def.caption || "",
    screens: def.screens || null,
    extra: def.extra || null,
    workflow: def.workflow || null,
    reel: def.reel || null,
  };

  if (changed("summary")) {
    out.overview = b.summary || "";
    if (def.card) out.card = b.summary || "";
  }
  if (changed("sector")) out.industry = b.sector || "";
  if (changed("screensRatio")) out.screensRatio = b.screensRatio || null;

  if (changed("screens")) {
    out.screens = mergeScreens(b, original, def);
    if (def.gallery) {
      const previous = new Set((def.screens || []).map((s) => s.src));
      const remaining = def.gallery.filter((g) => !previous.has(g.src));
      out.gallery = [...(out.screens || []), ...remaining];
    }
    // The projects strip uses the hero image; follow the first screen when that image was removed.
    if (def.screens && def.screens[0]?.src === def.hero.src) {
      const first = (out.screens || []).find((s) => s.src === def.hero.src);
      if (!first) out.hero = out.screens ? { src: out.screens[0].src, w: out.screens[0].w, h: out.screens[0].h } : { src: b.desktop || "", w: 1600, h: 1000 };
    }
  }

  if (changed("desktop")) {
    const next = { src: b.desktop || "", w: 1600, h: 1000 };
    out.hero = next;
    const replace = (items) =>
      items
        .map((item) => (item.src === def.hero.src ? { ...item, ...next, alt: out.alt } : item))
        .filter((item) => item.src);
    if (!changed("screens") && out.screens) {
      const screens = replace(out.screens);
      out.screens = screens.length ? screens : null;
    }
    if (out.gallery) out.gallery = replace(out.gallery);
  }

  if (changed("mobile") || changed("mobileAlt")) {
    const src = changed("mobile") ? b.mobile : def.phone?.src;
    out.phone = src ? { ...(def.phone || {}), src, alt: b.mobileAlt || `${b.name || def.id} on a phone` } : null;
  }

  if (changed("reel") || changed("poster")) {
    const src = changed("reel") ? b.reel : def.reel?.src;
    out.reel = src
      ? {
          ...(def.reel || {}),
          src,
          poster: changed("poster") ? b.poster || b.desktop : def.reel?.poster || b.poster || b.desktop,
          alt: def.reel?.alt || `Screen recording of ${b.name || def.id}`,
        }
      : null;
  }

  if (changed("workflow")) {
    out.workflow = media(b.workflow, b, "Workflow");
    if (def.workflow && out.gallery) {
      out.gallery = out.gallery
        .map((g) => (g.src === def.workflow.src ? (out.workflow ? { ...g, ...out.workflow, label: g.label } : null) : g))
        .filter(Boolean);
    }
  }
  if (changed("extra")) {
    out.extra = media(b.extra, b);
    if (def.gallery) {
      out.gallery = out.gallery.filter((g) => !def.extra || g.src !== def.extra.src);
      if (out.extra) out.gallery.push(out.extra);
    }
  }
  return out;
}

/** A project added in the admin that has no hand-made detail layer yet. */
function generic(p) {
  const screens = (Array.isArray(p.screens) ? p.screens : []).map((s) => media(s, p)).filter(Boolean);
  const extra = media(p.extra, p);
  return {
    ...p,
    aliases: [],
    layout: "generic",
    industry: p.sector || "",
    industryKey: "",
    tagline: "",
    overview: p.summary || "",
    built: list(p.built),
    services: list(p.services),
    stack: [],
    hero: { src: p.desktop, ...dimensions(p.screensRatio) },
    phone: p.mobile ? { src: p.mobile, alt: p.mobileAlt || `${p.name} on a phone` } : null,
    gallery: [...screens, ...(extra ? [extra] : [])],
    screens: screens.length ? screens : null,
    extra,
    workflow: media(p.workflow, p, "Workflow"),
    reel: p.reel ? { src: p.reel, poster: p.poster || p.desktop, alt: p.alt || `${p.name} screen recording` } : null,
    alt: p.alt || `${p.name} screen`,
  };
}

/** Projects in CMS order, with the built-in detail layout attached by ID. */
export function useCases() {
  const { projects, fromApi } = useCmsProjectMap();
  const defs = Object.fromEntries(DETAIL.map((d) => [d.id, d]));
  const cases = projects
    .filter((p) => p && p.id && (defs[p.id] || p.desktop))
    .map((p) => (defs[p.id] ? merge(p, defs[p.id]) : generic(p)));
  const caseById = {};
  cases.forEach((x) => {
    (x.aliases || []).forEach((a) => {
      caseById[a] = x;
    });
  });
  cases.forEach((x) => {
    caseById[x.id] = x;
  });
  return { cases, caseById, fromApi };
}

/** true for a short moment after mount: lets a CMS-only project load before a 404 shows. */
export function useGrace(ms = 2500) {
  const [waiting, setWaiting] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setWaiting(false), ms);
    return () => clearTimeout(t);
  }, [ms]);
  return waiting;
}
