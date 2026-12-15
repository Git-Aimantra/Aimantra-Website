/**
 * Built-in (fallback) copy for the pages and site chrome that used to be
 * hard-coded inside components. Each export is one CMS section (see
 * data/defaults.js); the live values come from Admin -> Content. Keep this file
 * free of React/JSX imports: the server seed export bundles it for Node.
 * Text may use {company} and {email}; they are filled in from Site & contact details.
 */
import { SERVICE_DETAILS, STEPS, PILLARS, TECH_GROUPS } from "../screens/Services/serviceContent";
import { TOPICS } from "../screens/Contact/contactData";

export const NAVBAR = {
  links: [
    { label: "Home", to: "/" },
    { label: "Projects", to: "/projects" },
    { label: "Career", to: "/career" },
    { label: "Contact", to: "/contact" },
  ],
  ctaLabel: "Get a free proposal",
  ctaTo: "/contact",
  menuLabel: "Menu",
};

export const SEO = {
  siteName: "AiMantra",
  homeTitle: "AiMantra | Websites, Apps & Custom Software, Gurugram",
  pages: {
    home: {
      title: "",
      description:
        "AiMantra is a software studio in Gurugram that designs and builds websites, web applications, mobile apps and custom software, including AyurMuni, Consult AI and enterprise HR, bid and reporting portals.",
    },
    about: {
      title: "About",
      description:
        "AiMantra is a software development company in Gurugram building websites, web applications, mobile apps and custom software, including AyurMuni, Consult AI and enterprise HRMS portals.",
    },
    services: {
      title: "Services",
      description:
        "Website development, web applications, mobile apps and custom software from AiMantra in Gurugram: one team from discovery to launch and support, with live products like AyurMuni, Consult AI, CIPL HRMS and the BD and DPR portals.",
    },
    projects: {
      title: "Projects",
      description:
        "AiMantra's work: AyurMuni, the Business Development Portal, CIPL HRMS, the DPR Portal and Consult AI. Live products designed and built by our team, shown with real screens.",
    },
    career: {
      title: "Careers",
      description:
        "Careers at AiMantra, Gurugram. Build websites, web and mobile apps and custom software used every day, from AyurMuni and Consult AI to enterprise HR, bid and reporting portals. Send a general application.",
    },
    contact: {
      title: "Contact",
      description:
        "Tell AiMantra what you're planning: a website, web application, mobile app or custom software. Send a project inquiry or email us. Gurugram, India.",
    },
    privacy: { title: "", description: "" },
    terms: { title: "", description: "" },
    cookies: { title: "", description: "" },
    notFound: { title: "Page not found", description: "" },
  },
};

export const SERVICES_PAGE = {
  hero: {
    eyebrow: "Services · Software studio, Gurugram",
    titleLine1: "From the first click",
    titleLine2: "to the",
    titleAccent: "systems behind it.",
    lead:
      "Websites, web applications, mobile apps and custom software, designed and engineered by one team that learns how your business works before it writes a line of code.",
    ctaLabel: "Let's Discuss Your Project",
    ctaTo: "/contact",
    secondaryLabel: "Explore services",
    tags: ["Web application", "Mobile-first", "Applied AI"],
    caption: "Real screens from Consult AI and AyurMuni.",
  },
  labels: {
    offer: "What we offer",
    problems: "Problems we solve",
    approach: "Our approach",
    tech: "Technologies & capabilities",
    seeProject: "See the project",
    shiftEyebrow: "Problems we solve",
    shiftTitle: "From friction to a site that works.",
    before: "Before",
    after: "With AiMantra",
    mobileCaption: "Phone screens captured from the live Consult AI, AyurMuni and CIPL HRMS products.",
    evidence: "Evidence",
  },
  details: SERVICE_DETAILS,
  process: {
    eyebrow: "How we work",
    title: "Seven steps, no surprises.",
    aside: "The same method for a website or an enterprise portal. Pick a step to see what happens and what you get.",
    outputsLabel: "What you get",
    youLabel: "From you",
    steps: STEPS,
  },
  why: {
    eyebrow: "Why AiMantra",
    title: "Judged by what ships, not what's promised.",
    lead:
      "We would rather show you a product that's live than a number on a slide. Each reason below points to something you can open today.",
    linkLabel: "See all projects",
    pillars: PILLARS,
  },
  tech: {
    eyebrow: "Technology & expertise",
    title: "Modern technology, chosen for the problem.",
    aside: "Picked for the job rather than the trend, and kept to what we actually use in the products we ship.",
    groups: TECH_GROUPS,
  },
};

