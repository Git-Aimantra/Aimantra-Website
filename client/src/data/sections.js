/**
 * Homepage and footer copy that used to be hard-coded inside the components.
 * It is the built-in (fallback) content; the live values come from the CMS
 * (see data/content.js). Keep the text here identical to what the site shows.
 */

export const HERO = {
  liveLabel: "Live in production",
  film: {
    /* Desktop (>1024): landscape cover framing */
    webm: "",
    mp4: "/media/aimantra-spark-hero-1080p-enhanced.mp4",
    /* Tablet (768–1024): same composition until a tablet-framed encode exists */
    webmTablet: "",
    mp4Tablet: "/media/aimantra-spark-hero-1080p-enhanced.mp4",
    /* Mobile (≤767): same composition until a portrait-framed encode exists */
    webmMobile: "",
    mp4Mobile: "/media/aimantra-spark-hero-1080p-enhanced.mp4",
    /* Legacy aliases (fallbacks used by older CMS saves) */
    webmSmall: "",
    mp4Small: "/media/aimantra-spark-hero-1080p-enhanced.mp4",
    posterAvif: "/media/spark-hero-poster.avif",
    poster: "/media/spark-hero-poster.webp",
    posterJpg: "/media/spark-hero-poster.jpg",
    posterSmall: "/media/spark-hero-poster-960.webp",
    posterSmallJpg: "/media/spark-hero-poster-960.jpg",
  },
  /* Festive countdown on the homepage hero: counts down to local midnight on
     1 Jan 2027, wishes Happy New Year until 7 Jan, then hides itself. */
  newYear: {
    enabled: true,
    label: "Countdown to 2027",
  },
};

/**
 * The statement, split into phrases so the key ones can carry an accent:
 *   c: "em" = italic in brand blue; glue = no space before the phrase.
 */
export const STATEMENT = {
  eyebrow: "The platform",
  phrases: [
    { t: "Every infrastructure project follows one chain: projects, people, management, coordination and tracking.", c: "", glue: false },
    { t: "AI Mantra connects all of it, from the first opportunity to the final reimbursement,", c: "", glue: false },
    { t: "in", c: "", glue: false },
    { t: "one connected platform.", c: "em", glue: true },
  ],
  subheading: "How it fits together",
  pillars: [
    {
      title: "One project, too many silos.",
      text: "Business development, design, people, finance and site work are usually tracked in separate places, and every handoff rides on emails, calls and spreadsheets.",
    },
    {
      title: "Four layers, one platform.",
      text: "Business Development & Design, People Management, Finance Management, and Site Execution & Tracking, all on one connected software layer.",
    },
    {
      title: "One source of truth.",
      text: "The government department, the firm and the site team see the same real-time data, so there are no disputes over what happened, or when.",
    },
  ],
};

export const SERVICES_OVERVIEW_HEAD = {
  eyebrow: "The platform",
  title: "Four layers. One platform.",
  aside:
    "From the first opportunity to the final reimbursement, every stage feeds the next automatically. Nothing is re-entered, nothing is lost.",
};

export const SERVICES_EXPLORER_HEAD = {
  eyebrow: "The platform",
  title: "Seven modules across four layers.",
  aside: "BD Dashboard, DPR Portal, Detailed Design, HRMS, Timesheet, Finance Portal and CSMS. Choose a layer to see the screens behind it.",
};

/* Screen shown in the browser-frame preview for each layer (real captures from the live portals, in /public/work). */
export const SERVICE_PREVIEWS = {
  "sv-web": {
    src: "/work/bd-tender-dashboard.png",
    alt: "BD Portal Tender Dashboard: the opportunity pipeline with conversion stats and an EMD tracker",
  },
  "sv-apps": {
    src: "/work/hrms-dashboard.png",
    alt: "HRMS dashboard: attendance summary, calendar and performance scores",
  },
  "sv-mobile": {
    src: "/work/dpr-project-dashboard.png",
    alt: "DPR Portal dashboard: project status, total budget, amount to be billed and a payment summary",
  },
  "sv-software": {
    src: "/work/dpr-railways-project-details.png",
    alt: "DPR Portal project details: section cost, billing progress and a payment summary of claimed, received and balances",
  },
};

