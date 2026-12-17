/**
 * Platform page content (the /services page). The four deep-dive layouts are fixed and read their layer by
 * position, so the ids and keys (sv-web/web, sv-apps/apps, sv-mobile/mobile, sv-software/software) stay as
 * internal anchors: 01 Business Development & Design, 02 People Management, 03 Finance Management,
 * 04 Site Execution & Tracking. Copy comes from the AI Mantra pitch deck; screens come from src/data/work.js.
 */

export const SERVICE_DETAILS = [
  {
    id: "sv-web",
    num: "01",
    key: "web",
    title: "Business Development & Design",
    short: "BD & Design",
    tagline: "From first lead to final design.",
    card: "Track opportunities, check eligibility up front and move projects from bid to design, without re-typing anything.",
    tags: ["BD Dashboard", "DPR Portal", "Detailed Design"],
    headline: "From first lead to final design, with nothing lost in a handoff.",
    intro:
      "BD Dashboard tracks every opportunity and flags eligibility up front. Once a project is eligible, it moves, with its full history, straight into the DPR Portal and then the Detailed Design Portal. Nothing is re-typed, re-explained, or lost in a handoff.",
    offer: [
      "BD Dashboard: a centralized log of every opportunity",
      "Built-in eligibility check before resources are committed",
      "DPR Portal: a structured workspace for the Detailed Project Report",
      "Deadline tracking and version control across drafts",
      "Detailed Design Portal: milestones, drawings and deliverables",
      "Review and approval workflows",
    ],
    problems: [
      {
        before: "Business development is tracked separately from design, which is tracked separately from execution.",
        after: "One connected flow from bid to DPR to design, on a single record.",
      },
      {
        before: "Every handoff, bid to DPR and DPR to design, depends on emails, calls and spreadsheets.",
        after: "One-click handoff of eligible projects into the DPR stage, with their full history.",
      },
      {
        before: "Leadership can't see, in real time, where any single project actually stands.",
        after: "A real-time pipeline view for leadership, and design timelines visible across all active projects.",
      },
    ],
    approach:
      "Log every opportunity and check eligibility before any resources are committed. An eligible project moves into the DPR Portal and then the Detailed Design Portal. Not eligible? It is parked for review.",
    tech: ["BD Dashboard", "DPR Portal", "Detailed Design Portal", "Eligibility check", "Version control"],
    proof: { id: "bd", label: "BD Portal", text: "Every bid tracked from New Tenders to Financial, with conversion stats, a trend chart and an EMD tracker." },
  },
  {
    id: "sv-apps",
    num: "02",
    key: "apps",
    title: "People Management",
    short: "People",
    tagline: "The team behind every project.",
    card: "Know who is on the team, where they are deployed and how their time is spent.",
    tags: ["HRMS", "Timesheet", "Allocation"],
    headline: "The single record of who's on the team, and where they're deployed.",
    intro:
      "HRMS holds employee records, roles and project allocations. Timesheet logs daily hours against the right project and feeds straight into finance and billing, so utilization data is always accurate.",
    offer: [
      "Employee records and roles",
      "Project-wise allocation",
      "Onboarding and workforce planning across sites",
      "Visibility into team capacity and availability",
      "Simple daily time logging per employee, per project",
      "Attendance and utilization tracking",
    ],
    value: [
      { title: "One record of the team", text: "Employee records, roles and project allocations in one place." },
      { title: "Hours that feed billing", text: "Timesheet entries go straight into finance for accurate billing." },
      { title: "Approvals built in", text: "A manager approval workflow on every timesheet." },
    ],
    approach:
      "HRMS is connected directly to Timesheet, so the people on a project and the hours they log always match.",
    steps: ["Add the team", "Allocate to projects", "Log daily hours", "Approve and bill"],
    tech: ["HRMS", "Timesheet", "Attendance", "Utilization", "Manager approvals"],
    proof: { id: "hrms", label: "CIPL HRMS", text: "Employee records, attendance, leave and payroll workflows for the CIPL team, behind role-based access." },
    related: [
      { label: "BD Portal", to: "/projects#bd" },
      { label: "DPR Portal", to: "/projects#dpr" },
    ],
  },
  {
    id: "sv-mobile",
    num: "03",
    key: "mobile",
    title: "Finance Management",
    short: "Finance",
    tagline: "Every rupee, tracked.",
    card: "Budget, bill and reimburse, with cost visibility on every project.",
    tags: ["Budgeting", "Invoicing", "Reimbursements"],
    headline: "Every rupee tracked, from budget to reimbursement.",
    intro:
      "The Finance Portal keeps budgeting, billing and reimbursement in one place, so no project ever loses money to a spreadsheet.",
    offer: [
      "Project-wise budgeting and cost tracking",
      "Invoicing and billing management",
      "Reimbursement processing and approvals",
      "Real-time cost-vs-budget visibility across all projects",
    ],
    problems: [
      "Budgets, bills and reimbursements live in separate spreadsheets.",
      "Hours worked don't line up with what gets billed.",
      "Nobody sees spend against plan until the project is already over.",
    ],
    value: [
      { title: "Budget from day one", text: "Set and monitor budgets per project from the start." },
      { title: "Billing from real hours", text: "Timesheet entries feed straight into invoicing." },
      { title: "Cost against plan", text: "Real-time visibility into spend against budget, project by project." },
    ],
    tech: ["Finance Portal", "Project budgeting", "Invoicing & billing", "Reimbursements", "Cost vs. budget"],
    phones: [
      { src: "/work/bd-mobile.webp", alt: "BD Portal on a phone", label: "BD Portal" },
      { src: "/work/hrms-mobile.webp", alt: "CIPL HRMS sign-in on a phone", label: "CIPL HRMS" },
      { src: "/work/consultai-mobile.webp", alt: "Consult AI on a phone", label: "Consult AI" },
    ],
  },
  {
    id: "sv-software",
    num: "04",
    key: "software",
    title: "Site Execution & Tracking",
    short: "Site & CSMS",
    tagline: "The live pulse of every project, on the ground.",
    card: "CSMS tracks daily site activity, time and money on the ground, in real time.",
    tags: ["CSMS", "Real time", "Shared access"],
    headline: "One system, three stakeholders.",
    intro:
      "CSMS tracks daily site activity and hours worked, and logs amounts, billing and reimbursements as they happen. The government department, the consultancy firm and the site project team share the same access.",
    offer: [
      "Daily site activity and hours worked",
      "Amounts, billing and reimbursements as they happen",
      "Shared access for the government department, the firm and the site team",
      "One shared source of truth",
    ],
    problems: [
      "The government department, the firm and the site team each hold a different version of the truth.",
      "Disputes over what happened on site, and when.",
      "Site hours and money only reach the office after the fact.",
    ],
    value: [
      { title: "Real-time tracking", text: "Daily activity, hours and money logged as they happen." },
      { title: "Every stakeholder", text: "Government department, consultancy firm and site team, on one system." },
      { title: "No disputes", text: "One shared record of what happened, and when." },
    ],
    approach:
      "CSMS logs activity, hours and money at the source, as they happen, and gives all three stakeholders the same live view.",
    tech: ["CSMS", "Daily site tracking", "Billing & reimbursements", "Shared access"],
    proof: { id: "dpr", label: "DPR Portal", text: "Project status, budget and payments, plus an EOT Timeline for railways, highways and ropeways." },
    related: [
      { label: "CIPL HRMS", to: "/projects/hrms", text: "Team records, attendance and payroll" },
      { label: "BD Portal", to: "/projects#bd", text: "The opportunity pipeline" },
    ],
  },
];

