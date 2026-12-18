/**
 * Contact page content and form options.
 *
 * Company facts (email, phone, address, map link, social links) are NOT kept
 * here: they come from the CMS site settings via useCmsSite(), with
 * src/config.js as the fallback. Only verified values are shown.
 */

export const SERVICES = [
  "Business Development & Design",
  "People Management",
  "Finance Management",
  "Site Execution & Tracking",
  "The full platform",
  "Other",
];

export const BUDGETS = ["Not sure yet", "Under \u20b95 lakh", "\u20b95\u201315 lakh", "\u20b915\u201340 lakh", "Above \u20b940 lakh"];

export const TIMELINES = ["As soon as possible", "Within 1 month", "1\u20133 months", "3\u20136 months", "Flexible"];

/** Office hours as listed on the previous Contact page in this repo. */
export const HOURS = "9am \u2013 6pm IST";

/**
 * Sample numbers that ship in config.js / .env.example. They are not a real
 * business line, so the Contact page hides the phone until a real number is
 * saved in the admin (Site settings) or REACT_APP_CONTACT_PHONE.
 */
export const PLACEHOLDER_PHONES = ["+918800242621", "918800242621", "918800242621"];

export function verifiedPhone(site) {
  const href = String(site?.phoneHref || "").replace(/[^+\d]/g, "");
  if (!site?.phone || href.replace(/\D/g, "").length < 7) return null;
  if (PLACEHOLDER_PHONES.includes(href)) return null;
  return { label: site.phone, href };
}

export const SOCIAL_LABELS = {
  linkedin: "LinkedIn",
  instagram: "Instagram",
  facebook: "Facebook",
  twitter: "X (Twitter)",
};

export const START_POINTS = [
  {
    key: "idea",
    label: "An idea",
    line: "\u201cWe want to build something new, but we don\u2019t have a plan yet.\u201d",
    bring: "Who it\u2019s for and the problem it solves. Sketches help, but aren\u2019t needed.",
  },
  {
    key: "challenge",
    label: "A business challenge",
    line: "\u201cSomething in the way we work is slowing us down.\u201d",
    bring: "How the work runs today, and where it gets stuck.",
  },
  {
    key: "requirement",
    label: "A technical requirement",
    line: "\u201cWe know exactly what we need built.\u201d",
    bring: "Your requirements, any existing systems and the timeline you\u2019re working to.",
  },
];

export const TOPICS = [
  {
    key: "product",
    title: "New Product Development",
    line: "Turning an idea into a first release: who it\u2019s for, what it has to do on day one and what can wait.",
    bring: "The problem, the people who have it, and any early sketches.",
  },
  {
    key: "transformation",
    title: "Business Digital Transformation",
    line: "Moving work out of spreadsheets, email threads and paper into systems your team actually uses.",
    bring: "How the work runs today and where it slows down.",
  },
  {
    key: "build",
    title: "Website and Application Development",
    line: "Websites, web applications and mobile apps, designed and built for the people who will use them.",
    bring: "The pages or screens you picture, who signs in and the must-have features.",
  },
  {
    key: "improve",
    title: "Existing Software Improvements",
    line: "Making software you already run faster, clearer or easier to extend.",
    bring: "What works, what doesn\u2019t and what you\u2019d change first.",
  },
  {
    key: "partner",
    title: "Long-Term Technology Partnerships",
    line: "A steady team for the product after launch: new features, support and the next phase.",
    bring: "Your roadmap, and how you\u2019d like to work together.",
  },
];

export const NEXT_STEPS = [
  { title: "Your inquiry reaches our team", text: "The form sends your details straight to AiMantra." },
  { title: "We get in touch", text: "We reply by email or phone to understand what you need." },
  { title: "We shape a plan together", text: "If it\u2019s a fit, we suggest an approach, the steps and an estimate." },
];

/** Smooth-scrolls to the inquiry form and puts the cursor in the first field. */
export function goToForm(event) {
  if (event) event.preventDefault();
  const target = document.getElementById("inquiry");
  if (!target) return;
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  window.setTimeout(
    () => {
      const first = document.getElementById("ctx-name") || document.getElementById("ctx-done");
      first?.focus({ preventScroll: true });
    },
    reduce ? 0 : 650,
  );
}
