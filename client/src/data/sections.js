/**
 * Homepage and footer copy that used to be hard-coded inside the components.
 * It is the built-in (fallback) content; the live values come from the CMS
 * (see data/content.js). Keep the text here identical to what the site shows.
 */

export const HERO = {
  liveLabel: "Live in production",
  film: {
    webm: "",
    mp4: "/media/aimantra-spark-hero-1080p-enhanced.mp4",
    webmSmall: "",
    mp4Small: "/media/aimantra-spark-hero-1080p-enhanced.mp4",
    posterAvif: "/media/spark-hero-poster.avif",
    poster: "/media/spark-hero-poster.webp",
    posterJpg: "/media/spark-hero-poster.jpg",
    posterSmall: "/media/spark-hero-poster-960.webp",
    posterSmallJpg: "/media/spark-hero-poster-960.jpg",
  },
};

/**
 * The statement, split into phrases so the key ones can carry an accent:
 *   c: "em" = italic in brand blue; glue = no space before the phrase.
 */
export const STATEMENT = {
  eyebrow: "Approach",
  phrases: [
    { t: "Most software asks a business to change how it works. We do it", c: "", glue: false },
    { t: "the other way round:", c: "em", glue: true },
    { t: "we learn how the work actually happens,", c: "", glue: false },
    { t: "the people, the paperwork, the decisions,", c: "", glue: false },
    { t: "and build the software", c: "", glue: false },
    { t: "around it.", c: "em", glue: true },
  ],
  subheading: "How we work",
  pillars: [
    {
      title: "We understand the problem.",
      text: "Conversations with the people closest to the work come before any screen. The brief is where we start; how the job really gets done is the specification.",
    },
    {
      title: "We build it properly.",
      text: "Websites, web and mobile apps and custom systems, engineered to be maintained and extended, not just demoed.",
    },
    {
      title: "We help you move forward.",
      text: "Launch is the beginning: onboarding, support and improvements guided by how people actually use the product.",
    },
  ],
};

export const SERVICES_OVERVIEW_HEAD = {
  eyebrow: "What we do",
  title: "Four services. One team accountable for all of it.",
  aside:
    "Strategy, design, engineering and support stay under one roof, so nothing gets lost between the website, the app and the systems behind them.",
};

export const SERVICES_EXPLORER_HEAD = {
  eyebrow: "Services",
  title: "Four ways we move a business forward.",
  aside: "Each one is something we already run in production. Choose a service to see where it lives.",
};

/* Illustration in the browser-frame preview for each service (1200w; a -640 file sits beside each). */
export const SERVICE_PREVIEWS = {
  "sv-web": {
    src: "/media/responsive-web-design.webp",
    alt: "Illustration of a responsive website shown on a desktop monitor, laptop, tablet and phone",
  },
  "sv-apps": {
    src: "/media/web-app-dashboard.webp",
    alt: "Illustration of a web application dashboard with charts, a workflow diagram and connected tools",
  },
  "sv-mobile": {
    src: "/media/mobile-app-ecosystem.webp",
    alt: "Illustration of a mobile app on a smartphone surrounded by connected feature icons",
  },
  "sv-software": {
    src: "/media/connected-ai-core.webp",
    alt: "Illustration of an AI core connected to code, analytics, cloud and automation modules",
  },
};

