/**
 * @jest-environment jsdom
 */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { adminApi } from "./adminApi";
import Applications from "./pages/Applications";
import FieldEditor from "./editor/FieldEditor";
import { sectionInfo } from "./editor/sectionMeta";
import { ToastProvider } from "./ui";

beforeEach(() => jest.restoreAllMocks());

const app = (id, fullName) => ({ id, fullName, email: `${id}@example.com`, status: "read", resumeKey: "resumes/a.pdf" });

test("applications can be searched, filtered and paged", async () => {
  const list = jest.spyOn(adminApi, "applications").mockImplementation(async ({ page, q, status }) => ({
    items: [app(page, q ? "Search result" : status === "unread" ? "Unread applicant" : `Applicant page ${page}`)],
    total: 30,
    page,
    pageSize: 25,
  }));
  render(<ToastProvider><Applications /></ToastProvider>);
  expect(await screen.findByText("Applicant page 1")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(await screen.findByText("Applicant page 2")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("tab", { name: "Unread" }));
  expect(await screen.findByText("Unread applicant")).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Search applications"), { target: { value: "Alice" } });
  fireEvent.click(screen.getByRole("button", { name: "Search" }));
  expect(await screen.findByText("Search result")).toBeInTheDocument();
  expect(list).toHaveBeenLastCalledWith({ status: "unread", q: "Alice", page: 1, pageSize: 25 });
});

test("application remains listed when deleting its CV fails", async () => {
  jest.spyOn(adminApi, "applications").mockResolvedValue({ items: [app(1, "Alice")], total: 1, page: 1, pageSize: 25 });
  const remove = jest.spyOn(adminApi, "deleteApplication").mockRejectedValue({
    response: { status: 502, data: { detail: "Couldn't delete the file from storage." } },
  });
  const confirm = jest.spyOn(window, "confirm").mockReturnValue(false);
  render(<ToastProvider><Applications /></ToastProvider>);
  fireEvent.click(await screen.findByRole("button", { name: /Alice/ }));
  fireEvent.click(screen.getByRole("button", { name: "Delete" }));
  expect(remove).not.toHaveBeenCalled();

  confirm.mockReturnValue(true);
  fireEvent.click(screen.getByRole("button", { name: "Delete" }));
  expect(await screen.findByText("Couldn't delete the file from storage.")).toBeInTheDocument();
  expect(screen.getByText("Alice")).toBeInTheDocument();
});

test("media library searches, pages and confirms deletion", async () => {
  const image = (id, filename) => ({ id, filename, url: `/api/uploads/media/${filename}`, mime: "image/png", size: 10 });
  let deleted = false;
  const list = jest.spyOn(adminApi, "media").mockImplementation(async ({ page, q }) => ({
    items: q ? [image(3, "found.png")] : page === 2 ? [image(2, "second.png")] : deleted ? [image(4, "other.png")] : [image(1, "first.png")],
    total: q ? 1 : 25,
    page,
    pageSize: 24,
  }));
  const remove = jest.spyOn(adminApi, "deleteMedia").mockImplementation(async () => {
    deleted = true;
    return { ok: true };
  });
  const confirm = jest.spyOn(window, "confirm").mockReturnValue(false);
  render(
    <ToastProvider>
      <FieldEditor value={{ items: [{ id: "p", name: "P", desktop: "" }] }} onChange={() => {}} meta={sectionInfo("projects")} sectionKey="projects" />
    </ToastProvider>
  );
  fireEvent.click(screen.getByRole("button", { name: /Choose from library/ }));
  expect(await screen.findByText("first.png")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(await screen.findByText("second.png")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Previous" }));
  expect(await screen.findByText("first.png")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Delete first.png" }));
  expect(remove).not.toHaveBeenCalled();
  confirm.mockReturnValue(true);
  fireEvent.click(screen.getByRole("button", { name: "Delete first.png" }));
  await waitFor(() => expect(remove).toHaveBeenCalledWith(1));
  expect(await screen.findByText("other.png")).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText("Search uploaded images"), { target: { value: "found" } });
  expect(await screen.findByText("found.png")).toBeInTheDocument();
  expect(list).toHaveBeenLastCalledWith({ q: "found", page: 1, pageSize: 24 });
});

test("media library shows why an image in use cannot be deleted", async () => {
  jest.spyOn(adminApi, "media").mockResolvedValue({
    items: [{ id: 1, filename: "used.png", url: "/api/uploads/media/used.png", mime: "image/png", size: 10 }],
    total: 1, page: 1, pageSize: 24,
  });
  jest.spyOn(adminApi, "deleteMedia").mockRejectedValue({
    response: { status: 409, data: { detail: 'This image is used in the "hero" content section.' } },
  });
  jest.spyOn(window, "confirm").mockReturnValue(true);
  render(
    <ToastProvider>
      <FieldEditor value={{ items: [{ id: "p", name: "P", desktop: "" }] }} onChange={() => {}} meta={sectionInfo("projects")} sectionKey="projects" />
    </ToastProvider>
  );
  fireEvent.click(screen.getByRole("button", { name: /Choose from library/ }));
  fireEvent.click(await screen.findByRole("button", { name: "Delete used.png" }));
  expect(await screen.findByRole("alert")).toHaveTextContent('used in the "hero" content section');
  expect(screen.getByText("used.png")).toBeInTheDocument();
});
