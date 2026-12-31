/** Missing or true means shown. Only an explicit false hides the section or item. */
export function isShown(value) {
  return value !== false;
}

export function sectionShown(section) {
  return isShown(section && typeof section === "object" ? section.visible : undefined);
}

export function itemShown(item) {
  return Boolean(item) && isShown(item.visible);
}

export function shownItems(list) {
  return Array.isArray(list) ? list.filter(itemShown) : [];
}

const PROJECT_LINK = /^\/projects\/([^/#?]+)/i;

export function projectIdFromPath(path) {
  const match = String(path || "").match(PROJECT_LINK);
  return match ? match[1] : "";
}

/** Keep a missing flag as shown so older saved sections still appear. */
export function ensureVisible(section, key) {
  if (!section || typeof section !== "object" || Array.isArray(section)) return section;
  const next = { ...section, visible: section.visible !== false };
  if (key === "projects" && Array.isArray(next.items)) {
    next.items = next.items.map((item) =>
      item && typeof item === "object" && !Array.isArray(item) ? { ...item, visible: item.visible !== false } : item
    );
  }
  return next;
}

/** Whether a site path should stay linked when its page or project is hidden. */
export function pathVisible(path, sections, visibleProjects) {
  const raw = String(path || "");
  if (/^https?:/i.test(raw) || raw.startsWith("mailto:") || raw.startsWith("tel:")) return true;
  const p = raw.split("#")[0].split("?")[0] || "/";
  const id = projectIdFromPath(p);
  if (id) return !visibleProjects || Boolean(visibleProjects[id]);
  if (p === "/services" || p.startsWith("/services/")) return sectionShown(sections && sections.servicesPage);
  if (p === "/projects" || p.startsWith("/projects")) return sectionShown(sections && sections.projectsPage) && sectionShown(sections && sections.projects);
  if (p === "/career" || p.startsWith("/career")) return sectionShown(sections && sections.careerPage);
  if (p === "/contact" || p.startsWith("/contact")) return sectionShown(sections && sections.contactPage);
  if (p === "/privacy" || p === "/terms" || p === "/cookies") return sectionShown(sections && sections.legal);
  return true;
}
