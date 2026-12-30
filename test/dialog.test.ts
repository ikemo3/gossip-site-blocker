import { afterEach, expect, it, vi } from "vitest";

import BlockDialog from "../apps/content_script/dialog";

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

it.each(["[", ""])(
  "keeps the dialog open for an invalid or empty pattern %j",
  async (pattern) => {
    vi.stubGlobal("chrome", { i18n: { getMessage: (key: string) => key } });
    const alert = vi.fn();
    vi.stubGlobal("alert", alert);
    const blockPage = vi.fn();
    const dialog = new BlockDialog(
      { blockPage },
      "https://example.org",
      "hard",
    );
    dialog.regexpRadio.click();
    dialog.regexpText.value = pattern;
    await dialog.block();

    expect(blockPage).not.toHaveBeenCalled();
    expect(alert).toHaveBeenCalledWith("invalidPattern");
    expect(dialog.background.isConnected).toBe(true);
    expect(dialog.regexpText.value).toBe(pattern);

    dialog.regexpText.value = "example\\.org";
    await dialog.block();
    expect(blockPage).toHaveBeenCalledWith(false, "example\\.org", "hard");
    expect(dialog.background.isConnected).toBe(false);
  },
);
