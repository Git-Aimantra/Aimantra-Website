import { DEFAULT_SECTIONS } from "./defaults";
import { ensureVisible, isShown, pathVisible, sectionShown, shownItems } from "./visibility";

test("missing visible flags stay shown", () => {
  expect(isShown(undefined)).toBe(true);
  expect(sectionShown({})).toBe(true);
  expect(sectionShown({ visible: false })).toBe(false);
  expect(shownItems([{ id: "a" }, { id: "b", visible: false }, { id: "c", visible: true }]).map((p) => p.id)).toEqual(["a", "c"]);
});

test("admin load fills a missing Show flag without changing stored false", () => {
  expect(ensureVisible({ title: "FAQ" }).visible).toBe(true);
  expect(ensureVisible({ title: "FAQ", visible: false }).visible).toBe(false);
  const projects = ensureVisible({ items: [{ id: "pms" }, { id: "bd", visible: false }] }, "projects");
  expect(projects.items[0].visible).toBe(true);
  expect(projects.items[1].visible).toBe(false);
});

test("hidden pages and projects drop from site links", () => {
  const sections = {
    ...DEFAULT_SECTIONS,
    contactPage: { ...DEFAULT_SECTIONS.contactPage, visible: false },
    projects: { ...DEFAULT_SECTIONS.projects, items: DEFAULT_SECTIONS.projects.items.map((p) => (p.id === "pms" ? { ...p, visible: false } : p)) },
  };
  const visibleProjects = Object.fromEntries(sections.projects.items.filter((p) => p.visible !== false).map((p) => [p.id, p]));
  expect(pathVisible("/contact", sections)).toBe(false);
  expect(pathVisible("/projects/pms", sections, visibleProjects)).toBe(false);
  expect(pathVisible("/projects/bd", sections, visibleProjects)).toBe(true);
  expect(pathVisible("/", sections)).toBe(true);
});