/** The full flow, one stage per step: every stage feeds the next. */
export const STEPS = [
  {
    id: "bd",
    title: "BD Dashboard",
    lead: "Every opportunity, tracked.",
    text: "A centralized log of every incoming project, with an eligibility check built in before resources are committed. Not eligible? It is parked for review.",
    outputs: ["Opportunity log", "Eligibility check", "Real-time pipeline view"],
    you: "Log each incoming opportunity.",
  },
  {
    id: "dpr",
    title: "DPR Portal",
    lead: "Eligible becomes a report.",
    text: "An eligible project moves, with its full history, into a structured workspace for preparing and reviewing the Detailed Project Report.",
    outputs: ["DPR workspace", "Deadline tracking", "Version control across drafts"],
    you: "Review and approve each draft.",
  },
  {
    id: "design",
    title: "Detailed Design",
    lead: "Concept to final drawings.",
    text: "Once the DPR is approved, the engineering design stage is managed from concept to final drawings, with reviews and approvals built in.",
    outputs: ["Milestones and deliverables", "Drawings repository", "Review and approval workflow"],
    you: "Review and approve the designs.",
  },
  {
    id: "people",
    title: "HRMS & Timesheet",
    lead: "The right people, the right hours.",
    text: "HRMS holds the team, roles and project allocations. Timesheet logs daily hours against the right project and feeds straight into finance and billing.",
    outputs: ["Employee records and roles", "Daily time entries per project", "Manager approvals"],
    you: "Allocate people and approve timesheets.",
  },
  {
    id: "finance",
    title: "Finance Portal",
    lead: "Every rupee, tracked.",
    text: "Budgeting, billing and reimbursement in one place, with real-time visibility into spend against plan, project by project.",
    outputs: ["Project budgets", "Invoicing and billing", "Reimbursements"],
    you: "Set budgets and approve reimbursements.",
  },
  {
    id: "csms",
    title: "CSMS",
    lead: "The pulse of the site.",
    text: "Daily site activity, hours worked, amounts, billing and reimbursements are logged as they happen, with shared access for the government department, the firm and the site team.",
    outputs: ["Daily site tracking", "Billing as it happens", "Shared access for all three"],
    you: "Share access with the department and the site team.",
  },
];

