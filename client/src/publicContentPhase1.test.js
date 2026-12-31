/**
 * @jest-environment jsdom
 */
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Footer from "./Component/Footer/footer";
import { Navbar } from "./Component/NavBar/Navbar";
import Faq from "./screens/Home/Faq";
import Legal from "./screens/Legal";
import Career from "./Component/Career/Career";
import ContactPage from "./screens/Contact/ContactPage";
import DeckPlayer from "./screens/Home/DeckPlayer";
import { ThemeProvider } from "./theme/ThemeContext";

let mockOverrides = {};
let mockSnapshot;

jest.mock("./data/content", () => {
  const actual = jest.requireActual("./data/content");
  const get = () => {
    if (!mockSnapshot) {
      const sections = { ...actual.DEFAULT_SECTIONS };
      Object.keys(mockOverrides).forEach((k) => {
        sections[k] = { ...sections[k], ...mockOverrides[k] };
      });
      mockSnapshot = { sections, fromApi: true, settled: true };
    }
    return mockSnapshot;
  };
  return {
    ...actual,
    useContent: () => get(),
    useSection: (key) => get().sections[key] || {},
  };
});

function setContent(overrides) {
  mockOverrides = overrides;
  mockSnapshot = null;
}

function tree(element, path = "/") {
  return (
    <ThemeProvider>
      <MemoryRouter initialEntries={[path]}>{element}</MemoryRouter>
    </ThemeProvider>
  );
}

beforeEach(() => {
  setContent({});
  jest.restoreAllMocks();
});

test("footer displays a single saved column and respects empty lists", () => {
  setContent({
    footer: {
      groups: [{ label: "Resources", links: [{ label: "Our story", to: "/about" }] }],
      legal: [],
    },
  });
  render(tree(<Footer />));
  expect(within(screen.getByRole("navigation", { name: "Resources" })).getByRole("link", { name: "Our story" })).toHaveAttribute("href", "/about");
  expect(screen.queryByRole("navigation", { name: "Company" })).not.toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Privacy" })).not.toBeInTheDocument();
});

test("footer hides all columns when the saved list is empty", () => {
  setContent({ footer: { groups: [] } });
  const { container } = render(tree(<Footer />));
  expect(container.querySelectorAll(".footer__nav")).toHaveLength(0);
});

test("navigation can be empty and follows same-page anchors", async () => {
  setContent({ navbar: { links: [{ label: "Questions", to: "/#faq" }, { label: "Home", to: "/" }] } });
  const target = document.createElement("section");
  target.id = "faq";
  target.scrollIntoView = jest.fn();
  document.body.appendChild(target);
  const scroll = jest.spyOn(window, "scrollTo");
  const view = render(tree(<Navbar />));
  fireEvent.click(within(screen.getByRole("navigation", { name: "Main" })).getByRole("link", { name: "Questions" }));
  await new Promise((r) => setTimeout(r, 10));
  expect(target.scrollIntoView).toHaveBeenCalled();
  expect(scroll).not.toHaveBeenCalledWith({ top: 0, behavior: "smooth" });

  fireEvent.click(within(screen.getByRole("navigation", { name: "Main" })).getByRole("link", { name: "Home" }));
  expect(scroll).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });

  setContent({ navbar: { links: [] } });
  view.rerender(tree(<Navbar />));
  expect(within(screen.getByRole("navigation", { name: "Main" })).queryAllByRole("link")).toHaveLength(0);
  target.remove();
});

test("empty FAQ, career, contact and legal content stays hidden", () => {
  setContent({
    faq: { items: [] },
    careerPage: { why: { reasons: [] } },
    contact: { startPoints: [] },
    contactPage: { topics: { items: [] } },
    site: { hours: "", email: "jobs@example.com" },
    legal: { pages: [] },
  });
  const faq = render(tree(<Faq />));
  expect(faq.container).toBeEmptyDOMElement();
  faq.unmount();

  const career = render(tree(<Career />, "/career"));
  expect(career.container.querySelector("#why")).toBeNull();
  expect(within(career.container).getByRole("link", { name: "jobs@example.com" })).toHaveAttribute(
    "href",
    expect.stringContaining("mailto:jobs@example.com")
  );
  career.unmount();

  const contact = render(tree(<ContactPage />, "/contact"));
  expect(contact.container.querySelector(".ctx-topics")).toBeNull();
  expect(contact.container.querySelector(".ctx-start")).toBeNull();
  expect(contact.container.querySelector(".ctx-loc__hours")).toBeNull();
  contact.unmount();

  render(tree(<Legal kind="privacy" />, "/privacy"));
  expect(screen.getByRole("heading", { level: 1, name: "Page unavailable" })).toBeInTheDocument();
});

test("presentation remains usable when the current slide is removed", () => {
  const slides = [
    { id: "a", kind: "cover", title: "First slide" },
    { id: "b", kind: "cover", title: "Second slide" },
    { id: "c", kind: "cover", title: "Third slide" },
  ];
  setContent({ deck: { slides } });
  const view = render(tree(<DeckPlayer />));
  fireEvent.click(screen.getByRole("tab", { name: "Slide 3: Third slide" }));
  setContent({ deck: { slides: slides.slice(0, 1) } });
  view.rerender(tree(<DeckPlayer />));
  expect(screen.getByRole("tab", { name: "Slide 1: First slide" })).toHaveAttribute("aria-selected", "true");
  setContent({ deck: { slides: [] } });
  view.rerender(tree(<DeckPlayer />));
  expect(view.container).toBeEmptyDOMElement();
});