export const HOME_INDUSTRIES = {
  eyebrow: "Stakeholders",
  titleLead: "One System,",
  titleAccent: "Three Stakeholders",
  intro: "Built by CivilMantra for infrastructure consultancies that can't afford blind spots. Everyone works from the same live record.",
  cards: [
    {
      id: "infra",
      icon: "infra",
      title: "Government Departments",
      text: "Shared access to see daily site activity, billing and reimbursements as they happen.",
      chips: ["CSMS"],
      placeholder: false,
      wide: false,
    },
    {
      id: "sme",
      icon: "sme",
      title: "Consultancy Firms",
      text: "Business development, design, people and finance in one connected system, with a real-time pipeline view for leadership.",
      chips: ["BD Dashboard", "DPR Portal", "Finance Portal"],
      placeholder: false,
      wide: false,
    },
    {
      id: "hr",
      icon: "hr",
      title: "Site Project Teams",
      text: "Daily hours and site activity logged against the right project, in real time.",
      chips: ["Timesheet", "CSMS"],
      placeholder: false,
      wide: false,
    },
    {
      id: "health",
      icon: "health",
      title: "Real-time tracking. Zero blind spots.",
      text: "Every stage feeds the next, every stakeholder sees the same data, and nothing is re-entered or lost between the first opportunity and the final reimbursement.",
      chips: ["Real-time tracking", "Every stakeholder", "One source of truth", "Zero blind spots"],
      placeholder: false,
      wide: true,
    },
  ],
};

export const PROCESS_HEAD = {
  eyebrow: "The full picture",
  title: "One flow. Total visibility.",
  aside: "BD Dashboard, DPR Portal, Detailed Design, HRMS & Timesheet, Finance Portal, CSMS. Every stage feeds the next.",
};

export const FOUNDER_EXTRA = {
  eyebrow: "Founder",
  /* Phrase set in italic Mantra Blue inside the quote (skipped if the quote no longer contains it). */
  emphasis: "designed with care",
};

export const DIFFERENCE_HEAD = {
  eyebrow: "Advantage",
  title: "Why Choose AI Mantra",
  marketLabel: "Separate silos",
  oursLabel: "With AI Mantra",
};

export const FAQ = {
  eyebrow: "FAQ",
  titleLines: ["Frequently", "Asked"],
  titleAccent: "Questions",
  items: [
    {
      q: "Why do infrastructure consultancies lose money on projects that look profitable on paper?",
      a: "Because the numbers live in different places. Budgets sit in spreadsheets, hours in timesheets, bills in emails and site progress in phone calls, so overruns show up only after the money is gone. AI Mantra puts cost against budget, hours and billing on one live record, so you can catch a slipping project while there is still time to fix it.",
    },
    {
      q: "How is AI Mantra different from the separate tools we already use?",
      a: "Separate tools make you re-enter and re-explain the same project at every handoff. In AI Mantra each stage feeds the next automatically. A project moves, with its full history, from the BD Dashboard to the DPR Portal and then to Detailed Design. Nothing is re-typed and nothing is lost.",
    },
    {
      q: "Will it help us win more tenders?",
      a: "It helps you track and respond to opportunities in an organised way. The BD Dashboard gives leadership a real-time view of the tender pipeline, conversion stats and EMD tracking. That means fewer missed deadlines and a clearer view of where to put your bid effort.",
    },
    {
      q: "Can we get paid faster and stop chasing reimbursements?",
      a: "Billing is tied to real work. Timesheet hours and site activity from CSMS flow straight into the Finance Portal. Invoicing, claims, payments received and balances sit in one place, with no reconciling spreadsheets at month end. That makes claims faster to raise and easier to defend.",
    },
    {
      q: "How do we know what is really happening on site, without calling the team?",
      a: "Site teams log daily hours and activity against the right project in CSMS, and the data is visible as it happens. Leadership, the finance team and the government department all see the same real-time record, so there is no waiting for a weekly report.",
    },
    {
      q: "Who benefits from AI Mantra, and does everyone need to use it?",
      a: "Three groups work from the same data: consultancy firms (leadership, BD, design and finance), site project teams, and government departments, who get shared access to site activity, billing and reimbursements. Each group sees what it needs, so no one works from a different version of the truth.",
    },
    {
      q: "Do we have to adopt the whole platform at once?",
      a: "No. AI Mantra has seven modules across four layers: BD Dashboard, DPR Portal, Detailed Design, HRMS, Timesheet, Finance Portal and CSMS. Because the modules connect, you can start where the pain is biggest and add layers as your team is ready.",
    },
    {
      q: "Is this built by people who understand infrastructure projects?",
      a: "Yes. AI Mantra is a CivilMantra product, built for infrastructure consultancies and used in production. It follows the way these projects actually run: opportunity, design, people, billing, site work and reimbursement.",
    },
    {
      q: "How do we see it working for our own projects?",
      a: "Talk to us. We will walk you through the platform using screens from the live portals and map it to how your firm runs projects today. Use the Contact page to book a conversation.",
    },
  ],
};

