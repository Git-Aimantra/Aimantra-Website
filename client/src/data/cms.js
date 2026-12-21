/**
 * CMS hooks used across the site. They all read the one content store
 * (GET /api/content), falling back to the bundled defaults when the API is down.
 */
import { mapAssets } from "../ui/asset";
import { DEFAULT_SECTIONS, useContent, useSection } from "./content";
import { byId as STATIC_BY_ID } from "./work";

const list = (v, fallback = []) => (Array.isArray(v) ? v : fallback);
// Static work catalogue paths → AWS when REACT_APP_ASSET_BASE_URL is set.
const STATIC_BY_ID_ASSETS = mapAssets(STATIC_BY_ID);

export function useCmsProjects() {
  const { sections, fromApi } = useContent();
  return { data: list(sections.projects?.items, DEFAULT_SECTIONS.projects.items), fromApi };
}

export function useCmsProjectMap() {
  const { data: projects, fromApi } = useCmsProjects();
  const byId = Object.fromEntries(projects.filter(Boolean).map((p) => [p.id, p]));
  return { projects, byId: fromApi ? byId : { ...STATIC_BY_ID_ASSETS, ...byId }, fromApi };
}

export function useCmsServices() {
  const { sections, fromApi } = useContent();
  return { data: list(sections.services?.items, DEFAULT_SECTIONS.services.items), fromApi };
}

/** Open roles for the public /career page (Admin -> Content -> Careers). */
export function useCmsCareers() {
  const { sections, fromApi, settled } = useContent();
  return { data: list(sections.careers?.openings), fromApi, loading: !settled };
}

export function useCmsSite() {
  const site = useSection("site");
  const founder = useSection("founder");
  const phone = site.phone || "";
  return {
    name: site.name,
    email: site.email,
    phone,
    phoneHref: phone.replace(/[^+\d]/g, ""),
    address: site.address,
    mapsUrl: site.mapsUrl,
    mapLat: site.mapLat,
    mapLng: site.mapLng,
    hours: site.hours,
    tagline: site.tagline,
    social: { ...DEFAULT_SECTIONS.site.social, ...(site.social || {}) },
    ceo: {
      name: founder.name,
      role: founder.role,
      image: founder.image,
      quote: founder.quote,
      body: founder.body,
    },
  };
}

/* Block key -> the list inside its section. */
const BLOCKS = {
  process: ["process", "steps"],
  difference: ["difference", "items"],
  principles: ["principles", "items"],
  strengths: ["strengths", "items"],
  industries: ["industryEvidence", "items"],
};

export function useCmsBlock(key) {
  const { sections, fromApi } = useContent();
  const [section, field] = BLOCKS[key] || [key, "items"];
  const fallback = DEFAULT_SECTIONS[section]?.[field] || [];
  return { data: list(sections[section]?.[field], fallback), fromApi };
}

export { useSection };
