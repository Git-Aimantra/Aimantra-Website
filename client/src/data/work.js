/**
 * AiMantra's real work. Screens and reels under /public/work are from the live
 * products. Nothing here is invented: no client logos, metrics or testimonials.
 * Update this file when a project changes.
 */

const w = (name) => `/work/${name}`;

export const PROJECTS = [
  {
    id: "ayurmuni",
    name: "AyurMuni",
    sector: "Healthcare & wellness",
    type: "Consumer platform · Web + mobile",
    year: "Live",
    summary:
      "An Ayurveda platform where people consult verified MD Ayurveda doctors online, understand their Prakriti, and follow personalised diet, yoga and care plans.",
    built: [
      "Online doctor consultations",
      "Prakriti (body-type) assessment",
      "Health-concern discovery",
      "Care-plan packages",
      "Diet and yoga programmes",
      "Medicines and products catalogue",
    ],
    services: ["Website", "Web application", "Mobile experience"],
    url: "https://www.ayurmuni.com/",
    host: "ayurmuni.com",
    desktop: w("ayurmuni-desktop.webp"),
    mobile: w("ayurmuni-mobile.webp"),
    reel: w("reel-ayurmuni.mp4"),
    poster: w("reel-ayurmuni.webp"),
    alt: "AyurMuni home page: personalised Ayurvedic care with MD Ayurveda doctors",
    mobileAlt: "AyurMuni on a phone: consultations and health concerns",
  },
  {
    id: "consultai",
    name: "Consult AI",
    sector: "Infrastructure & civil engineering",
    type: "AI platform · Web application",
    year: "Live",
    summary:
      "A tender-intelligence workspace for infrastructure contractors and consultants. It surfaces relevant civil tenders, extracts RFP criteria and supports bid or no-bid decisions, with engineers reviewing what the AI extracts.",
    built: [
      "Tender discovery and filtering",
      "Instant RFP criteria extraction",
      "Bid documentation and costing",
      "Value-engineering requests",
      "Bid analytics and insights",
    ],
    services: ["Web application", "Applied AI"],
    note: "A CivilMantra product",
    url: "https://civilmantra.consult-ai.in/",
    host: "civilmantra.consult-ai.in",
    desktop: w("consultai-desktop.webp"),
    mobile: w("consultai-mobile.webp"),
    reel: w("reel-consultai.mp4"),
    poster: w("reel-consultai.webp"),
    workflow: "/about/consultai-workflow.webp",
    alt: "Consult AI landing page: find, evaluate and win the right civil tenders",
    mobileAlt: "Consult AI on a phone",
  },
  {
    id: "hrms",
    name: "HRMS",
    short: "HRMS",
    sector: "HR & workforce",
    type: "Enterprise portal · Custom software",
    year: "Live",
    summary:
      "Employee records, attendance, leave and payroll workflows in one secure system for the CIPL team.",
    built: ["Employee records", "Attendance", "Leave workflows", "Payroll workflows", "Role-based access"],
    services: ["Custom software", "Web application"],
    url: "https://cipl.aimantrahrms.com/",
    host: "cipl.aimantrahrms.com",
    caseStudy: "/projects/hrms",
    desktop: w("hrms-dashboard.png"),
    mobile: w("hrms-mobile.webp"),
    screensRatio: "1460 / 662",
    screens: [
      {
        src: w("hrms-dashboard.png"),
        alt: "HRMS dashboard: attendance summary, December calendar, today's check-in and star performance scores",
        ratio: "1460 / 662",
        label: "Dashboard",
      },
      {
        src: w("hrms-attendance.png"),
        alt: "HRMS My Attendance: on-time and present totals, behaviour overview and attendance history filters",
        ratio: "1501 / 672",
        label: "Attendance",
      },
      {
        src: w("hrms-tickets.png"),
        alt: "HRMS Raise a Ticket Request: title, ticket for, description and screenshot attachment on My Tickets",
        ratio: "1024 / 485",
        label: "Tickets",
      },
    ],
    alt: "HRMS dashboard with attendance calendar and performance scores",
    mobileAlt: "HRMS sign-in on a phone",
  },
  {
    id: "bd",
    name: "Business Development Portal",
    short: "BD Portal",
    sector: "Business development & bidding",
    type: "Enterprise portal · Custom software",
    year: "Live",
    summary:
      "A tender-management workspace. Search Tender gathers central, state and other portal links such as eProcure, Defence and IREPS, with last-opened tracking. The Tender Dashboard follows the pipeline from New Tenders to Finalized, Bid Prep, Submitted, Tech Open and Financial, with conversion stats, sector and tender-type views, a trend chart and an EMD tracker.",
    built: [
      "Last-opened tender tracking",
      "Pipeline from New Tenders to Financial",
      "Conversion stats and trend chart",
      "Sector and tender-type distribution",
      "EMD tracker",
    ],
    services: ["Custom software", "Web application"],
    url: "https://businessdevelopment.aimantra.co/",
    host: "businessdevelopment.aimantra.co",
    desktop: w("bd-tender-dashboard.png"),
    mobile: w("bd-mobile.webp"),
    reel: w("reel-bd.mp4"),
    poster: w("reel-bd.webp"),
    /* Screen recording moves quickly; play slower so the UI is readable. */
    reelRate: 0.65,
    /* Ultrawide capture (same frame as the Tender Dashboard screenshot): don't crop it. */
    reelRatio: "1355 / 586",
    /* One frame for all BD screens: the taller of the two captures, so neither is cropped. */
    screensRatio: "1355 / 586",
    screens: [
      {
        src: w("bd-tender-dashboard.png"),
        alt: "Tender Dashboard: pipeline from New Tenders through Finalized, Bid Prep, Submitted, Tech Open and Financial, with conversion stats, sector and tender-type distribution, a trend chart and an EMD tracker",
        ratio: "1355 / 586",
        label: "Tender Dashboard",
      },
      {
        src: w("bd-search-tender.png"),
        alt: "Search Tender page: central, state and other tender portal links including eProcure, Defence and IREPS, with last-opened tracking",
        ratio: "1358 / 512",
        label: "Search Tender",
      },
    ],
    alt: "Business Development Portal Tender Dashboard, recorded from the live site",
    mobileAlt: "Business Development Portal sign-in on a phone",
    caption: "Recorded from the live Business Development Portal Tender Dashboard.",
  },
  {
    id: "dpr",
    name: "DPR Portal",
    short: "DPR Portal",
    sector: "Project reporting",
    type: "Enterprise portal · Custom software",
    year: "Live",
    summary:
      "A project-reporting portal for infrastructure work across railways, highways and ropeways. A dashboard tracks project status, budget and payments; each project opens into section details with billing progress; and an EOT Timeline records extensions of time against the LOA schedule.",
    built: [
      "Dashboard with project status, budget and payments",
      "Overall portfolio progress",
      "Status distribution and sector budget split",
      "Project and section details with billing progress",
      "EOT Timeline for extensions of time",
    ],
    services: ["Custom software", "Web application"],
    url: "https://www.dpr.aimantra.co/",
    host: "dpr.aimantra.co",
    desktop: w("dpr-project-dashboard.png"),
    /* One frame for all DPR screens: widest capture, so none is cropped (contain). */
    screensRatio: "1600 / 672",
    screens: [
      {
        src: w("dpr-project-dashboard.png"),
        alt: "DPR Portal dashboard: totals for projects, completed, in progress and not started, total budget and amount to be billed, payment summary, overall portfolio progress, status distribution, sector budget split and a project timeline",
        ratio: "1487 / 672",
        label: "Dashboard",
      },
      {
        src: w("dpr-railways-project-details.png"),
        alt: "DPR Portal project details for South Bypass 45m Overpass: section cost, LOA date, billing progress, and payment summary of claimed, received, deductions and balances",
        ratio: "1600 / 632",
        label: "Project Details",
        tab: "Project Details",
      },
      {
        src: w("dpr-letters-register.png"),
        alt: "DPR Portal EOT Timeline for South Bypass 45m Overpass: LOA date, scheduled completion, extension-of-time records and Add EOT action",
        ratio: "1496 / 672",
        label: "EOT Timeline",
        tab: "EOT Timeline",
      },
    ],
    alt: "DPR Portal dashboard showing project status, budget and payments",
  },
  {
    id: "pms",
    name: "PMS Portal",
    short: "PMS Portal",
    sector: "Project management",
    type: "Enterprise portal · Custom software",
    year: "Live",
    summary:
      "A project-management portal for infrastructure consultancy teams. Track every project with billing, COS, EOT and letter counts, open contractor-wise details covering site progress, bills, GFC drawings and milestones, manage letter tracking with TAT filters, and oversee project vehicles, logs and billing.",
    built: [
      "All Projects register with billing, COS, EOT and letter summaries",
      "Project Details with contractor view, site progress and milestones",
      "Contractor bills, billing details, GFC drawings, EOT and COS tabs",
      "Letter tracking with multi-filter search, bulk documents and TAT duration",
      "Vehicle tracking, logs, billing, BOQ rates and bulk upload",
    ],
    services: ["Custom software", "Web application"],
    url: "",
    host: "",
    desktop: w("pms-all-projects.png"),
    /* One frame for all PMS screens: tallest capture ratio, so none is cropped (contain). */
    screensRatio: "1917 / 911",
    screens: [
      {
        src: w("pms-all-projects.png"),
        alt: "PMS Portal All Projects view: project list with filters, Add Project action, total records count, contractor-wise billing cost, COS, EOT duration and letter counts split by total, pending and closed",
        ratio: "1917 / 910",
        label: "All Projects",
        tab: "All Projects",
      },
      {
        src: w("pms-project-details.jpg"),
        alt: "PMS Portal Project Details view for Sawai Madhopur: project code, status, location, client, project length, work type, contractor view and tabs for contractor details, site progress, contractor bills, billing details, GFC drawings, milestone, EOT, COS and letters",
        ratio: "1912 / 905",
        label: "Project Details",
        tab: "Project Details",
      },
      {
        src: w("pms-letter-tracking.jpg"),
        alt: "PMS Portal Letter Tracking view: filters by division, project, authority engineer, contractor, coordinator, letter type, exchange type, matter and date, with bulk document upload, downloads, stats pills and customizable table headings",
        ratio: "1917 / 911",
        label: "Letter Tracking",
        tab: "Letter Tracking",
      },
      {
        src: w("pms-vehicle-details.jpg"),
        alt: "PMS Portal Vehicle Tracking view: tabs for vehicle details, vehicle log detail and vehicle billing details, with project and vehicle filters, BOQ rate, document add/view, log access, Add Vehicle and Bulk Upload actions",
        ratio: "1917 / 910",
        label: "Vehicle Tracking",
        tab: "Vehicle Tracking",
      },
    ],
    alt: "PMS Portal All Projects view showing billing, COS, EOT and letter summaries",
  },
];

export const byId = Object.fromEntries(PROJECTS.map((p) => [p.id, p]));

/** Concept layouts kept from the earlier site, clearly labelled as demonstrations. */
export const CONCEPTS = [
  {
    id: "ecommerce",
    name: "E-commerce storefront",
    text: "Browsing a catalogue, reviewing a cart and walking through checkout.",
    image: "/projects/ecommerce.svg",
  },
  {
    id: "healthcare",
    name: "Healthcare management",
    text: "Appointments, patient records and day-to-day clinical coordination.",
    image: "/projects/healthcare.svg",
  },
  {
    id: "business-app",
    name: "Custom business application",
    text: "Requests, approvals and everyday operations in one place.",
    image: "/projects/business.svg",
  },
];
