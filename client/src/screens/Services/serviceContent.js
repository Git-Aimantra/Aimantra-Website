/**
 * Services page content. Facts come from src/data (company.js, work.js):
 * technologies, project names and what each project does. No client names,
 * numbers or claims beyond what the live products show.
 */

export const SERVICE_DETAILS = [
  {
    id: "sv-web",
    num: "01",
    key: "web",
    title: "Website Development",
    short: "Websites",
    tagline: "Websites that explain you in seconds, then ask for the next step.",
    card: "Brand, product and landing sites that are fast, search-friendly and easy for your team to keep current.",
    tags: ["Brand sites", "Landing pages", "SEO foundations"],
    headline: "A website that does the explaining for you.",
    intro:
      "Most visitors decide within a few scrolls whether you are worth a conversation. We build fast, mobile-first websites with a clear story, a clear next step and content your team can update without calling a developer.",
    offer: [
      "Company and brand websites",
      "Product and landing pages",
      "Content you can update yourself",
      "Performance and SEO foundations",
      "Mobile-first, responsive layouts",
      "Enquiry and lead capture flows",
    ],
    problems: [
      {
        before: "The site looks dated on a phone and slow on a weak connection.",
        after: "Mobile-first layouts and lean pages that load fast where your customers are.",
      },
      {
        before: "Visitors can't tell what you do or what to do next.",
        after: "A clear story, one obvious next step and enquiries that reach the right person.",
      },
      {
        before: "Every content change waits on a developer.",
        after: "Content your team can update themselves, on a modern framework.",
      },
    ],
    approach:
      "We start with your audience and the one action you want from them, write the structure before the design, and build on modern frameworks with performance and search in mind from the first page.",
    tech: ["React", "Responsive UI", "SEO foundations", "Performance", "Cloud hosting"],
    proof: { id: "ayurmuni", label: "AyurMuni", text: "A consumer Ayurveda platform: consultations, Prakriti assessment and care plans, live at ayurmuni.com." },
  },
  {
    id: "sv-apps",
    num: "02",
    key: "apps",
    title: "Web Application Development",
    short: "Web applications",
    tagline: "The platforms your team and customers sign into every day.",
    card: "Browser platforms with accounts, roles, workflows and dashboards, designed around how decisions are made.",
    tags: ["Role-based portals", "Dashboards", "APIs"],
    headline: "Platforms your team signs into every morning.",
    intro:
      "A web application has to hold real data, real permissions and real deadlines. We design the data model and the screens together, so the platform matches how your people work and the reports answer the questions they ask.",
    offer: [
      "Role-based portals",
      "Dashboards and reporting",
      "Workflows and approvals",
      "APIs and integrations",
      "Search, filters and registers",
      "Applied AI where it saves time",
    ],
    value: [
      { title: "One source of truth", text: "Status, budgets and documents in one place instead of scattered spreadsheets and inboxes." },
      { title: "Faster decisions", text: "Dashboards built around the questions your managers already ask every week." },
      { title: "Right access for each role", text: "People see and change what their role needs, and nothing more." },
    ],
    approach:
      "Map the roles and the decisions, model the data, prototype the key screens, then ship in short, visible cycles on a staging environment you can click through.",
    steps: ["Map roles", "Model data", "Prototype screens", "Ship in cycles"],
    tech: ["React", "Node.js", "Python", "APIs & integrations", "Applied AI", "Cloud"],
    proof: { id: "dpr", label: "DPR Portal", text: "Project status, budget and payments, project details and an EOT Timeline for railways, highways and ropeways." },
  },
  {
    id: "sv-mobile",
    num: "03",
    key: "mobile",
    title: "Mobile App Development",
    short: "Mobile apps",
    tagline: "Your service, sized for a hand and a moving connection.",
    card: "Android and iOS experiences designed for thumbs, short sessions and uneven networks.",
    tags: ["Android & iOS", "Flutter", "React Native"],
    headline: "Built for thumbs, short sessions and uneven networks.",
    intro:
      "On a phone, every extra step costs you a customer. We design Android and iOS experiences around the few things people come to do, native or cross-platform (Flutter, React Native), chosen for the product rather than the trend.",
    offer: [
      "Customer-facing apps",
      "Field and employee apps",
      "Booking and consultation flows",
      "Notifications and offline support",
    ],
    problems: [
      "Customers drop off in long, desktop-shaped flows.",
      "Field teams lose work when the signal drops.",
      "Two separate codebases double the cost of every change.",
    ],
    value: [
      { title: "Fewer steps to done", text: "Flows cut down to what a person can finish in a short session." },
      { title: "Works on the move", text: "Offline support and notifications where the work happens away from a desk." },
      { title: "One team, both platforms", text: "Cross-platform when it fits, native when the product needs it." },
    ],
    tech: ["Flutter", "React Native", "Android", "iOS", "Notifications", "Offline support"],
    phones: [
      { src: "/work/consultai-mobile.webp", alt: "Consult AI on a phone", label: "Consult AI" },
      { src: "/work/ayurmuni-mobile.webp", alt: "AyurMuni on a phone", label: "AyurMuni" },
      { src: "/work/hrms-mobile.webp", alt: "CIPL HRMS sign-in on a phone", label: "CIPL HRMS" },
    ],
  },
  {
    id: "sv-software",
    num: "04",
    key: "software",
    title: "Custom Software Development",
    short: "Custom software",
    tagline: "When nothing off the shelf fits, we build the thing that does.",
    card: "HR, operations, reporting and internal tools shaped around how your team already works.",
    tags: ["HR & payroll", "Bid pipelines", "Reporting"],
    headline: "Software shaped to the process, not the other way round.",
    intro:
      "Off-the-shelf tools ask your team to change how the work gets done. We learn the people, the paperwork and the decisions first, then build HR, operations and reporting systems around that reality, secure by default.",
    offer: [
      "HR, attendance and payroll",
      "Bid and pipeline management",
      "Project and progress reporting",
      "Data migration and integration",
    ],
    problems: [
      "Critical work lives in a spreadsheet only one person understands.",
      "Licences for tools that fit half the process.",
      "No clear view of status until someone asks for a report.",
    ],
    value: [
      { title: "Fits the way you work", text: "Your stages, your roles, your vocabulary, so adoption isn't a fight." },
      { title: "Secure by default", text: "Access controls and audit trails where the work needs them." },
      { title: "Grows with you", text: "Modules added as the business changes, without starting over." },
    ],
    approach:
      "We sit with the people who do the work, map how it happens today, and agree on success in terms your business already measures before a line of code is written.",
    tech: ["React", "Node.js", "Python", "Role-based access", "Data migration", "Cloud"],
    proof: { id: "bd", label: "BD Portal", text: "Every bid tracked from New Tenders to Financial, with conversion stats, a trend chart and an EMD tracker." },
    related: [
      { label: "CIPL HRMS", to: "/projects/hrms", text: "Records, attendance, leave and payroll" },
      { label: "DPR Portal", to: "/projects#dpr", text: "Project status and reporting" },
    ],
  },
];