export const PROJECTS_PAGE = {
  hero: {
    eyebrow: "Projects · Selected work",
    titleLine1: "Ideas We Turned Into",
    titleAccent: "Digital Experiences.",
    lead:
      "Explore how we transform business challenges into meaningful digital products through strategy, creativity, and technology.",
    ctaLabel: "Start Your Project",
    ctaTo: "/contact",
    secondaryLabel: "See the work",
    stripHint: "Real screens from five live products",
  },
  work: {
    eyebrow: "Featured work",
    titleSuffix: "products,",
    titleAccent: "live today.",
    aside:
      "Every screen on this page was captured from the live product. Open a project for the full story, or visit the site itself.",
  },
  labels: {
    contribution: "AiMantra's contribution",
    viewProject: "View Project",
    workflow: "The workflow on the live product",
  },
  industries: {
    eyebrow: "Industries",
    titleLead: "Different sectors,",
    titleAccent: "one way of working.",
    aside: "Each sector below links to the live work behind it.",
    items: [
      { key: "healthcare", name: "Healthcare", line: "Consultations, self-assessment and care routines people can follow.", ids: ["ayurmuni"] },
      { key: "business", name: "Business Management", line: "Pipelines, registers and decisions, so a team knows what to work on next.", ids: ["bd"] },
      { key: "hr", name: "Human Resources", line: "Records, attendance, leave and payroll behind role-based access.", ids: ["hrms"] },
      { key: "enterprise", name: "Enterprise Solutions", line: "Portals that bring a whole portfolio of projects, budgets and letters into one view.", ids: ["dpr", "bd", "hrms"] },
      { key: "ai", name: "AI-Powered Experiences", line: "AI that reads long documents, with people reviewing what it extracts.", ids: ["consultai"] },
    ],
  },
};

