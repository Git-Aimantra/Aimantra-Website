/**
 * The site's built-in content, one entry per CMS section. The public site starts
 * from this and swaps in the CMS values when GET /api/content answers; if the API
 * is unreachable the site keeps showing exactly this. The server seed
 * (server/seed/content.json, "npm run content:export") is generated from this file.
 * Must stay free of JSX/React imports (it is bundled for Node by the seed export).
 */
import { SITE, SOCIAL } from "../config";
import { CEO, DIFFERENCE, INDUSTRIES, PRINCIPLES, PROCESS, SERVICES, STRENGTHS, TAGLINE } from "./company";
import { CONCEPTS, PROJECTS } from "./work";
import { EXPERIENCE_OPTIONS, OPENINGS, POSITION_OPTIONS } from "./careers";
import {
  BUDGETS,
  HOURS,
  NEXT_STEPS,
  SERVICES as CONTACT_SERVICES,
  START_POINTS,
  TIMELINES,
} from "../screens/Contact/contactData";
import { SERVICE_DETAILS } from "../screens/Services/serviceContent";
import {
  DECK,
  DIFFERENCE_HEAD,
  FAQ,
  FOOTER,
  FOUNDER_EXTRA,
  HERO,
  HOME_INDUSTRIES,
  PROCESS_HEAD,
  SERVICE_PREVIEWS,
  SERVICES_EXPLORER_HEAD,
  SERVICES_OVERVIEW_HEAD,
  STATEMENT,
} from "./sections";
import { CAREER_PAGE, CONTACT_PAGE, HOMEPAGE, LEGAL, NAVBAR, NOT_FOUND, PROJECTS_PAGE, SEO, SERVICES_PAGE } from "./pages";

const RAW_SECTIONS = {
  site: {
    name: SITE.name,
    tagline: TAGLINE,
    email: SITE.email,
    phone: SITE.phone,
    address: SITE.address,
    mapsUrl: SITE.mapsUrl,
    mapLat: SITE.mapLat,
    mapLng: SITE.mapLng,
    hours: HOURS,
    social: { linkedin: SOCIAL.linkedin, twitter: SOCIAL.twitter, instagram: SOCIAL.instagram, facebook: SOCIAL.facebook },
  },
  hero: HERO,
  statement: STATEMENT,
  servicesOverview: {
    ...SERVICES_OVERVIEW_HEAD,
    cards: SERVICE_DETAILS.map(({ id, key, num, title, card, tags }) => ({ id, key, num, title, card, tags: [...tags] })),
  },
  services: {
    ...SERVICES_EXPLORER_HEAD,
    items: SERVICES.map((s) => ({
      ...s,
      previewImage: SERVICE_PREVIEWS[s.id] ? SERVICE_PREVIEWS[s.id].src : "",
      previewAlt: SERVICE_PREVIEWS[s.id] ? SERVICE_PREVIEWS[s.id].alt : "",
    })),
  },
  deck: DECK,
  industries: HOME_INDUSTRIES,
  process: { ...PROCESS_HEAD, steps: PROCESS },
  founder: { ...FOUNDER_EXTRA, ...CEO },
  difference: { ...DIFFERENCE_HEAD, items: DIFFERENCE },
  faq: FAQ,
  projects: { items: PROJECTS, concepts: CONCEPTS },
  careers: { openings: OPENINGS, positionOptions: POSITION_OPTIONS, experienceOptions: EXPERIENCE_OPTIONS },
  contact: {
    formServices: CONTACT_SERVICES,
    budgets: BUDGETS,
    timelines: TIMELINES,
    startPoints: START_POINTS,
    nextSteps: NEXT_STEPS,
  },
  footer: FOOTER,
  principles: { items: PRINCIPLES },
  strengths: { items: STRENGTHS },
  industryEvidence: { items: INDUSTRIES },
  navbar: NAVBAR,
  seo: SEO,
  homepage: HOMEPAGE,
  servicesPage: SERVICES_PAGE,
  projectsPage: PROJECTS_PAGE,
  careerPage: CAREER_PAGE,
  contactPage: CONTACT_PAGE,
  legal: LEGAL,
  notFound: NOT_FOUND,
};

function withVisibility(sections) {
  const out = {};
  Object.keys(sections).forEach((key) => {
    const value = sections[key];
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      out[key] = value;
      return;
    }
    const next = { visible: true, ...value };
    if (key === "projects" && Array.isArray(next.items)) {
      next.items = next.items.map((item) => (item && typeof item === "object" ? { visible: true, ...item } : item));
    }
    out[key] = next;
  });
  return out;
}

export const DEFAULT_SECTIONS = withVisibility(RAW_SECTIONS);
