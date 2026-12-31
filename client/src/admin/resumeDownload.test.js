/**
 * @jest-environment jsdom
 */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import axios from "axios";
import { adminApi } from "./adminApi";
import Applications from "./pages/Applications";
import { ToastProvider } from "./ui";

jest.mock("axios", () => {
  const client = {
    get: jest.fn(),
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
  };
  return { __esModule: true, default: { create: () => client, defaults: { headers: { common: {} } } } };
});

const client = axios.create();
const application = {
  id: 7,
  fullName: "Test Applicant",
  email: "applicant@example.com",
  status: "read",
  resumeKey: "resumes/test.pdf",
  resumeName: "test.pdf",
};

let clicked;
beforeEach(() => {
  client.get.mockReset();
  clicked = [];
  jest.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function () {
    clicked.push({ href: this.href, download: this.getAttribute("download") });
  });
  window.URL.createObjectURL = jest.fn(() => "blob:http://localhost/cv");
  window.URL.revokeObjectURL = jest.fn();
});

afterEach(() => jest.restoreAllMocks());

async function openApplication() {
  client.get.mockResolvedValueOnce({ data: [application] });
  render(
    <ToastProvider>
      <Applications />
    </ToastProvider>
  );
  fireEvent.click(await screen.findByRole("button", { name: /Test Applicant/ }));
}

test("cloud CV download uses the authenticated client and opens the signed URL", async () => {
  await openApplication();
  client.get.mockResolvedValueOnce({
    data: new Blob([JSON.stringify({ url: "https://storage.example.com/cv" })], { type: "application/json" }),
    headers: { "content-type": "application/json" },
  });
  fireEvent.click(screen.getByRole("button", { name: /Download CV/ }));
  await waitFor(() => expect(clicked).toEqual([{ href: "https://storage.example.com/cv", download: null }]));
  expect(client.get).toHaveBeenLastCalledWith("/applications/7/resume", {
    params: { delivery: "json" },
    responseType: "blob",
  });
});

test("local CV download saves the returned file", async () => {
  await openApplication();
  client.get.mockResolvedValueOnce({
    data: new Blob(["%PDF-test"], { type: "application/pdf" }),
    headers: { "content-type": "application/pdf" },
  });
  fireEvent.click(screen.getByRole("button", { name: /Download CV/ }));
  await waitFor(() => expect(clicked).toEqual([{ href: "blob:http://localhost/cv", download: "test.pdf" }]));
});

test("download errors are shown in the admin", async () => {
  await openApplication();
  client.get.mockRejectedValueOnce({
    response: { status: 404, data: new Blob([JSON.stringify({ detail: "CV file is missing from storage." })]) },
  });
  fireEvent.click(screen.getByRole("button", { name: /Download CV/ }));
  expect(await screen.findByText("CV file is missing from storage.")).toBeInTheDocument();
  expect(clicked).toEqual([]);
});

test("admin client attaches the bearer token", () => {
  const interceptor = client.interceptors.request.use.mock.calls[0][0];
  sessionStorage.setItem("am_admin_session", "test-token");
  try {
    expect(interceptor({ headers: {} }).headers.Authorization).toBe("Bearer test-token");
    expect(adminApi.resumeUrl(7)).toContain("/admin/applications/7/resume");
  } finally {
    sessionStorage.removeItem("am_admin_session");
  }
});
