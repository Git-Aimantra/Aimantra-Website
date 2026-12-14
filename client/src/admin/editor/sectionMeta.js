/**
 * Labels, help text and field hints for the content editor. Fields not listed
 * here are still editable: the editor infers the input from the stored value.
 * Field keys use "list[].field" for fields inside list items and "group.*" for
 * every field of a group.
 */
export const GROUP_ORDER = ["Site-wide", "Homepage", "Projects & careers", "Contact page", "Not shown on the site right now", "Other"];

const ICONS = [
  ["health", "Heart with pulse"],
  ["infra", "Building"],
  ["hr", "Two people"],
  ["sme", "Bar chart"],
];

const META = {
  site: {
    label: "Site & contact details",
    group: "Site-wide",
    description:
      "Email, phone and address shown as chips in the footer (and used on the contact page). Also company name, tagline, hours and social links.",
    notes:
      "Edit Email, Phone and Address here — they are not under Footer. Leave a field empty to hide that chip on the site.",
    fields: {
      name: { label: "Company name" },
      tagline: { label: "Tagline" },
      email: { label: "Email (footer chip)", type: "email" },
      phone: { label: "Phone (footer chip)", hint: "Shown as-is; use a format like +91 98765 43210." },
      address: { label: "Address (footer chip)" },
      mapsUrl: { label: "Google Maps link", type: "url", hint: "Makes the address chip open Maps." },
      hours: { label: "Office hours" },
      "social.*": { type: "url", hint: "Full https:// link. Leave empty to hide the icon." },
    },
  },
  footer: {
    label: "Footer",
    group: "Site-wide",
    description:
      "Studio line, link groups, legal links and the 'Start a project' call to action. Email, phone and address chips are edited under Site & contact details.",
    notes: "To change the email / phone / location chips, open Content → Site & contact details.",
    fields: {
      studioLine: {
        label: "Studio line (under the logo)",
        type: "textarea",
        hint: "Short line under the horizontal logo, e.g. Software studio in Gurugram…",
      },
      ctaTitle: { label: "CTA title" },
      ctaText: { label: "CTA text", type: "textarea" },
      ctaButton: { label: "CTA button label" },
      "groups[].links[].to": { label: "Link (path such as /about or /#services)" },
      "legal[].to": { label: "Link" },
    },
    templates: { "groups[].links": { label: "", to: "/" }, legal: { label: "", to: "/" } },
  },
  hero: {
    label: "Hero",
    group: "Homepage",
    description: "The 'Live in production' label and the background film.",
    notes:
      "Video files are too large to upload through the admin. Put them in client/public/media (or on a CDN) and paste the path or URL here. The product links under the hero come from Projects.",
    fields: { liveLabel: { label: "Label above the product links" } },
  },
  statement: {
    label: "01 · Approach statement",
    group: "Homepage",
    description: "The big scrolling statement and the three 'How we work' pillars.",
    fields: {
      "phrases[].t": { label: "Phrase" },
      "phrases[].c": { label: "Style", type: "select", options: [["", "Normal"], ["em", "Accent (italic blue)"]] },
      "phrases[].glue": { label: "Keep as one unit (no word-by-word reveal)" },
    },
    templates: { phrases: { t: "", c: "", glue: false } },
  },
  servicesOverview: {
    label: "What we do (service cards)",
    group: "Projects & careers",
    description: "Heading and the four service cards on the homepage (#services).",
    fields: {
      "cards[].key": { label: "Illustration", type: "select", options: [["web", "Website"], ["apps", "Web application"], ["mobile", "Mobile app"], ["software", "Custom software"]] },
      "cards[].card": { label: "Card text", type: "textarea" },
    },
  },
  services: {
    label: "Services explorer",
    group: "Homepage",
    description: "The 'Four ways we move a business forward' list: each service's title and preview image.",
    fields: {
      "items[].previewImage": { label: "Preview image", type: "image" },
      "items[].previewAlt": { label: "Preview image description (alt text)" },
      "items[].proof": { label: "Project shown as proof (project id)" },
      "items[].url": { label: "Address shown in the browser frame" },
      "items[].phone": { label: "Show in a phone frame (only when there is no preview image)" },
    },
  },
  industries: {
    label: "05 · Industries",
    group: "Homepage",
    description: "Heading, intro and the industry cards.",
    fields: {
      "cards[].icon": { type: "select", options: ICONS },
      "cards[].placeholder": { label: "Chips are placeholders (dashed outline)" },
      "cards[].wide": { label: "Full-width card" },
      titleAccent: { label: "Title (blue part)" },
      titleLead: { label: "Title (white part)" },
    },
    templates: { cards: { id: "", icon: "sme", title: "", text: "", chips: [], placeholder: false, wide: false } },
  },
  process: {
    label: "Process",
    group: "Homepage",
    description: "Heading and the five process steps.",
    fields: { "steps[].verb": { label: "Short line" } },
  },
  founder: {
    label: "Founder",
    group: "Homepage",
    description: "Founder photo, name, role, quote and text (homepage, About and Career pages).",
    fields: {
      image: { type: "image", label: "Photo" },
      emphasis: { label: "Words in the quote shown in italic blue", hint: "Must appear in the quote exactly." },
    },
  },
  difference: {
    label: "Why choose AiMantra",
    group: "Homepage",
    description: "The industry default vs AiMantra standard comparison.",
    fields: {
      "items[].topic": { label: "Row label" },
      "items[].market": { label: "Industry default", type: "textarea" },
      "items[].ours": { label: "AiMantra standard", type: "textarea" },
    },
  },
  faq: {
    label: "FAQ",
    group: "Homepage",
    description: "Heading and the questions and answers.",
    fields: {
      titleLines: { label: "Title lines (white)" },
      titleAccent: { label: "Last title line (blue)" },
      "items[].q": { label: "Question" },
      "items[].a": { label: "Answer", type: "textarea" },
    },
    templates: { items: { q: "", a: "" } },
  },
  projects: {
    label: "Projects",
    group: "Projects & careers",
    description: "Every live product: name, text, links, screenshots and reels. Used by the hero links, Services, Projects and project pages.",
    notes: "The 'Our work' section on the homepage still reads the bundled project list (Work.jsx was left unchanged), so edits here show on the other pages.",
    fields: {
      "items[].id": { label: "ID (used in links, e.g. /projects#id)" },
      "items[].reel": { type: "media", label: "Reel video (path or URL)" },
      "items[].url": { type: "url", label: "Live site URL" },
      "items[].caseStudy": { label: "Case study path (optional)" },
      "items[].reelRate": { type: "number", label: "Reel playback speed" },
      "concepts[].image": { type: "image" },
    },
  },
  careers: {
    label: "Careers",
    group: "Projects & careers",
    description: "Open roles on the Career page, and the options in the application form.",
    fields: {
      "openings[].id": { label: "ID (short, unique, e.g. frontend-engineer)" },
      "openings[].description": { type: "textarea" },
      "openings[].type": { label: "Type (e.g. Full-time · Hybrid)" },
    },
    templates: {
      openings: { id: "", title: "", department: "", experience: "", type: "", location: "", description: "" },
    },
  },
  contact: {
    label: "Contact page",
    group: "Contact page",
    description: "Form dropdown options, the 'Not sure where to start?' prompts and the next steps.",
    fields: { formServices: { label: "Service options" } },
  },
  principles: {
    label: "Principles",
    group: "Not shown on the site right now",
    description: "Four principles (the About page section that used them is commented out).",
  },
  strengths: {
    label: "Strengths",
    group: "Not shown on the site right now",
    description: "Strengths with proof points (not rendered at the moment).",
  },
  industryEvidence: {
    label: "Industries (older version)",
    group: "Not shown on the site right now",
    description: "The earlier industry list with product evidence, kept from company.js.",
  },
};

export function sectionInfo(key) {
  return { label: key, group: "Other", description: "", fields: {}, templates: {}, ...(META[key] || {}) };
}