export const CAREER_PAGE = {
  hero: {
    eyebrow: "Careers · Gurugram",
    titleLine1: "Build Your Future.",
    titleLine2: "Create What's Next.",
    lead:
      "At AiMantra, we believe great technology starts with great people. Bring your ideas, curiosity, and ambition — and build meaningful digital experiences with us.",
    ctaLabel: "Explore Opportunities",
    secondaryLabel: "Let's Connect",
    workLabel: "What you'd work on",
    workLinks: [
      { label: "AyurMuni", to: "/projects#ayurmuni" },
      { label: "Consult AI", to: "/projects#consultai" },
      { label: "CIPL HRMS", to: "/projects/hrms" },
      { label: "BD Portal", to: "/projects#bd" },
      { label: "DPR Portal", to: "/projects#dpr" },
    ],
    nodes: ["Curiosity", "Ideas", "Craft", "Live in production"],
  },
  why: {
    eyebrow: "Why work with AiMantra",
    title: "Real products, real users, and room to do your best work.",
    aside: "Six reasons, each one pointing at something you can open on this site today.",
    reasons: [
      {
        id: "projects",
        title: "Meaningful Projects",
        text: "Work on software people use every day: an Ayurveda consultation platform, a tender-intelligence workspace for civil contractors, and the HR, bid and project-reporting portals teams sign into each morning.",
        proof: "AyurMuni · Consult AI · CIPL HRMS · BD Portal · DPR Portal",
      },
      {
        id: "learning",
        title: "Continuous Learning",
        text: "Every project is a new domain. Ayurveda one month, civil tenders, payroll or railway project reporting the next. You learn how a business really works, not just a new framework.",
        proof: "Consult AI turns long tender documents into structured criteria.",
      },
      {
        id: "freedom",
        title: "Creative Freedom",
        text: "Problem before pixels. When a process doesn't fit a template, we design software that fits the process, so questioning the brief and proposing a better way is part of the job.",
        proof: "AyurMuni turns Ayurveda's Prakriti framework into a guided online assessment.",
      },
      {
        id: "collab",
        title: "Collaborative Culture",
        text: "Strategy, design, engineering and support sit in one team, close to the people who will use the software. You hear the problem first-hand, not through layers.",
        proof: "One team designs and engineers every product on this site.",
      },
      {
        id: "growth",
        title: "Professional Growth",
        text: "Own a surface, ship it, and take the next one. Short, visible cycles and regular demos mean your work reaches real users, and you see what it changes.",
        proof: "The BD Portal follows every bid from New Tenders to Financial.",
      },
      {
        id: "innovation",
        title: "Innovation-Driven Environment",
        text: "AI, automation and new frameworks go in where they save someone real time, like pulling eligibility criteria out of a long tender document. Never as decoration.",
        proof: "Consult AI uses AI to extract eligibility criteria from tender documents.",
      },
    ],
  },
  life: {
    eyebrow: "Life at AiMantra",
    title: "How the work actually happens.",
    aside: "The way we work, shown through the products it has produced.",
    build: {
      kicker: "Building real-world solutions",
      title: "Five platforms, live in production.",
      text: "AyurMuni, Consult AI, CIPL HRMS, the BD Portal and the DPR Portal: software real teams rely on, not demos.",
      linkLabel: "See the projects",
    },
    collab: {
      kicker: "Team collaboration",
      title: "The people who'll use it are in the room.",
      text: "Designers and engineers sit with the people doing the work, from the first conversation to launch.",
    },
    learn: {
      kicker: "Learning & knowledge sharing",
      title: "Every domain gets written down.",
      text: "Requirement maps, user flows and documented code, so the next person can pick up where you left off.",
      domains: ["Ayurveda & wellness", "Civil tenders", "HR & payroll", "Railway projects", "Bid pipelines", "Highways & ropeways"],
    },
    solve: {
      kicker: "Creative problem-solving",
      title: "An ancient framework, turned into a guided online assessment.",
      text: "AyurMuni turns Ayurveda's Prakriti body-type framework into something anyone can complete on a phone.",
    },
    innovate: {
      kicker: "Innovation & experimentation",
      title: "Prototype first, then build.",
      text: "Ideas are clicked through as realistic prototypes before production code, so they are tested while they are cheap to change. AI goes in only where it removes a real task.",
    },
  },
  openings: {
    eyebrow: "Opportunities",
    titleOpen: "Open roles at AiMantra.",
    titleNone: "Opportunities at AiMantra.",
    loading: "Loading open roles…",
    emptyChip: "No current openings",
    emptyTitle: "We're not hiring for a specific role right now.",
    emptyText:
      "New roles appear here as soon as they open. In the meantime, if you'd like to build websites, web and mobile apps or custom software with us, send a general application and tell us what you'd bring.",
    emptyCta: "Send a general application",
    emptyLink: "See what we build",
  },
  apply: {
    eyebrow: "General application",
    title: "Don't See Your Role? Let's Talk.",
    lead: "Tell us who you are, what you like to build and attach your resume. It goes straight to our team.",
    steps: [
      { title: "Send it once.", text: "Your details and resume reach our team by email; your resume isn't published or stored on the website." },
      { title: "We read it.", text: "We look at your experience and the kind of work you want to do." },
      { title: "We get in touch", text: "if there's a fit, now or when a matching role opens." },
    ],
  },
};