export const HOME_INDUSTRIES = {
  eyebrow: "Industries",
  titleLead: "Industries",
  titleAccent: "We Serve",
  intro: "Deep domain experience in sectors where software has to work on project sites, in clinics and across large teams.",
  cards: [
    {
      id: "health",
      icon: "health",
      title: "Healthcare & Wellness",
      text: "An integrated Ayurvedic marketplace, teleconsultation and personalised care plans.",
      chips: ["Live: AyurMuni"],
      placeholder: false,
      wide: false,
    },
    {
      id: "infra",
      icon: "infra",
      title: "Infrastructure & Civil Engineering",
      text: "Tender intelligence, bid management and project reporting for railways, highways and ropeways.",
      chips: ["Consult AI", "BD Portal", "DPR Portal"],
      placeholder: false,
      wide: false,
    },
    {
      id: "hr",
      icon: "hr",
      title: "HR & Workforce",
      text: "Attendance, leave, payroll and employee records for growing teams.",
      chips: ["Live: CIPL HRMS"],
      placeholder: false,
      wide: false,
    },
    {
      id: "sme",
      icon: "sme",
      title: "Growing Businesses & SMEs",
      text: "Websites, apps and custom tools that grow with you.",
      chips: ["[Add an example]"],
      placeholder: true,
      wide: true,
    },
  ],
};

export const PROCESS_HEAD = {
  eyebrow: "Process",
  title: "From first conversation to working software.",
  aside: "Five steps, each with something you can see and sign off before we move on.",
};

export const FOUNDER_EXTRA = {
  eyebrow: "Founder",
  /* Phrase set in italic Mantra Blue inside the quote (skipped if the quote no longer contains it). */
  emphasis: "designed with care",
};

export const DIFFERENCE_HEAD = {
  eyebrow: "Advantage",
  title: "Why Choose AiMantra",
  marketLabel: "Industry default",
  oursLabel: "AiMantra standard",
};

export const FAQ = {
  eyebrow: "FAQ",
  titleLines: ["Frequently", "Asked"],
  titleAccent: "Questions",
  items: [
    {
      q: "How much does a website or app cost?",
      a: "It depends on the problem, the surfaces involved and how much of the work is new versus rebuilding what you already have. After we understand the brief, you get a free proposal with a clear scope, approach and fixed quote — before any build starts.",
    },
    {
      q: "How long does a project take?",
      a: "A focused website is usually measured in weeks; web applications, mobile apps and custom systems take longer because of roles, data and integrations. You see working software on a staging environment in short cycles, so the timeline stays visible and adjustable.",
    },
    {
      q: "Who owns the code?",
      a: "You do. The product, source code and related intellectual property for the work we deliver transfer to you on final payment, so your team can maintain and extend it without depending on us.",
    },
    {
      q: "Do you provide support after launch?",
      a: "Yes. Launch is the beginning: we handle deployment and handover, train the people who will use the product, and stay on for support and improvements guided by how it is actually used.",
    },
    {
      q: "Do you sign an NDA?",
      a: "Yes. We are happy to sign a mutual NDA before you share sensitive process details, documents or product plans.",
    },
    {
      q: "Do you work with clients outside Gurugram?",
      a: "Yes. Our studio is in Gurugram, and we work with teams across India and abroad — online by default, and in person when the project needs it.",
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
      label: "Services",
      links: [
        { label: "Website Development", to: "/services#sv-web" },
        { label: "Web Applications", to: "/services#sv-apps" },
        { label: "Mobile Apps", to: "/services#sv-mobile" },
        { label: "Custom Software", to: "/services#sv-software" },
      ],
    },
    {
      label: "Work",
      links: [
        { label: "AyurMuni", to: "/projects/ayurmuni" },
        { label: "Consult AI", to: "/projects/consultai" },
        { label: "CIPL HRMS", to: "/projects/hrms" },
        { label: "BD Portal", to: "/projects/bd" },
        { label: "DPR Portal", to: "/projects/dpr" },
      ],
    },
  ],
  legal: [
    { label: "Privacy", to: "/privacy" },
    { label: "Terms", to: "/terms" },
    { label: "Cookies", to: "/cookies" },
  ],
  ctaTitle: "Start a project",
  ctaText: "Bring us the problem. We'll bring the software.",
  ctaButton: "Get a free proposal",
  ctaKicker: "Engage",
  secondaryLabel: "View work",
  secondaryTo: "/projects",
  copyrightName: "AiMantra",
  studioLine: "Software studio in Gurugram — websites, apps and custom systems that ship.",
};
