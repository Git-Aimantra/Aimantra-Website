/**
 * @jest-environment jsdom
 */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { Navbar } from "./Component/NavBar/Navbar";
import Legal from "./screens/Legal";
import AdminApp from "./admin/AdminApp";
import { adminApi } from "./admin/adminApi";
import { ThemeProvider } from "./theme/ThemeContext";
import { DEFAULT_SECTIONS } from "./data/defaults";

function renderAt(pathname, element, path) {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[pathname]}>
        <Routes>
          <Route path={path || pathname} element={element} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>
  );
}

beforeEach(() => {
  localStorage.clear();
  jest.restoreAllMocks();
});

describe("bundled fallback content (API unreachable)", () => {
  test("every new CMS section has built-in content", () => {
    ["navbar", "seo", "homepage", "servicesPage", "projectsPage", "careerPage", "contactPage", "legal", "notFound"].forEach((k) => {
      expect(DEFAULT_SECTIONS[k]).toBeTruthy();
    });
  });

  test("the top menu renders its links and button from the content store", () => {
    renderAt("/", <Navbar />);
    const main = screen.getByRole("navigation", { name: "Main" });
    ["Home", "Projects", "Career", "Contact"].forEach((label) => {
      expect(main).toHaveTextContent(label);
    });
    expect(screen.getAllByText(/request a demo/i).length).toBeGreaterThan(0);
  });

  test("legal pages fill in the company email", () => {
    renderAt("/privacy", <Legal kind="privacy" />);
    expect(screen.getByRole("heading", { level: 1, name: /privacy policy/i })).toBeInTheDocument();
    expect(document.body.textContent).not.toContain("{email}");
  });
});

describe("content editor", () => {
  test("shows hints and save states, and saves the section", async () => {
    jest.spyOn(adminApi, "me").mockResolvedValue({ email: "admin@example.com" });
    const data = { ...DEFAULT_SECTIONS.notFound };
    jest.spyOn(adminApi, "section").mockResolvedValue({ key: "notFound", data, defaults: data, updatedAt: null });
    const save = jest.spyOn(adminApi, "saveSection").mockImplementation(async (key, value) => ({ key, data: value, updatedAt: new Date().toISOString() }));

    renderAt("/admin/content/notFound", <AdminApp />, "/admin/*");
    const title = await screen.findByLabelText(/^title$/i);
    expect(screen.getAllByText(/up to date/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/the main heading of this block/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /view on site/i })).toHaveAttribute("href", "/this-page-does-not-exist");

    await userEvent.clear(title);
    await userEvent.type(title, "Lost?");
    expect(screen.getAllByText(/unsaved changes/i).length).toBeGreaterThan(0);

    await userEvent.click(screen.getByRole("button", { name: /save changes/i }));
    expect(save).toHaveBeenCalledWith("notFound", expect.objectContaining({ title: "Lost?" }), null);
    expect(await screen.findByText(/saved\. the live site now has this change/i)).toBeInTheDocument();
  });
});
