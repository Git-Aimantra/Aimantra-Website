/**
 * @jest-environment jsdom
 */
test("content store keeps empty lists and fetches fresh content after a save", async () => {
  const original = process.env.NODE_ENV;
  localStorage.clear();
  jest.resetModules();
  const get = jest.fn();
  jest.doMock("axios", () => ({
    __esModule: true,
    default: { get, create: () => ({}), defaults: { headers: { common: {} } } },
  }));
  jest.doMock("react", () => ({
    ...jest.requireActual("react"),
    useSyncExternalStore: (subscribe, getSnapshot) => getSnapshot(),
  }));
  process.env.NODE_ENV = "development";
  let store;
  try {
    store = require("./content");
  } finally {
    process.env.NODE_ENV = original;
  }

  let resolveOld;
  get.mockImplementationOnce(() => new Promise((resolve) => { resolveOld = resolve; }));
  get.mockResolvedValueOnce({ data: { sections: { faq: { items: [] }, footer: { groups: [] } } } });

  const first = store.refreshContent();
  const saved = store.notifyContentSaved();
  const otherTab = store.notifyContentSaved();

  resolveOld({ data: { sections: { faq: { items: [{ q: "Old", a: "Old answer" }] } } } });
  await Promise.all([first, saved, otherTab]);

  expect(get).toHaveBeenCalledTimes(2);
  const { sections } = store.useContent();
  expect(sections.faq.items).toEqual([]);
  expect(sections.footer.groups).toEqual([]);
  expect(sections.faq.titleLines).toEqual(store.DEFAULT_SECTIONS.faq.titleLines);

  get.mockRejectedValueOnce(new Error("offline"));
  await store.refreshContent();
  expect(store.useContent().sections.faq.items).toEqual([]);
});
