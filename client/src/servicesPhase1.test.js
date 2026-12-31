/**
 * @jest-environment jsdom
 */
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { DEFAULT_SECTIONS } from "./data/defaults";
import ServicesPage from "./screens/Services/ServicesPage";
import ScreenSwitcher from "./ui/ScreenSwitcher";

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

function show(serviceChanges = {}, projects) {
  const sections = clone(DEFAULT_SECTIONS);
  Object.assign(sections.servicesPage, serviceChanges);
  if (projects) sections.projects.items = projects;
  mockSnapshot = { sections, fromApi: true, settled: true };
  return render(
    <MemoryRouter>
      <ServicesPage />
    </MemoryRouter>
  );
}

const defaults = () => clone(DEFAULT_SECTIONS.servicesPage.details);

test("services render in saved order with their own layouts", () => {
  const details = defaults().reverse();
  details.push({ ...defaults()[1], id: "fifth-service", title: "Fifth service", headline: "An additional service" });
  const { container } = show({ details });
  const sections = [...container.querySelectorAll(".svx-dive")];
  expect(sections.map((s) => s.id)).toEqual(["sv-software", "sv-mobile", "sv-apps", "sv-web", "fifth-service"]);
  expect(sections[0]).toHaveClass("svx-soft");
  expect(sections[4]).toHaveClass("svx-apps");
  expect(sections[4]).toHaveTextContent("An additional service");
});

test("service visuals use CMS projects and fall back to desktop images", () => {
  const projects = clone(DEFAULT_SECTIONS.projects.items);
  const hrms = projects.find((p) => p.id === "hrms");
  hrms.screens = [];
  hrms.desktop = "/media/updated-hrms.webp";
  const bd = projects.find((p) => p.id === "bd");
  bd.reel = "";
  bd.desktop = "/media/updated-bd.webp";
  const { container } = show({}, projects);
  expect(container.querySelector('#sv-apps img[src*="updated-hrms.webp"]')).not.toBeNull();
  expect(container.querySelector('#sv-web img[src*="updated-bd.webp"]')).not.toBeNull();
});

test("new services without a project and deleted projects do not break the page", () => {
  const details = defaults();
  details.push({ id: "custom", title: "Custom service", headline: "Custom headline" });
  const { container } = show({ details }, []);
  expect(container.querySelectorAll(".svx-dive")).toHaveLength(5);
  expect(container.querySelector("#sv-web .svx-web__visual")).toBeNull();
  expect(container.querySelector("#sv-apps .svx-apps__visual")).toBeNull();
  expect(container.querySelector("#custom")).toHaveTextContent("Custom headline");
});

test("empty service lists hide their sections", () => {
  const { container } = show({
    details: [],
    process: { steps: [] },
    why: { pillars: [] },
    tech: { groups: [] },
  });
  expect(container.querySelectorAll(".svx-dive")).toHaveLength(0);
  expect(container.querySelector("#svx-process")).toBeNull();
  expect(container.querySelector("#svx-why")).toBeNull();
  expect(container.querySelector("#svx-tech")).toBeNull();
});

test("screen switcher handles missing screens", () => {
  const { container } = render(<ScreenSwitcher />);
  expect(container).toBeEmptyDOMElement();
});
