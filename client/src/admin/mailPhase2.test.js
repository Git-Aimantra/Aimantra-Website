/**
 * @jest-environment jsdom
 */
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { adminApi } from "./adminApi";
import MailSettings from "./pages/MailSettings";
import Dashboard from "./pages/Dashboard";
import { ToastProvider } from "./ui";

const templates = {
  autoReply: { enabled: true, subject: "Original", heading: "Hello", body: "Body" },
  adminNotify: { subject: "Notification" },
};

function deferred() {
  let resolve, reject;
  const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}

const preview = (subject) => ({
  autoReply: { subject, html: `<p>${subject}</p>` },
  adminNotify: { subject: "Notification", html: "<p>Notification</p>" },
});

beforeEach(() => {
  jest.restoreAllMocks();
  jest.spyOn(adminApi, "mailSettings").mockResolvedValue({
    templates,
    status: { configured: true, transport: "smtp" },
  });
});

async function openMail() {
  render(<ToastProvider><MailSettings /></ToastProvider>);
  return screen.findByDisplayValue("Original");
}

test("preview shows loading and ignores outdated responses", async () => {
  const first = deferred();
  const second = deferred();
  const api = jest.spyOn(adminApi, "previewMail")
    .mockReturnValueOnce(first.promise)
    .mockReturnValueOnce(second.promise);
  const subject = await openMail();

  fireEvent.click(screen.getByRole("button", { name: "Preview" }));
  expect(screen.getByText("Rendering preview…")).toBeInTheDocument();
  fireEvent.change(subject, { target: { value: "Updated" } });
  await waitFor(() => expect(api).toHaveBeenCalledTimes(2));

  await act(async () => second.resolve(preview("Updated")));
  expect(screen.getByText("Subject: Updated")).toBeInTheDocument();
  await act(async () => first.resolve(preview("Original")));
  expect(screen.queryByText("Subject: Original")).not.toBeInTheDocument();
  expect(screen.getByText("Subject: Updated")).toBeInTheDocument();
});

test("preview reports errors and marks the previous preview as outdated", async () => {
  jest.spyOn(adminApi, "previewMail")
    .mockResolvedValueOnce(preview("Original"))
    .mockRejectedValueOnce({ response: { status: 400, data: { detail: "Couldn't render the preview." } } });
  const subject = await openMail();
  fireEvent.click(screen.getByRole("button", { name: "Preview" }));
  expect(await screen.findByText("Subject: Original")).toBeInTheDocument();

  fireEvent.change(subject, { target: { value: "Changed" } });
  expect(screen.getByText(/This preview is out of date/)).toBeInTheDocument();
  expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't render the preview.");
  expect(screen.getByRole("button", { name: "Preview" })).toBeEnabled();
});

test("editing is disabled while saving and restored after a failure", async () => {
  const pending = deferred();
  const save = jest.spyOn(adminApi, "saveMailSettings").mockReturnValue(pending.promise);
  const subject = await openMail();
  fireEvent.click(screen.getByRole("button", { name: "Save templates" }));
  expect(subject).toBeDisabled();
  fireEvent.submit(subject.closest("form"));
  expect(save).toHaveBeenCalledTimes(1);
  await act(async () => pending.reject(new Error("failed")));
  expect(subject).toBeEnabled();
  expect(subject).toHaveValue("Original");
});

test.each([
  ["ses", /MAIL_FROM_EMAIL/],
  ["smtp", /GMAIL_APP_PASSWORD/],
])("dashboard explains how to configure %s", async (transport, expected) => {
  jest.spyOn(adminApi, "dashboard").mockResolvedValue({
    enquiries: { total: 0, unread: 0, last7Days: 0, mailFailed: 0 },
    applications: { total: 0, unread: 0 },
    recent: [],
    mail: { configured: false, transport },
    content: { sections: 27 },
    storage: "local",
  });
  render(<MemoryRouter><Dashboard /></MemoryRouter>);
  expect(await screen.findByText(expected)).toBeInTheDocument();
});