export const STEPS = [
  {
    id: "discover",
    title: "Discover",
    lead: "We listen first.",
    text: "We sit with the people who will use the software and map how the work happens today: the registers, spreadsheets and handoffs that hold the real process.",
    outputs: ["Stakeholder conversations", "Current-process map", "Goals in your own terms"],
    you: "Time with the people who do the work.",
  },
  {
    id: "strategy",
    title: "Strategy",
    lead: "Agree what success looks like.",
    text: "We turn what we heard into a scope with clear priorities, choose the right platform and technology for the job, and agree on success in terms your business already measures.",
    outputs: ["Scope and priorities", "Technology choice", "Estimate and timeline"],
    you: "Decisions on priorities and budget.",
  },
  {
    id: "design",
    title: "Design",
    lead: "Flows first, then screens.",
    text: "You click through realistic prototypes before production code is written, so changes are cheap and every decision is visible.",
    outputs: ["User flows", "Wireframes", "Clickable prototype"],
    you: "Feedback on flows and screens.",
  },
  {
    id: "develop",
    title: "Development",
    lead: "Short, visible cycles.",
    text: "Regular demos on a staging environment. You watch the product take shape and steer it while it is still easy to steer.",
    outputs: ["Iteration demos", "Staging environment", "Clean, documented code"],
    you: "A short review at each demo.",
  },
  {
    id: "test",
    title: "Testing",
    lead: "Proven before it's public.",
    text: "Functional, device and edge-case testing, plus acceptance testing where your own team runs real scenarios.",
    outputs: ["QA across devices", "User acceptance testing", "Performance and security checks"],
    you: "Real scenarios from your team.",
  },
  {
    id: "launch",
    title: "Launch",
    lead: "A calm go-live.",
    text: "Deployment to production, data moved across where needed, and onboarding so the people who use the software are confident from the first day.",
    outputs: ["Deployment", "Data migration", "Team onboarding"],
    you: "A go-live date that suits the business.",
  },
  {
    id: "support",
    title: "Support",
    lead: "Launch is the beginning.",
    text: "Support and improvements guided by how people actually use the product, so it keeps fitting the work as the work changes.",
    outputs: ["Support", "Improvements from real use", "New modules as you grow"],
    you: "Tell us what's working and what isn't.",
  },
];

