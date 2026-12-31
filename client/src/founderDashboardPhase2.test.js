/**
 * @jest-environment jsdom
 */
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Landing from "./Component/Landing/Landing";
import Dashboard from "./admin/pages/Dashboard";
import { adminApi } from "./admin/adminApi";
import { sectionInfo } from "./admin/editor/sectionMeta";

let mockSnapshot;
jest.mock("./data/content", () => {
  const actual = jest.requireActual("./data/content");
  return {
    ...actual,
    useContent: () => mockSnapshot,
    useSection: (key) => mockSnapshot.sections[key] || {},
  };
});
jest.mock("./screens/Home/HomeHero", () => () => null);
jest.mock("./screens/Home/Statement", () => () => null);
jest.mock("./screens/Home/Work", () => () => null);
jest.mock("./screens/Services/ServicesOverview", () => () => null);
jest.mock("./screens/Home/Industries", () => () => null);
jest.mock("./screens/Home/Capabilities", () => () => null);
jest.mock("./screens/Home/Faq", () => () => null);

function setContent(showFounder) {
  const { DEFAULT_SECTIONS } = jest.requireActual("./data/content");
  mockSnapshot = {
    sections: {
      ...DEFAULT_SECTIONS,
      homepage: { ...DEFAULT_SECTIONS.homepage, showFounder },
      servicesPage: { ...DEFAULT_SECTIONS.servicesPage, details: DEFAULT_SECTIONS.servicesPage.details.slice(0, 2) },
    },
    fromApi: true,
    settled: true,
  };
}

test("homepage founder section follows the CMS switch and counts active services", () => {
  setContent(true);
  const view = render(<MemoryRouter><Landing /></MemoryRouter>);
  const founder = view.container.querySelector("#leadership");
  expect(founder).not.toBeNull();
  expect(founder).toHaveTextContent(mockSnapshot.sections.founder.name);
  expect(founder.querySelector(".lead__facts").children[1]).toHaveTextContent("02Platform layers");

  setContent(false);
  view.rerender(<MemoryRouter><Landing /></MemoryRouter>);
  expect(view.container.querySelector("#leadership")).toBeNull();
});

test("legacy sections remain in the hidden group", () => {
  ["services", "process", "principles", "strengths", "industryEvidence"].forEach((key) => {
    expect(sectionInfo(key).group).toBe("Not shown on the site right now");
    expect(sectionInfo(key).description).toMatch(/Not shown on the public website/);
  });
});

test("dashboard links to active service cards and labels stored sections", async () => {
  jest.spyOn(adminApi, "dashboard").mockResolvedValue({
    enquiries: { total: 0, unread: 0, last7Days: 0, mailFailed: 0 },
    applications: { total: 0, unread: 0 },
    recent: [],
    mail: { configured: true, transport: "smtp" },
    content: { sections: 27 },
    storage: "local",
  });
  render(<MemoryRouter><Dashboard /></MemoryRouter>);
  expect(await screen.findByRole("link", { name: /^Services/ })).toHaveAttribute("href", "/admin/content/servicesOverview");
  expect(screen.getByText("27 stored sections")).toBeInTheDocument();
  expect(screen.getByText("Show or hide homepage sections.")).toBeInTheDocument();
});
