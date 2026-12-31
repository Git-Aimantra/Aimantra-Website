/**
 * Help answers for the superadmin. A question is matched against section names,
 * field labels and common phrasings, then the Help page can open that screen.
 */
import { SECTION_KEYS, sectionInfo } from "./editor/sectionMeta";

const STOP = new Set([
  "a", "an", "the", "i", "me", "my", "we", "our", "you", "your", "to", "for", "of", "in", "on", "at",
  "from", "with", "how", "where", "can", "do", "does", "did", "this", "that", "these", "those",
  "please", "want", "need", "page", "section", "admin", "website", "site",
]);

const PAGES = [
  {
    id: "dashboard",
    to: "/admin",
    title: "Dashboard",
    group: "Admin",
    answer: "The dashboard shows enquiry counts, applications and shortcuts to common edits.",
    keywords: ["dashboard", "home", "overview", "stats"],
  },
  {
    id: "analytics",
    to: "/admin/analytics",
    title: "Analytics",
    group: "Admin",
    answer: "Open Analytics to see visitors, traffic sources, devices and conversion events.",
    keywords: ["analytics", "visitors", "traffic", "google analytics", "ga"],
  },
  {
    id: "content",
    to: "/admin/content",
    title: "All content",
    group: "Admin",
    answer: "All content lists every website section. Open a card to edit it.",
    keywords: ["all content", "cms", "sections", "website content"],
  },
  {
    id: "enquiries",
    to: "/admin/enquiries",
    title: "Enquiries",
    group: "Inbox",
    answer: "Open Enquiries to read messages sent from the Contact form.",
    keywords: ["enquiries", "enquiry", "inquiries", "contact form", "contact form enquiries", "messages", "leads", "unread"],
    boost: 10,
  },
  {
    id: "applications",
    to: "/admin/applications",
    title: "Job applications",
    group: "Inbox",
    answer: "Open Job applications to review CVs and career submissions.",
    keywords: ["applications", "jobs", "cv", "resume", "career applications", "hiring"],
    boost: 6,
  },
  {
    id: "mail",
    to: "/admin/mail",
    title: "Email templates",
    group: "Settings",
    answer: "Open Email templates to edit admin alerts and visitor auto-replies.",
    keywords: ["email templates", "mail", "auto reply", "notification email"],
  },
  {
    id: "password",
    to: "/admin/password",
    title: "Password",
    group: "Settings",
    answer: "Open Password to change the superadmin login password.",
    keywords: ["password", "login", "change password"],
  },
];

const INTENTS = [
  {
    id: "hide-founder",
    to: "/admin/content/founder",
    title: "Founder",
    group: "Homepage",
    answer: "Open Founder and turn off Show this section, then save. Homepage layout also has a founder switch; both need to be on for the founder block to appear.",
    keywords: ["hide founder", "show founder", "founder section", "leadership", "cmd", "ceo"],
    boost: 8,
  },
  {
    id: "hide-project",
    to: "/admin/content/projects",
    title: "Projects (your products)",
    group: "Projects",
    answer: "Open Projects, expand the one product, turn Show this project off or on, then save. Leave Show this section on unless you want to hide every project.",
    keywords: ["hide project", "show project", "disable project", "enable project", "one project", "single project", "pms", "hrms", "ayurmuni"],
    boost: 8,
  },
  {
    id: "hide-homepage",
    to: "/admin/content/homepage",
    title: "Homepage layout",
    group: "Homepage",
    answer: "Open Homepage layout to show or hide homepage blocks such as work, services and the founder section.",
    keywords: ["homepage layout", "hide homepage", "show homepage section", "showreel", "our work"],
    boost: 6,
  },
  {
    id: "contact-details",
    to: "/admin/content/site",
    title: "Contact details & social links",
    group: "Site-wide",
    answer: "Open Contact details & social links to change email, phone, address, hours or social links. Those values update the footer, menu and contact page.",
    keywords: ["phone", "email", "address", "office hours", "social", "linkedin", "contact details"],
    boost: 6,
  },
];

export const HELP_EXAMPLES = [
  "Where do I hide the founder section?",
  "How do I hide one project?",
  "Where can I change the phone number?",
  "Where do I edit the FAQ?",
  "Where are contact form enquiries?",
];

function fieldText(info) {
  return Object.values(info.fields || {})
    .map((field) => [field.label, field.hint].filter(Boolean).join(" "))
    .join(" ");
}

function sectionEntries() {
  return SECTION_KEYS.map((key) => {
    const info = sectionInfo(key);
    return {
      id: key,
      to: "/admin/content/" + key,
      title: info.label,
      group: info.group,
      answer: `Open ${info.label} to edit this. ${info.description || ""} Turn Show this section off and save if you want to hide it on the website.`.trim(),
      keywords: [key, info.label, info.group, info.description, info.notes, fieldText(info)].filter(Boolean),
    };
  });
}

export const HELP_ENTRIES = [...INTENTS, ...PAGES, ...sectionEntries()];

function tokens(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter((word) => word && !STOP.has(word));
}

function scoreEntry(entry, query, words) {
  const hay = [entry.title, entry.group, entry.answer, ...(entry.keywords || [])].join(" ").toLowerCase();
  let score = 0;
  if (hay.includes(query)) score += 12;
  words.forEach((word) => {
    if (entry.title.toLowerCase().includes(word)) score += 5;
    else if ((entry.keywords || []).some((k) => String(k).toLowerCase().includes(word))) score += 3;
    else if (hay.includes(word)) score += 1;
  });
  return score >= 3 ? score + (entry.boost || 0) : score;
}

/** Ranked help matches for a superadmin question. */
export function searchHelp(question) {
  const query = String(question || "").toLowerCase().trim();
  const words = tokens(query);
  if (!query) return [];
  const ranked = HELP_ENTRIES.map((entry) => ({ ...entry, score: scoreEntry(entry, query, words) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
  const seen = new Set();
  const unique = [];
  ranked.forEach((entry) => {
    if (seen.has(entry.to)) return;
    seen.add(entry.to);
    unique.push(entry);
  });
  return unique.slice(0, 6);
}

function titleMentioned(question, title) {
  const query = String(question || "").toLowerCase();
  const core = String(title || "")
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  if (!core) return false;
  const words = core.split(" ").filter(Boolean);
  if (words.length === 1) return new RegExp("\\b" + words[0] + "\\b").test(query);
  return query.includes(core);
}

/** True when the top match is clear enough to open that screen immediately. */
export function shouldOpenTopMatch(results, question) {
  if (!results.length) return false;
  if (results.length === 1) return results[0].score >= 5;
  if (results[0].score >= 8 && results[0].score >= results[1].score + 2) return true;
  if (!question) return false;
  const topNamed = titleMentioned(question, results[0].title);
  const otherNamed = results.slice(1).some((entry) => titleMentioned(question, entry.title));
  return topNamed && !otherNamed && results[0].score >= 5;
}
