/** Company content shared across pages. Drawn from AiMantra's own copy. */

/*
 * The four platform layers. The ids (sv-web, sv-apps, sv-mobile, sv-software) are fixed anchors that
 * the Services page layouts, colours and the admin editor key on; only the wording changes.
 */
export const SERVICES = [
  {
    id: "sv-web",
    num: "01",
    title: "Business Development & Design",
    line: "From first lead to final design, with nothing re-typed along the way.",
    text: "Track opportunities, check eligibility up front and move projects from bid to design. An eligible project moves, with its full history, from the BD Dashboard into the DPR Portal and then the Detailed Design Portal.",
    points: ["BD Dashboard", "DPR Portal", "Detailed Design Portal", "Eligibility check before resources are committed"],
    proof: "bd",
    image: "/work/bd-desktop.webp",
    url: "businessdevelopment.aimantra.co",
  },
  {
    id: "sv-apps",
    num: "02",
    title: "People Management",
    line: "The team behind every project, and how their time is spent.",
    text: "HRMS is the single record of who is on the team, their roles and which projects they are allocated to. Timesheet logs daily hours against the right project and feeds straight into finance and billing.",
    points: ["HRMS", "Timesheet", "Project-wise allocation", "Manager approval workflow"],
    proof: "hrms",
    image: "/work/hrms-desktop.webp",
    url: "cipl.aimantrahrms.com",
  },
  {
    id: "sv-mobile",
    num: "03",
    title: "Finance Management",
    line: "Budget, bill and reimburse, with cost visibility on every project.",
    text: "The Finance Portal keeps budgeting, billing and reimbursement in one place, so no project loses money to a spreadsheet. Spend is visible against plan, project by project.",
    points: ["Project budgeting", "Invoicing and billing", "Reimbursements", "Cost vs. budget in real time"],
    proof: "dpr",
    image: "/work/dpr-project-dashboard.png",
    url: "dpr.aimantra.co",
  },
  {
    id: "sv-software",
    num: "04",
    title: "Site Execution & Tracking",
    line: "The live pulse of every project, on the ground.",
    text: "CSMS tracks daily site activity and hours worked, and logs amounts, billing and reimbursements as they happen, with shared access for the government department, the consultancy firm and the site team.",
    points: ["CSMS", "Daily site activity and hours", "Billing and reimbursements as they happen", "One shared source of truth"],
    proof: "dpr",
    image: "/work/dpr-railways-project-details.png",
    url: "dpr.aimantra.co",
  },
];

/** Industries, only where a live AiMantra product is the evidence. */
export const INDUSTRIES = [
  {
    id: "health",
    name: "Healthcare & wellness",
    text: "Online consultations, Prakriti assessments and care plans for an Ayurveda platform.",
    evidence: "AyurMuni",
    projectId: "ayurmuni",
    image: "/work/ayurmuni-mobile.webp",
    position: "center 18%",
  },
  {
    id: "infra",
    name: "Infrastructure & civil engineering",
    text: "Tender intelligence for contractors and consultants, and daily project reporting.",
    evidence: "Consult AI · DPR Portal · PMS Portal",
    projectId: "consultai",
    image: "/work/consultai-mobile.webp",
    position: "center 10%",
  },
  {
    id: "hr",
    name: "HR & workforce",
    text: "Employee records, attendance, leave and payroll for an enterprise team.",
    evidence: "HRMS",
    projectId: "hrms",
    image: "/work/hrms-mobile.webp",
    position: "center 30%",
  },
  {
    id: "bd",
    name: "Business development & bidding",
    text: "Every bid tracked from tender notice to final submission.",
    evidence: "BD Portal",
    projectId: "bd",
    image: "/work/bd-mobile.webp",
    position: "center 0%",
  },
];

