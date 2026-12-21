/**
 * @jest-environment jsdom
 */
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import ContactPage from "./screens/Contact/ContactPage";
import ApplicationForm from "./Component/Career/ApplicationForm";
import AdminApp from "./admin/AdminApp";
import { adminApi } from "./admin/adminApi";
import { ThemeProvider } from "./theme/ThemeContext";

function renderAt(pathname) {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[pathname]}>
        <Routes>
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/admin/*" element={<AdminApp />} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>
  );
}

const unauthorized = { response: { status: 401, data: { detail: "Not signed in." } } };

beforeEach(() => {
  localStorage.clear();
  jest.restoreAllMocks();
});

describe("admin panel", () => {
  test("wrong credentials show an inline error and stay on the login page", async () => {
    jest.spyOn(adminApi, "me").mockRejectedValue(unauthorized);
    const login = jest
      .spyOn(adminApi, "login")
      .mockRejectedValue({ response: { status: 401, data: { detail: "Invalid email or password." } } });

    renderAt("/admin/login");
    await userEvent.type(await screen.findByLabelText(/^email$/i), "admin@example.com");
    await userEvent.type(screen.getByLabelText(/^password$/i), "wrong-password");
    await userEvent.click(screen.getByRole("button", { name: /log in/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/invalid email or password/i);
    expect(login).toHaveBeenCalledWith("admin@example.com", "wrong-password");
    expect(screen.getByRole("heading", { name: /admin login/i })).toBeInTheDocument();
  });

  test("the dashboard sends visitors who are not signed in to the login page", async () => {
    jest.spyOn(adminApi, "me").mockRejectedValue(unauthorized);
    const dashboard = jest.spyOn(adminApi, "dashboard");

    renderAt("/admin");
    expect(await screen.findByRole("heading", { name: /admin login/i })).toBeInTheDocument();
    expect(dashboard).not.toHaveBeenCalled();
  });
});

describe("contact form", () => {
  test("posts the enquiry to the API and shows the thank-you state", async () => {
    const post = jest.spyOn(axios, "post").mockResolvedValue({ status: 201, data: { ok: true, id: 42 } });
    // The form ignores submissions made faster than a person could type them.
    const realNow = Date.now.bind(Date);
    let skew = 0;
    jest.spyOn(Date, "now").mockImplementation(() => realNow() + skew);

    renderAt("/contact");
    const form = (await screen.findByRole("button", { name: /send/i })).closest("form");
    const f = within(form);
    await userEvent.type(f.getByLabelText(/full name/i), "Test User");
    await userEvent.type(f.getByLabelText(/work email/i), "test@example.com");
    await userEvent.type(f.getByLabelText(/phone number/i), "+91 98765 43210");
    const service = f.getByLabelText(/service interested in/i);
    const firstService = within(service).getAllByRole("option")[1].value;
    await userEvent.selectOptions(service, firstService);
    await userEvent.type(f.getByLabelText(/tell us about your project/i), "We need an HRMS for 200 people.");
    skew = 10000;
    await userEvent.click(f.getByRole("button", { name: /send/i }));

    expect(await screen.findByRole("heading", { name: /thank you, test/i })).toBeInTheDocument();
    expect(post).toHaveBeenCalledTimes(1);
    const [url, payload] = post.mock.calls[0];
    expect(url).toBe("/api/contact");
    expect(payload).toEqual(
      expect.objectContaining({ type: "contact", name: "Test User", email: "test@example.com", website: "" })
    );
    expect(payload.message).toContain("Phone: +91 98765 43210");
    expect(payload.message).toContain("Service: " + firstService);
  });
});

describe("career application form", () => {
  test("shows a Remove button under the Resume box that clears an attached file", async () => {
    render(
      <ThemeProvider>
        <MemoryRouter>
          <ApplicationForm />
        </MemoryRouter>
      </ThemeProvider>
    );

    const removeBtn = screen.getByRole("button", { name: /^remove$/i });
    expect(removeBtn).toBeDisabled();

    const fileInput = screen.getByLabelText(/^resume/i);
    const file = new File(["resume content"], "candidate-cv.pdf", { type: "application/pdf" });
    await userEvent.upload(fileInput, file);

    expect(screen.getByText("candidate-cv.pdf")).toBeInTheDocument();
    expect(removeBtn).toBeEnabled();

    await userEvent.click(removeBtn);

    expect(screen.queryByText("candidate-cv.pdf")).not.toBeInTheDocument();
    expect(removeBtn).toBeDisabled();
  });
});
