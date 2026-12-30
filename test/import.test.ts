import { afterEach, expect, it, vi } from "vitest";

import importClicked from "../apps/page/option/import";
import RegExpList from "../apps/page/option/regexp";
import { ChromeStorage } from "../apps/storage/chrome_storage";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

it("refreshes lists after saving all imported rules without duplicating existing patterns", async () => {
  document.body.innerHTML = `
    <div id="regexpList"></div>
    <input id="regexpAddText"><input id="regexpAddButton">
    <textarea id="importTextArea">example.org soft
word banned hard
new regexp soft</textarea>`;
  vi.stubGlobal("chrome", { i18n: { getMessage: (key: string) => key } });
  vi.stubGlobal("alert", vi.fn());
  const data = { regexpList: [{ pattern: "existing", blockType: "hard" }] };
  vi.spyOn(ChromeStorage, "get").mockImplementation(async (defaults) =>
    structuredClone({ ...defaults, ...data }),
  );
  vi.spyOn(ChromeStorage, "set").mockImplementation(async (items) => {
    Object.assign(data, items);
  });

  const patterns = new RegExpList();
  await patterns.load();
  const refresh = vi.fn(async () => {
    expect(data).toMatchObject({
      blocked: [{ url: "example.org" }],
      bannedWords: [{ keyword: "word" }],
      regexpList: [{ pattern: "existing" }, { pattern: "new" }],
    });
    await patterns.load();
  });

  await importClicked(refresh);
  expect(refresh).toHaveBeenCalledOnce();
  const fields = document.querySelectorAll<HTMLInputElement>(
    '#regexpList input[type="text"]',
  );
  expect(Array.from(fields, (field) => field.value)).toEqual([
    "existing",
    "new",
  ]);
});