/** The full flow, one step per stage: every stage feeds the next. */
export const PROCESS = [
  {
    id: "bd",
    num: "01",
    title: "BD Dashboard",
    verb: "Every opportunity, tracked.",
    text: "A centralized log of every incoming project, with a built-in eligibility check before resources are committed. Not eligible? It is parked for review.",
    outputs: ["Opportunity log", "Eligibility check", "Real-time pipeline view"],
  },
  {
    id: "dpr",
    num: "02",
    title: "DPR Portal",
    verb: "Eligible becomes a report.",
    text: "An eligible opportunity moves, with its full history, into a structured workspace for preparing and reviewing the Detailed Project Report.",
    outputs: ["DPR workspace", "Deadline tracking", "Version control across drafts"],
  },
  {
    id: "design",
    num: "03",
    title: "Detailed Design",
    verb: "Concept to final drawings.",
    text: "Once the DPR is approved, the engineering design stage is managed from concept to final drawings, with reviews and approvals built in.",
    outputs: ["Milestones and deliverables", "Drawings repository", "Review and approval workflow"],
  },
  {
    id: "people",
    num: "04",
    title: "HRMS & Timesheet",
    verb: "The right people, the right hours.",
    text: "HRMS holds the team, roles and project allocations. Timesheet logs daily hours against the right project and feeds straight into finance and billing.",
    outputs: ["Employee records and roles", "Daily time entries per project", "Manager approvals"],
  },
  {
    id: "finance",
    num: "05",
    title: "Finance Portal",
    verb: "Every rupee, tracked.",
    text: "Budgeting, billing and reimbursement in one place, with real-time visibility into spend against plan, project by project.",
    outputs: ["Project budgets", "Invoicing and billing", "Reimbursements"],
  },
  {
    id: "csms",
    num: "06",
    title: "CSMS",
    verb: "The pulse of the site.",
    text: "Daily site activity, hours worked, amounts, billing and reimbursements are logged as they happen, with shared access for the government department, the firm and the site team.",
    outputs: ["Daily site tracking", "Billing as it happens", "Shared access for all three"],
  },
];

export const PRINCIPLES = [
  {
    num: "01",
    title: "Problem before pixels.",
    text: "We don't open a design tool until we can explain your problem in your own words. The conversation with the people doing the work is the real specification.",
  },
  {
    num: "02",
    title: "Simple is engineered.",
    text: "Clean interfaces take more work, not less. We remove steps, not capability, so the software feels obvious from the first day someone signs in.",
  },
  {
    num: "03",
    title: "Technology earns its place.",
    text: "AI, automation and new frameworks go in where they save someone real time, like pulling eligibility criteria out of a long tender document. Never as decoration.",
  },
  {
    num: "04",
    title: "Built to be lived with.",
    text: "Readable code, sensible architecture and tested releases, because the real life of a product starts the day after launch.",
  },
];

export const STRENGTHS = [
  {
    title: "Quality-focused development",
    text: "Code that is reviewed, tested and structured to be maintained, not just to survive a demo.",
    proof: "Our internal portals ship with role-based access.",
  },
  {
    title: "Modern technology, chosen for the problem",
    text: "React, Node.js, Python, Flutter, cloud and applied AI, picked for the job rather than the trend.",
    proof: "Consult AI uses AI to extract eligibility criteria from tender documents.",
  },
  {
    title: "Creative problem-solving",
    text: "When a process doesn't fit a template, we design software that fits the process.",
    proof: "AyurMuni turns Ayurveda's Prakriti framework into a guided online assessment.",
  },
  {
    title: "Business-oriented thinking",
    text: "We judge our work by hours saved, decisions made faster and customers served better.",
    proof: "The BD Portal mirrors the real bid lifecycle: Discover, Evaluate, Prepare, Submit.",
  },
];

/** Siloed tools vs one connected platform — used on home and services. */
export const DIFFERENCE = [
  {
    id: "visibility",
    topic: "Visibility",
    market: "Leadership can't see, in real time, where any single project actually stands.",
    ours: "A real-time pipeline and project view for leadership, from the first opportunity onward.",
  },
  {
    id: "handoffs",
    topic: "Handoffs",
    market: "Bid to DPR, DPR to design, design to site: every handoff depends on emails, calls and spreadsheets.",
    ours: "Every stage feeds the next automatically. Nothing is re-typed, re-explained or lost.",
  },
  {
    id: "truth",
    topic: "Source of truth",
    market: "The government department, the firm and the site team each hold a different version of the truth.",
    ours: "One shared source of truth, with no disputes over what happened, or when.",
  },
  {
    id: "money",
    topic: "Money",
    market: "Budgets, bills and reimbursements scattered across spreadsheets, so projects lose money quietly.",
    ours: "Budgeting, billing and reimbursement in one place, with cost against budget visible in real time.",
  },
];

export const CEO = {
  name: "Susheel Bhardwaj",
  role: "Founder & CMD  ",
  image: "/leadership/ceo.jpg",
  quote: "“Intelligent platforms, automation systems and scalable products, designed with care and built to scale.”",
  body: "From Gurugram, AiMantra helps startups and enterprises turn ambitious ideas into products that ship: HRMS, analytics platforms and AI-powered enterprise tools built for real use, not demos.",
};

export const TAGLINE = "The Operating System for Infrastructure Consultancies.";