export const FOOTER = {
  groups: [
    {
      label: "Company",
      links: [
        { label: "About", to: "/about" },
        { label: "Services", to: "/services" },
        { label: "Projects", to: "/projects" },
        { label: "Career", to: "/career" },
        { label: "Contact", to: "/contact" },
      ],
    },
    {
      label: "Platform",
      links: [
        { label: "Business Development & Design", to: "/services#sv-web" },
        { label: "People Management", to: "/services#sv-apps" },
        { label: "Finance Management", to: "/services#sv-mobile" },
        { label: "Site Execution & Tracking", to: "/services#sv-software" },
      ],
    },
    {
      label: "Work",
      links: [
        { label: "AyurMuni", to: "/projects/ayurmuni" },
        { label: "Consult AI", to: "/projects/consultai" },
        { label: "HRMS", to: "/projects/hrms" },
        { label: "BD Portal", to: "/projects/bd" },
        { label: "DPR Portal", to: "/projects/dpr" },
        { label: "PMS Portal", to: "/projects/pms" },
      ],
    },
  ],
  legal: [
    { label: "Privacy", to: "/privacy" },
    { label: "Terms", to: "/terms" },
    { label: "Cookies", to: "/cookies" },
  ],
  ctaTitle: "Let’s talk",
  ctaText: "Start a conversation",
  ctaButton: "Get in touch",
  ctaKicker: "Engage",
  secondaryLabel: "See work",
  secondaryTo: "/projects",
  copyrightName: "AiMantra",
  studioLine: "The operating system for infrastructure consultancies.",
};

