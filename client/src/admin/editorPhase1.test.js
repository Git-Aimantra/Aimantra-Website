/**
 * @jest-environment jsdom
 */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route, Link } from "react-router-dom";
import FieldEditor from "./editor/FieldEditor";
import { sectionInfo } from "./editor/sectionMeta";
import ContentEditor from "./pages/ContentEditor";
import { adminApi } from "./adminApi";
import { ToastProvider } from "./ui";
import { DEFAULT_SECTIONS } from "../data/defaults";

beforeEach(() => jest.restoreAllMocks());

test("an emptied object list adds an object based on its defaults", () => {
  const change = jest.fn();
  render(<FieldEditor value={{ groups: [] }} onChange={change} meta={sectionInfo("footer")} sectionKey="footer" defaults={DEFAULT_SECTIONS.footer} />);
  fireEvent.click(screen.getByRole("button", { name: /^Add / }));
  expect(change).toHaveBeenCalledTimes(1);
  const item = change.mock.calls[0][0].groups[0];
  expect(item).toEqual(expect.objectContaining({ label: "", links: [] }));
});

test("duplicating a service creates unique IDs and preserves its layout and project", () => {
  const original = DEFAULT_SECTIONS.servicesPage.details[0];
  const change = jest.fn();
  const value = { details: [original, { ...original, id: original.id + "-copy" }] };
  render(<FieldEditor value={value} onChange={change} meta={sectionInfo("servicesPage")} sectionKey="servicesPage" />);
  fireEvent.click(screen.getAllByRole("button", { name: /^Duplicate / })[0]);
  const copy = change.mock.calls[0][0].details[1];
  expect(copy.id).toBe(original.id + "-copy-2");
  expect(copy.key).toBe(original.key);
  expect(copy.proof).toEqual(original.proof);
});

function renderEditor() {
  return render(
    <MemoryRouter initialEntries={["/admin/content/notFound"]}>
      <ToastProvider>
        <Link to="/admin/content/footer">Open footer</Link>
        <Routes>
          <Route path="/admin/content/:key" element={<ContentEditor />} />
        </Routes>
      </ToastProvider>
    </MemoryRouter>
  );
}

test("a save conflict keeps the draft and sends the loaded version", async () => {
  const data = { ...DEFAULT_SECTIONS.notFound };
  const updatedAt = "2026-01-01T00:00:00Z";
  jest.spyOn(adminApi, "section").mockResolvedValue({ key: "notFound", data, defaults: data, updatedAt });
  const save = jest.spyOn(adminApi, "saveSection").mockRejectedValue({
    response: { status: 409, data: { detail: "This section was changed by someone else." } },
  });
  renderEditor();
  const title = await screen.findByLabelText(/^title$/i);
  fireEvent.change(title, { target: { value: "My unsaved title" } });
  fireEvent.click(screen.getByRole("button", { name: /save changes/i }));
  expect((await screen.findAllByText(/changed by someone else/i)).length).toBeGreaterThan(0);
  expect(save).toHaveBeenCalledWith("notFound", expect.objectContaining({ title: "My unsaved title" }), updatedAt);
  expect(screen.getByLabelText(/^title$/i)).toHaveValue("My unsaved title");
});

test("every section editor has a Show switch that can hide the section", async () => {
  const data = { ...DEFAULT_SECTIONS.notFound };
  jest.spyOn(adminApi, "section").mockResolvedValue({ key: "notFound", data, defaults: data, updatedAt: null });
  const save = jest.spyOn(adminApi, "saveSection").mockResolvedValue({ key: "notFound", data: { ...data, visible: false }, updatedAt: "2026-01-01T00:00:00Z" });
  renderEditor();
  const show = await screen.findByRole("switch", { name: /show this section/i });
  expect(show).toBeChecked();
  fireEvent.click(show);
  expect(show).not.toBeChecked();
  fireEvent.click(screen.getByRole("button", { name: /save changes/i }));
  await waitFor(() => expect(save).toHaveBeenCalledWith("notFound", expect.objectContaining({ visible: false }), null));
});

test("leaving with unsaved changes asks for confirmation", async () => {
  const data = { ...DEFAULT_SECTIONS.notFound };
  jest.spyOn(adminApi, "section").mockImplementation(async (key) => ({
    key, data: { ...DEFAULT_SECTIONS[key] }, defaults: { ...DEFAULT_SECTIONS[key] }, updatedAt: null,
  }));
  const confirm = jest.spyOn(window, "confirm").mockReturnValue(false);
  renderEditor();
  const title = await screen.findByLabelText(/^title$/i);
  fireEvent.change(title, { target: { value: data.title + " edited" } });
  fireEvent.click(screen.getByRole("link", { name: "Open footer" }));
  expect(confirm).toHaveBeenCalled();
  expect(screen.getByLabelText(/^title$/i)).toHaveValue(data.title + " edited");

  confirm.mockReturnValue(true);
  fireEvent.click(screen.getByRole("link", { name: "Open footer" }));
  await waitFor(() => expect(adminApi.section).toHaveBeenCalledWith("footer"));
});
