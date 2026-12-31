import { searchHelp, shouldOpenTopMatch } from "./helpCatalog";

test("help finds the founder editor for a hide question", () => {
  const results = searchHelp("Where do I hide the founder section?");
  expect(results[0].to).toBe("/admin/content/founder");
  expect(shouldOpenTopMatch(results)).toBe(true);
});

test("help sends a single-project hide question to Projects", () => {
  const results = searchHelp("How do I hide one project?");
  expect(results[0].to).toBe("/admin/content/projects");
  expect(shouldOpenTopMatch(results)).toBe(true);
});

test("help sends phone and enquiry questions to the right screens", () => {
  expect(searchHelp("Where can I change the phone number?")[0].to).toBe("/admin/content/site");
  expect(searchHelp("Where are contact form enquiries?")[0].to).toBe("/admin/enquiries");
  const faq = searchHelp("Where do I edit the FAQ?");
  expect(faq[0].to).toBe("/admin/content/faq");
  expect(shouldOpenTopMatch(faq, "Where do I edit the FAQ?")).toBe(true);
  expect(shouldOpenTopMatch(searchHelp("Where are contact form enquiries?"), "Where are contact form enquiries?")).toBe(true);
});