/** Ids pick the icon (quality, innovation, business, scale, partner). */
export const PILLARS = [
  {
    id: "innovation",
    title: "Real-time tracking",
    text: "Daily site activity, hours, amounts and billing are visible as they happen, not weeks later in a report.",
    proof: "CSMS logs site activity and money as it happens.",
  },
  {
    id: "partner",
    title: "Every stakeholder",
    text: "The government department, the consultancy firm and the site project team all work from the same system.",
    proof: "Shared access in CSMS for all three.",
  },
  {
    id: "quality",
    title: "One source of truth",
    text: "Every stage feeds the next automatically. Nothing is re-entered, and nothing is lost between stages.",
    proof: "An eligible project moves from the BD Dashboard to the DPR Portal with its full history.",
  },
  {
    id: "business",
    title: "Zero blind spots",
    text: "Leadership sees the pipeline, the team, the budget and the site in one place, from the first opportunity to the final reimbursement.",
    proof: "The BD Dashboard gives leadership a real-time pipeline view.",
  },
];

/** The seven modules, grouped by layer (name, two-letter mark and a note). */
export const TECH_GROUPS = [
  {
    id: "web",
    label: "Business Development & Design",
    items: [
      { name: "BD Dashboard", mark: "BD", note: "Track and qualify every opportunity" },
      { name: "DPR Portal", mark: "DP", note: "Detailed Project Reports" },
      { name: "Detailed Design Portal", mark: "DD", note: "Design milestones and drawings" },
    ],
  },
  {
    id: "back",
    label: "People Management",
    items: [
      { name: "HRMS", mark: "HR", note: "Team records and project allocation" },
      { name: "Timesheet", mark: "TS", note: "Daily hours against the right project" },
    ],
  },
  {
    id: "mobile",
    label: "Finance Management",
    items: [
      { name: "Finance Portal", mark: "FP", note: "Budgeting, billing and reimbursement" },
      { name: "Cost vs. budget", mark: "CB", note: "Real-time spend against plan" },
    ],
  },
  {
    id: "cloud",
    label: "Site Execution & Tracking",
    items: [
      { name: "CSMS", mark: "CS", note: "Daily site activity, hours and money" },
      { name: "Shared access", mark: "SA", note: "Department, firm and site team" },
    ],
  },
];