/* The AI Mantra pitch deck. It plays as slides in the homepage Showreel (Admin -> Content -> Presentation). */
export const DECK = {
  fullscreenLabel: "Full screen",
  prevLabel: "Previous slide",
  nextLabel: "Next slide",
  playLabel: "Play the presentation",
  pauseLabel: "Pause the presentation",
  slides: [
    {
      id: "cover",
      chapter: "Overview",
      kind: "cover",
      kicker: "",
      title: "AI MANTRA",
      subtitle: "The Operating System for Infrastructure Consultancies",
      note: "Consultancy Management System · From First Opportunity to Final Reimbursement",
    },
    {
      id: "problem",
      chapter: "Overview",
      kind: "problem",
      kicker: "The problem",
      title: "One Project, Too Many Silos",
      points: [
        "BD, design and site execution are tracked in separate silos.",
        "Every handoff relies on emails, calls and spreadsheets.",
        "Leadership lacks real-time visibility into project status.",
        "Clients, the firm and site teams hold conflicting data.",
      ],
      silos: ["Business Dev", "Design", "People & Finance", "Site Execution"],
      caption: "No shared data. No single source of truth.",
    },
    {
      id: "chain",
      chapter: "Overview",
      kind: "chain",
      kicker: "The insight",
      title: "Every Project Follows One Chain",
      chain: ["Projects", "People", "Management", "Coordination & tracking"],
      banner: "All powered by one connected software layer: AI Mantra",
      text: "Projects need people, people need management, and management needs one connected system.",
    },
    {
      id: "layers",
      chapter: "Overview",
      kind: "layers",
      kicker: "The platform",
      title: "Four Layers. One Platform.",
      layers: [
        {
          title: "Business Development & Design",
          text: "Track opportunities, check eligibility, move projects from bid to design.",
          tags: ["BD Dashboard", "DPR Portal", "Detailed Design Portal"],
        },
        {
          title: "People Management",
          text: "Manage the team delivering the work, and how their time is spent.",
          tags: ["HRMS", "Timesheet"],
        },
        {
          title: "Finance Management",
          text: "Budget, bill and reimburse, with cost visibility on every project.",
          tags: ["Finance Portal"],
        },
        {
          title: "Site Execution & Tracking",
          text: "Track daily activity, time and money on the ground, in real time.",
          tags: ["CSMS", "PMS Portal"],
        },
      ],
    },
    {
      id: "flow-bd",
      chapter: "Business & Design",
      kind: "flow",
      kicker: "Layer 1 · Business development & design",
      title: "From First Lead to Final Design",
      steps: [
        { t: "New opportunity", s: "Logged & tracked" },
        { t: "Eligibility check", s: "BD Dashboard" },
        { t: "DPR stage", s: "DPR Portal" },
        { t: "Detailed Design", s: "Detailed Design Portal" },
      ],
      note: "Not eligible? Parked for review.",
      text: "Eligible projects move straight into the DPR Portal and Detailed Design Portal with zero re-entry.",
    },
    {
      id: "bd",
      chapter: "Business & Design",
      kind: "module",
      num: "1",
      kicker: "Layer 1 · Business development",
      title: "BD Dashboard",
      lead: "Where every opportunity gets tracked, qualified and moved forward.",
      points: [
        "Centralized log of every incoming project and opportunity",
        "Built-in eligibility check before resources are committed",
        "One-click handoff of eligible projects into the DPR stage",
        "Real-time pipeline view for leadership",
      ],
      image: "/work/bd-tender-dashboard.png",
      imageAlt: "BD Portal Tender Dashboard with the opportunity pipeline, conversion stats and an EMD tracker",
      caption: "Live BD Portal",
    },
    {
      id: "dpr",
      chapter: "Business & Design",
      kind: "module",
      num: "2",
      kicker: "Layer 1 · Business development",
      title: "DPR Portal",
      lead: "Turns an eligible opportunity into a structured Detailed Project Report.",
      points: [
        "Structured workspace for DPR preparation and review",
        "Tracks progress against submission deadlines",
        "Version control across drafts and approvals",
        "Direct handoff into Detailed Design once approved",
      ],
      image: "/work/dpr-railways-project-details.png",
      imageAlt: "DPR Portal project details with section cost, billing progress and a payment summary",
      caption: "Live DPR Portal",
    },
    {
      id: "design",
      chapter: "Business & Design",
      kind: "module",
      num: "3",
      kicker: "Layer 1 · Business development",
      title: "Detailed Design Portal",
      lead: "Manages the engineering design stage from concept to final drawings.",
      points: [
        "Tracks design milestones and deliverables",
        "Centralized repository for drawings and technical documents",
        "Built-in review and approval workflows",
        "Visibility into design timelines across all active projects",
      ],
      image: "/work/dpr-letters-register.png",
      imageAlt: "DPR Portal letters register, a searchable log of project documents",
      caption: "Document registers in the live DPR Portal",
    },
    {
      id: "people",
      chapter: "People",
      kind: "columns",
      kicker: "Layer 2 · People management",
      title: "The Team Behind Every Project",
      columns: [
        {
          badge: "H",
          title: "HRMS",
          text: "The single record of who's on the team, their roles, and which projects they're allocated to.",
          points: ["Employee records & roles", "Project-wise allocation", "Workforce planning across sites"],
        },
        {
          badge: "T",
          title: "Timesheet",
          text: "Daily hours logged against the right project, feeding straight into finance and billing.",
          points: ["Daily time entries per project", "Attendance & utilization", "Manager approval workflow"],
        },
      ],
    },
    {
      id: "hrms",
      chapter: "People",
      kind: "module",
      num: "4",
      kicker: "Layer 2 · People management",
      title: "HRMS",
      lead: "The single record of who's on the team, and where they're deployed.",
      points: [
        "Employee records, roles and project allocations in one place",
        "Onboarding and workforce planning across projects",
        "Visibility into team capacity and availability",
        "Connected directly to Timesheet for accurate utilization data",
      ],
      image: "/work/hrms-dashboard.png",
      imageAlt: "HRMS dashboard with an attendance summary, calendar and performance scores",
      caption: "Live HRMS",
    },
    {
      id: "timesheet",
      chapter: "People",
      kind: "module",
      num: "5",
      kicker: "Layer 2 · People management",
      title: "Timesheet",
      lead: "Daily hours, logged against the right project, every time.",
      points: [
        "Simple daily time logging per employee, per project",
        "Attendance and utilization tracking",
        "Feeds directly into Finance for accurate billing",
        "Manager approval workflow built in",
      ],
      image: "/work/hrms-attendance.png",
      imageAlt: "HRMS attendance screen",
      caption: "Attendance in the live HRMS",
    },
    {
      id: "finance-cards",
      chapter: "Finance",
      kind: "cards",
      kicker: "Layer 3 · Finance management",
      title: "Every Rupee, Tracked",
      intro: "Budgeting, billing and reimbursements in one place — nothing lost to spreadsheets.",
      cards: [
        { title: "Project budgeting", text: "Set and monitor budgets per project from day one." },
        { title: "Invoicing & billing", text: "Generate and track invoices across every active project." },
        { title: "Reimbursements", text: "Process and approve site and team reimbursements." },
        { title: "Cost vs. budget", text: "Real-time visibility into spend against plan, project by project." },
      ],
    },
    {
      id: "finance",
      chapter: "Finance",
      kind: "module",
      num: "6",
      kicker: "Layer 3 · Finance management",
      title: "Finance Portal",
      lead: "Every rupee tracked, from budget to reimbursement.",
      points: [
        "Project-wise budgeting and cost tracking",
        "Invoicing and billing management",
        "Reimbursement processing and approvals",
        "Real-time cost-vs-budget visibility across all projects",
      ],
      image: "/work/dpr-project-dashboard.png",
      imageAlt: "DPR Portal dashboard with total budget, amount to be billed and a payment summary",
      caption: "Budget and payments in the live DPR Portal",
    },
    {
      id: "stakeholders",
      chapter: "Site",
      kind: "stakeholders",
      kicker: "Layer 4 · Site execution & tracking",
      title: "One System, Three Stakeholders",
      label: "CSMS",
      parties: ["Government department", "Consultancy firm", "Site project team"],
      points: [
        "Tracks daily site activity and hours worked, in real time.",
        "Logs amounts, billing and reimbursements as they happen.",
        "Shared access for the government department, the firm and the site team.",
        "One shared source of truth: no disputes over what happened, or when.",
      ],
    },
    {
      id: "csms",
      chapter: "Site",
      kind: "module",
      num: "7",
      kicker: "Layer 4 · Site execution & tracking",
      title: "CSMS",
      lead: "The live pulse of every project, on the ground.",
      points: [
        "Tracks daily site activity and hours worked",
        "Logs amounts, billing and reimbursements as they happen",
        "Shared access for the government department, the firm and the site team",
        "One shared source of truth: no disputes over what happened and when",
      ],
      parties: ["Government department", "Consultancy firm", "Site project team"],
      partiesLabel: "Shared access",
    },
    {
      id: "pms",
      chapter: "Site",
      kind: "module",
      num: "8",
      kicker: "Layer 4 · Project management",
      title: "PMS Portal",
      lead: "Projects, contractors, letters and fleet tracking in one portal.",
      points: [
        "All Projects register with billing, COS, EOT and letter counts",
        "Project Details with contractor view, site progress, bills and GFC drawings",
        "Letter Tracking with multi-filter search, bulk documents and TAT duration",
        "Vehicle Tracking covering logs, BOQ rates, documents and billing",
      ],
      image: "/work/pms-all-projects.png",
      imageAlt: "PMS Portal All Projects view showing billing, COS, EOT and letter summaries",
      caption: "All Projects in the live PMS Portal",
    },
    {
      id: "picture",
      chapter: "Summary",
      kind: "picture",
      kicker: "The full picture",
      title: "One Flow. Total Visibility.",
      steps: ["BD Dashboard", "DPR Portal", "Detailed Design", "HRMS & Timesheet", "Finance Portal", "CSMS"],
      text: "Every stage feeds the next automatically — nothing re-entered, nothing lost.",
      tags: ["Real-time tracking", "Every stakeholder", "One source of truth", "Zero blind spots"],
    },
    {
      id: "close",
      chapter: "Summary",
      kind: "closing",
      kicker: "AI Mantra",
      title: "One system. Every stage. Total visibility.",
      text: "Built by CivilMantra for infrastructure consultancies — from first lead to final reimbursement.",
      cta: "Request a demo",
      ctaTo: "/contact",
    },
  ],
};