export const CONTACT_PAGE = {
  hero: {
    eyebrow: "Contact",
    titleLine1: "Let’s Build Something",
    titleAccent: "Meaningful Together.",
    lead:
      "Every great digital experience starts with a conversation. Tell us what you’re planning, and let’s explore how Aimantra can help bring your vision to life.",
    ctaLabel: "Start a Conversation",
    chatTitle: "New conversation",
    chatTo: "to AiMantra",
    chatName: "AiMantra",
    chatReply: "Let’s talk it through.",
  },
  rail: { email: "Email", phone: "Phone", office: "Office", hours: "Hours", follow: "Follow" },
  inquiry: {
    eyebrow: "Project inquiry",
    titleLead: "Tell us about",
    titleAccent: "your project.",
    lead: "Share as much or as little as you like. The more we know, the more useful our first conversation will be.",
    emailPrompt: "Prefer email? Write to",
  },
  start: {
    eyebrow: "No brief needed",
    titleLead: "Not Sure Where to Start?",
    titleAccent: "That’s Okay.",
    lead:
      "You don’t need a finished specification to talk to us. Bring an idea, a business challenge or a technical requirement, and we’ll work out the next step together.",
    ctaLabel: "Start a Conversation",
    bringLabel: "Bring:",
  },
  topics: {
    eyebrow: "What we can discuss",
    titleLead: "Five good reasons",
    titleAccent: "to get in touch.",
    centerLabel: "You + us",
    buttonLabel: "Discuss this with us",
    items: TOPICS,
  },
  location: {
    eyebrow: "Where we are",
    titlePrefix: "Based in",
    mapButton: "Load Google Map",
    mapsLink: "Open in Google Maps",
    note: "The map loads from Google only when you ask for it.",
  },
};

export const LEGAL = {
  eyebrow: "Legal",
  updatedLabel: "Last updated:",
  updated: "",
  tocLabel: "On this page",
  pages: [
    {
      key: "privacy",
      title: "Privacy Policy",
      sections: [
        { heading: "Information we collect", text: "We collect the details you submit through our contact, newsletter and career forms (such as name, email, phone number, company and resume files), along with basic technical data such as browser type and pages visited." },
        { heading: "How we use it", text: "We use this information to respond to enquiries, process job applications, improve our website and services, and send updates you have asked for. We do not sell your personal information." },
        { heading: "Sharing", text: "We share data only with service providers who help us operate the website and our business, or where required by law." },
        { heading: "Retention & your rights", text: "We keep information only as long as needed for the purposes above. You may request access, correction or deletion of your personal data at any time." },
        { heading: "Contact", text: "Questions about this policy? Email {email}." },
      ],
    },
    {
      key: "terms",
      title: "Terms of Service",
      sections: [
        { heading: "Use of this website", text: "By using this website you agree to use it lawfully and not to interfere with its operation or attempt to access areas you are not authorised to use." },
        { heading: "Intellectual property", text: "All content, logos and designs on this website belong to {company} or its licensors and may not be reproduced without permission." },
        { heading: "No warranty", text: "The website and its content are provided “as is”. We make reasonable efforts to keep information accurate but do not guarantee it is complete or current." },
        { heading: "Limitation of liability", text: "To the extent permitted by law, {company} is not liable for losses arising from use of this website." },
        { heading: "Contact", text: "Questions about these terms? Email {email}." },
      ],
    },
    {
      key: "cookies",
      title: "Cookie Policy",
      sections: [
        { heading: "What are cookies", text: "Cookies and similar technologies are small files stored on your device that help a website remember your preferences and understand how it is used." },
        { heading: "How we use them", text: "This website uses essential storage (for example to remember theme or an admin session) and Google Tag Manager / analytics cookies to understand how the site is used (pages visited, approximate location, and referral source). We do not use advertising cookies to sell ads." },
        { heading: "Managing cookies", text: "You can clear or block cookies at any time through your browser settings." },
        { heading: "Contact", text: "Questions? Email {email}." },
      ],
    },
  ],
};

export const HOMEPAGE = {
  showShowreel: true,
  showStatement: true,
  showWork: true,
  showServices: true,
  showIndustries: true,
  showFounder: true,
  showDifference: true,
  showFaq: true,
};

export const NOT_FOUND = {
  eyebrow: "Error 404",
  title: "Page not found",
  text: "The page you’re looking for doesn’t exist or has been moved.",
  homeLabel: "Back to home",
  backLabel: "Go back",
  frameUrl: "aimantra.co/404",
};

/** Replaces {company} and {email} in admin-edited text. */
export function fillTokens(text, site) {
  return String(text == null ? "" : text)
    .replace(/\{company\}/g, (site && site.name) || "AiMantra")
    .replace(/\{email\}/g, (site && site.email) || "");
}
