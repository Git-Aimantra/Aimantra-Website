/**
 * @jest-environment jsdom
 */
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import AdminApp from "./AdminApp";
import { adminApi } from "./adminApi";
import Enquiries from "./pages/Enquiries";
import Analytics from "./pages/Analytics";
import Dashboard from "./pages/Dashboard";
import ContentList from "./pages/ContentList";
import MailSettings from "./pages/MailSettings";
import Applications from "./pages/Applications";
import { ThemeProvider } from "../theme/ThemeContext";
import { ToastProvider } from "./ui";

function deferred() {
  let resolve, reject;
  const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}

const failure = (status, detail = "Server unavailable.") => ({ response: { status, data: { detail } } });
const enquiries = (name) => ({
  items: name ? [{ id: 1, name, email: "a@example.com", status: "read", adminMailStatus: "sent", replyMailStatus: "sent" }] : [],
  total: name ? 1 : 0,
  pageSize: 25,
});
const analytics = (start) => ({
  configured: false,
  range: { start, end: start },
  leads: {},
  events: {},
});

function Location() {
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <>
      <output data-testid="location">{location.pathname + location.search}</output>
      <button onClick={() => navigate(-1)}>Go back</button>
    </>
  );
}

beforeEach(() => {
  jest.restoreAllMocks();
  sessionStorage.clear();
});