export const PILLARS = [
  {
    id: "quality",
    title: "Quality",
    text: "Code that is reviewed, tested and structured to be maintained, not just to survive a demo.",
    proof: "Our internal portals ship with role-based access.",
  },
  {
    id: "innovation",
    title: "Innovation that earns its place",
    text: "AI, automation and new frameworks go in where they save someone real time. Never as decoration.",
    proof: "Consult AI uses AI to extract eligibility criteria from tender documents.",
  },
  {
    id: "business",
    title: "Business understanding",
    text: "We judge our work by hours saved, decisions made faster and customers served better.",
    proof: "The BD Portal follows the real bid pipeline, from New Tenders to Financial.",
  },
  {
    id: "scale",
    title: "Built to scale",
    text: "Sensible architecture, role-based access and a data model designed with the screens, so new users and modules don't mean a rebuild.",
    proof: "CIPL HRMS brings records, attendance, leave and payroll into one system.",
  },
  {
    id: "partner",
    title: "Long-term partnership",
    text: "Launch is the beginning: onboarding, support and improvements guided by real use.",
    proof: "Every product we show on this site is live in production.",
  },
];

/** Only technologies named in src/data/company.js. */
export const TECH_GROUPS = [
  {
    id: "web",
    label: "Web & interfaces",
    items: [
      { name: "React", mark: "Re", note: "Websites, portals and dashboards" },
      { name: "Responsive UI", mark: "UI", note: "Mobile-first layouts" },
      { name: "SEO & performance", mark: "SEO", note: "Foundations built in" },
    ],
  },
  {
    id: "back",
    label: "Back end & data",
    items: [
      { name: "Node.js", mark: "JS", note: "APIs and services" },
      { name: "Python", mark: "Py", note: "Data and AI workloads" },
      { name: "APIs & integrations", mark: "API", note: "Connect what you already use" },
    ],
  },
  {
    id: "mobile",
    label: "Mobile",
    items: [
      { name: "Flutter", mark: "Fl", note: "Cross-platform apps" },
      { name: "React Native", mark: "RN", note: "Cross-platform apps" },
      { name: "Android & iOS", mark: "OS", note: "Native when the product needs it" },
    ],
  },
  {
    id: "cloud",
    label: "Cloud, AI & security",
    items: [
      { name: "Cloud", mark: "Cl", note: "Deployment and hosting" },
      { name: "Applied AI", mark: "AI", note: "Document extraction, as in Consult AI" },
      { name: "Role-based access", mark: "RB", note: "Access controls and audit trails" },
    ],
  },
];
