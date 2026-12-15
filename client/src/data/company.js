/** Company content shared across pages. Drawn from AiMantra's own copy. */

export const SERVICES = [
  {
    id: "sv-web",
    num: "01",
    title: "Website Development",
    line: "Websites that explain you in seconds, then ask for the next step.",
    text: "Fast, search-friendly, mobile-first websites with a clear story and a clear next step. Built on modern frameworks so your team can keep the content current after launch.",
    points: ["Company and brand websites", "Product and landing pages", "Content you can update yourself", "Performance and SEO foundations"],
    proof: "ayurmuni",
    image: "/work/ayurmuni-desktop.webp",
    url: "ayurmuni.com",
  },
  {
    id: "sv-apps",
    num: "02",
    title: "Web Application Development",
    line: "The platforms your team and customers sign into every day.",
    text: "Browser products with accounts, roles, workflows and dashboards. The data model and the screens are designed together, so the system matches how decisions are actually made.",
    points: ["Role-based portals", "Dashboards and reporting", "Workflows and approvals", "APIs and integrations"],
    proof: "consultai",
    image: "/work/consultai-desktop.webp",
    url: "civilmantra.consult-ai.in",
  },
  {
    id: "sv-mobile",
    num: "03",
    title: "Mobile App Development",
    line: "Your service, sized for a hand and a moving connection.",
    text: "Android and iOS experiences designed for thumbs, short sessions and uneven networks. Native or cross-platform (Flutter, React Native), chosen for the product rather than the trend.",
    points: ["Customer-facing apps", "Field and employee apps", "Booking and consultation flows", "Notifications and offline support"],
    proof: "ayurmuni",
    image: "/work/ayurmuni-mobile.webp",
    phone: true,
  },
  {
    id: "sv-software",
    num: "04",
    title: "Custom Software Development",
    line: "When nothing off the shelf fits, we build the thing that does.",
    text: "HR, operations, reporting and internal tools shaped around how your team already works. Secure by default, with access controls and audit trails where the work needs them.",
    points: ["HR, attendance and payroll", "Bid and pipeline management", "Project and progress reporting", "Data migration and integration"],
    proof: "bd",
    image: "/work/bd-desktop.webp",
    url: "businessdevelopment.aimantra.co",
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
    evidence: "Consult AI · DPR Portal",
    projectId: "consultai",
    image: "/work/consultai-mobile.webp",
    position: "center 10%",
  },
  {
    id: "hr",
    name: "HR & workforce",
    text: "Employee records, attendance, leave and payroll for an enterprise team.",
    evidence: "CIPL HRMS",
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

export const PROCESS = [
  {
    id: "understand",
    num: "01",
    title: "Understand",
    verb: "We listen first.",
    text: "Requirement map, scope and priorities, estimate and timeline.",
    outputs: [],
  },
  {
    id: "design",
    num: "02",
    title: "Design",
    verb: "Flows first, then screens.",
    text: "User flows, wireframes and a clickable prototype.",
    outputs: [],
  },
  {
    id: "develop",
    num: "03",
    title: "Develop",
    verb: "Short, visible cycles.",
    text: "Regular demos on a staging site, with clean, documented code.",
    outputs: [],
  },
  {
    id: "test",
    num: "04",
    title: "Test",
    verb: "Proven before it's public.",
    text: "QA across devices, testing, performance and security checks.",
    outputs: [],
  },
  {
    id: "deliver",
    num: "05",
    title: "Deliver",
    verb: "Launch is the beginning.",
    text: "Handover, team training and improvements based on real use.",
    outputs: [],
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

/** Market default vs what AiMantra delivers — used on home and services. */
export const DIFFERENCE = [
  {
    id: "process",
    topic: "The brief",
    market: "Template software that asks your team to change how the work gets done.",
    ours: "We learn the people, paperwork and decisions first, then build around that reality.",
  },
  {
    id: "demo",
    topic: "What you see",
    market: "Polished demos and feature lists that struggle once real users arrive.",
    ours: "Live products you can sign into — built to be maintained, extended and lived with.",
  },
  {
    id: "tech",
    topic: "Technology",
    market: "A fashionable stack sold as innovation, whether or not it fits the job.",
    ours: "React, AI and cloud only where they remove a real task — never as decoration.",
  },
  // {
  //   id: "outcome",
  //   topic: "How we judge it",
  //   market: "Success measured in screens shipped and buzzwords on a slide.",
  //   ours: "Hours saved, decisions made faster, customers served better.",
  // },
  {
    id: "after",
    topic: "After launch",
    market: "Handover, then silence — until the next change request invoice.",
    ours: "Launch is the beginning: onboarding, support and improvements guided by real use.",
  },
];

export const CEO = {
  name: "Susheel Bhardwaj",
  role: "Founder & CMD  ",
  image: "/leadership/ceo.jpg",
  quote: "“Intelligent platforms, automation systems and scalable products, designed with care and built to scale.”",
  body: "From Gurugram, AiMantra helps startups and enterprises turn ambitious ideas into products that ship: HRMS, analytics platforms and AI-powered enterprise tools built for real use, not demos.",
};

export const TAGLINE = "Unleashing innovation, beyond imagination.";