test("enquiries ignore outdated responses, clear errors and sync search with history", async () => {
  const first = deferred();
  jest.spyOn(adminApi, "enquiries").mockImplementation(({ status, q }) => {
    if (q) return Promise.resolve(enquiries("Search result"));
    if (status === "all") return first.promise;
    if (status === "unread") return Promise.reject(failure(500));
    return Promise.resolve(enquiries("Read enquiry"));
  });
  render(<MemoryRouter initialEntries={["/admin/enquiries"]}><Enquiries /><Location /></MemoryRouter>);

  fireEvent.click(screen.getByRole("tab", { name: "Unread" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Server unavailable.");
  fireEvent.click(screen.getByRole("tab", { name: "Read" }));
  expect(await screen.findByText("Read enquiry")).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();

  await act(async () => first.resolve(enquiries("Old enquiry")));
  expect(screen.queryByText("Old enquiry")).not.toBeInTheDocument();

  const input = screen.getByLabelText("Search enquiries");
  fireEvent.change(input, { target: { value: "Alice" } });
  fireEvent.click(screen.getByRole("button", { name: "Search" }));
  expect(await screen.findByText("Search result")).toBeInTheDocument();
  expect(screen.getByTestId("location")).toHaveTextContent("q=Alice");

  fireEvent.click(screen.getByRole("button", { name: "Go back" }));
  await waitFor(() => expect(input).toHaveValue(""));
  expect(await screen.findByText("Read enquiry")).toBeInTheDocument();
});

test("analytics cancels outdated requests and hides data after an error", async () => {
  const first = deferred();
  const second = deferred();
  const api = jest.spyOn(adminApi, "analyticsOverview")
    .mockReturnValueOnce(first.promise)
    .mockReturnValueOnce(second.promise)
    .mockRejectedValueOnce(failure(500))
    .mockResolvedValueOnce(analytics("2026-12-28"));
  render(<MemoryRouter><Analytics /></MemoryRouter>);

  fireEvent.click(screen.getByRole("button", { name: "Today" }));
  expect(api.mock.calls[0][1].aborted).toBe(true);
  await act(async () => second.resolve(analytics("2026-12-20")));
  expect(screen.getByText(/Showing 2026-12-20/)).toBeInTheDocument();

  await act(async () => first.resolve(analytics("2026-11-01")));
  expect(screen.queryByText(/Showing 2026-11-01/)).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Server unavailable.");
  expect(screen.queryByText(/Showing 2026-12-20/)).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  expect(await screen.findByText(/Showing 2026-12-28/)).toBeInTheDocument();
});

test("switching analytics to an incomplete custom range discards the pending request", async () => {
  const first = deferred();
  const api = jest.spyOn(adminApi, "analyticsOverview").mockReturnValue(first.promise);
  render(<MemoryRouter><Analytics /></MemoryRouter>);
  fireEvent.click(screen.getByRole("button", { name: "Custom" }));
  expect(api.mock.calls[0][1].aborted).toBe(true);
  await act(async () => first.resolve(analytics("2026-11-01")));
  expect(screen.queryByText(/Showing/)).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Refresh" })).toBeEnabled();
});

function renderAdmin(path = "/admin/enquiries?status=unread&q=Alice") {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes><Route path="/admin/*" element={<AdminApp />} /></Routes>
        <Location />
      </MemoryRouter>
    </ThemeProvider>
  );
}

test("login returns to the requested page with its query parameters", async () => {
  jest.spyOn(adminApi, "me").mockRejectedValue(failure(401, "Not signed in."));
  jest.spyOn(adminApi, "login").mockResolvedValue({ email: "admin@example.com" });
  const list = jest.spyOn(adminApi, "enquiries").mockResolvedValue(enquiries("Alice"));
  renderAdmin();

  fireEvent.change(await screen.findByLabelText("Email"), { target: { value: "admin@example.com" } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: "password" } });
  fireEvent.click(screen.getByRole("button", { name: "Log in" }));

  expect(await screen.findByText("Alice")).toBeInTheDocument();
  expect(screen.getByTestId("location")).toHaveTextContent("/admin/enquiries?status=unread&q=Alice");
  expect(list).toHaveBeenCalledWith(expect.objectContaining({ status: "unread", q: "Alice" }));
});

test("session check offers retry for server errors", async () => {
  jest.spyOn(adminApi, "me")
    .mockRejectedValueOnce(failure(503))
    .mockResolvedValueOnce({ email: "admin@example.com" });
  jest.spyOn(adminApi, "enquiries").mockResolvedValue(enquiries("Alice"));
  renderAdmin();

  expect(await screen.findByRole("alert")).toHaveTextContent("Server unavailable.");
  expect(screen.getByTestId("location")).toHaveTextContent("/admin/enquiries?status=unread&q=Alice");
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  expect(await screen.findByText("Alice")).toBeInTheDocument();
});

test("failed logout is reported and can be retried", async () => {
  jest.spyOn(adminApi, "me").mockResolvedValue({ email: "admin@example.com" });
  jest.spyOn(adminApi, "enquiries").mockResolvedValue(enquiries("Alice"));
  jest.spyOn(adminApi, "logout")
    .mockRejectedValueOnce(failure(500))
    .mockResolvedValueOnce({ ok: true });
  renderAdmin();

  await screen.findByText("Alice");
  fireEvent.click(screen.getByRole("button", { name: "Log out" }));
  expect(await screen.findByText(/Couldn't log out/)).toBeInTheDocument();
  expect(screen.getByTestId("location")).toHaveTextContent("/admin/enquiries");

  fireEvent.click(screen.getByRole("button", { name: "Log out" }));
  expect(await screen.findByRole("heading", { name: "Admin login" })).toBeInTheDocument();
});

test.each([
  ["dashboard", Dashboard, { enquiries: { total: 0 }, applications: { total: 0 }, recent: [], mail: { configured: true }, content: { sections: 0 } }, "Dashboard"],
  ["sections", ContentList, [], "Website content"],
  ["mailSettings", MailSettings, { templates: { autoReply: { enabled: true, subject: "", heading: "", body: "" }, adminNotify: { subject: "" } }, status: { configured: true } }, "Mail templates"],
  ["applications", Applications, { items: [], total: 0 }, "Applications"],
])("%s initial load can be retried", async (method, Component, result, heading) => {
  const api = jest.spyOn(adminApi, method)
    .mockRejectedValueOnce(failure(500))
    .mockResolvedValueOnce(result);
  render(<MemoryRouter><ToastProvider><Component /></ToastProvider></MemoryRouter>);
  expect(await screen.findByRole("alert")).toHaveTextContent("Server unavailable.");
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  expect(await screen.findByRole("heading", { name: heading })).toBeInTheDocument();
  expect(api).toHaveBeenCalledTimes(2);
});
