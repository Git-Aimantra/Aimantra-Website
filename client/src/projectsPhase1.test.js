/**
 * @jest-environment jsdom
 */
import { render, renderHook, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { DEFAULT_SECTIONS } from "./data/defaults";
import { useCases } from "./screens/Projects/projectContent";
import ProjectsPage from "./screens/Projects/ProjectsPage";
import ProjectDetail from "./screens/Projects/ProjectDetail";
import Work from "./screens/Home/Work";
import { Providers } from "./SiteShell";

let mockSnapshot;

jest.mock("./data/content", () => {
  const actual = jest.requireActual("./data/content");
  return {
    ...actual,
    useContent: () => mockSnapshot,
    useSection: (key) => mockSnapshot.sections[key] || {},
  };
});

const clone = (v) => JSON.parse(JSON.stringify(v));
let projects;

function setProjects(items) {
  projects = items;
  mockSnapshot = {
    sections: { ...DEFAULT_SECTIONS, projects: { ...DEFAULT_SECTIONS.projects, items } },
    fromApi: true,
    settled: true,
  };
}

function view(element, path = "/projects") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/projects" element={element} />
        <Route path="/projects/:id" element={element} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => setProjects(clone(DEFAULT_SECTIONS.projects.items)));

test("unchanged projects keep their existing detail images and descriptions", () => {
  const { result } = renderHook(() => useCases());
  const bd = result.current.caseById.bd;
  expect(bd.hero.src).toContain("/work/cases/bd-dashboard.webp");
  expect(bd.card).toMatch(/^One register for the team/);
  expect(bd.reel).toBeNull();
  expect(result.current.cases.map((p) => p.id)).toEqual(DEFAULT_SECTIONS.projects.items.map((p) => p.id));
});

test("edited project text and media appear on the listing and detail pages", () => {
  const items = clone(projects);
  const bd = items.find((p) => p.id === "bd");
  bd.summary = "Updated bidding summary.";
  bd.desktop = "/media/new-bd.webp";
  bd.mobile = "/media/new-bd-mobile.webp";
  setProjects(items);

  const listing = view(<ProjectsPage />);
  const card = listing.container.querySelector("#case-bd");
  expect(card).toHaveTextContent("Updated bidding summary.");
  expect(card.querySelector('img[src*="new-bd.webp"]')).not.toBeNull();
  listing.unmount();

  const detail = view(<ProjectDetail />, "/projects/bd");
  expect(detail.container.querySelector("#pjd-overview")).toHaveTextContent("Updated bidding summary.");
  expect(detail.container.querySelector('img[src*="new-bd.webp"]')).not.toBeNull();
  expect(detail.container.querySelector('img[src*="new-bd-mobile.webp"]')).not.toBeNull();
});

test("editing screen text preserves specialized images and reordering keeps them", () => {
  const items = clone(projects);
  const bd = items.find((p) => p.id === "bd");
  bd.screens[0].alt = "Updated alternative text";
  bd.screens.reverse();
  setProjects(items);
  const { result } = renderHook(() => useCases());
  const screens = result.current.caseById.bd.screens;
  expect(screens.map((s) => s.src)).toEqual([
    expect.stringContaining("/work/cases/bd-search.webp"),
    expect.stringContaining("/work/cases/bd-dashboard.webp"),
  ]);
  expect(screens[1].alt).toBe("Updated alternative text");
});

test("cleared media does not restore old media or crash the pages", () => {
  const items = clone(projects);
  items.find((p) => p.id === "ayurmuni").mobile = "";
  items.find((p) => p.id === "consultai").reel = "";
  items.find((p) => p.id === "dpr").screens = [];
  setProjects(items);
  const listing = view(<ProjectsPage />);
  expect(listing.container.querySelector("#case-ayurmuni .pjx-feature__phone")).toBeNull();
  expect(listing.container.querySelector("#case-consultai video")).toBeNull();
  expect(listing.container.querySelector("#case-dpr img")).not.toBeNull();
  listing.unmount();
  const detail = view(<ProjectDetail />, "/projects/dpr");
  expect(screen.getByRole("heading", { level: 1, name: "DPR Portal" })).toBeInTheDocument();
  detail.unmount();
});

test("a hidden project stays in the CMS but leaves the listing and detail pages", () => {
  const items = clone(projects).map((p) => (p.id === "bd" ? { ...p, visible: false } : p));
  setProjects(items);
  const { result } = renderHook(() => useCases());
  expect(result.current.cases.map((p) => p.id)).not.toContain("bd");
  const listing = view(<ProjectsPage />);
  expect(listing.container.querySelector("#case-bd")).toBeNull();
  listing.unmount();
  const detail = view(<ProjectDetail />, "/projects/bd");
  expect(detail.container.textContent).toMatch(/page not found|couldn't find|not found/i);
});

test("new projects follow CMS order and display their screens", () => {
  const added = {
    id: "new-project",
    name: "New Project",
    summary: "A newly added project.",
    desktop: "/media/new-project.webp",
    screens: [{ src: "/media/new-project-screen.webp", label: "New screen", alt: "New project screen" }],
  };
  setProjects([added, ...clone(projects).reverse()]);
  const listing = view(<ProjectsPage />);
  const ids = [...listing.container.querySelectorAll("article.pjx-case")].map((el) => el.id);
  expect(ids).toEqual(projects.map((p) => "case-" + p.id));
  expect(listing.container.querySelector('#case-new-project img[src*="new-project-screen.webp"]')).not.toBeNull();
  listing.unmount();

  const detail = view(<ProjectDetail />, "/projects/new-project");
  expect(screen.getByRole("heading", { level: 1, name: "New Project" })).toBeInTheDocument();
  expect(detail.container.querySelector('img[src*="new-project-screen.webp"]')).not.toBeNull();
  detail.unmount();

  const home = view(<Work />);
  expect(home.container.querySelector(".spread__title")).toHaveTextContent("Consult AI");
  expect(home.container.querySelectorAll(".portal__title")[0]).toHaveTextContent("New Project");
  const portal = home.container.querySelector(".portal");
  expect(within(portal).getByRole("link", { name: /Visit New Project/ })).toHaveAttribute("href", "/projects/new-project");
});

test("homepage reflects edits, deletions and an empty project list", () => {
  const items = clone(projects).filter((p) => p.id === "ayurmuni");
  items[0].name = "Edited AyurMuni";
  items[0].url = "";
  delete items[0].built;
  setProjects(items);
  const home = view(<Work />);
  expect(home.container.querySelectorAll(".spread")).toHaveLength(1);
  expect(home.container.querySelector(".spread__title")).toHaveTextContent("Edited AyurMuni");
  expect(home.container.querySelector(".portals")).toBeNull();
  expect(within(home.container).getByRole("link", { name: /Visit Edited AyurMuni/ })).toHaveAttribute("href", "/projects/ayurmuni");
  home.unmount();

  setProjects([]);
  const empty = view(<Work />);
  expect(empty.container).toBeEmptyDOMElement();
});

test.each(["/projects#bd", "/projects#case-bd"])("%s scrolls to the matching project", async (path) => {
  const scrolled = [];
  const original = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function () {
    scrolled.push(this.id);
  };
  try {
    render(
      <MemoryRouter initialEntries={[path]}>
        <Providers />
      </MemoryRouter>
    );
    await waitFor(() => expect(scrolled).toContain("case-bd"), { timeout: 4000 });
  } finally {
    Element.prototype.scrollIntoView = original;
  }
});
