import { describe, expect, it } from "vitest";
import { cleanName, labelFor, mulFilled, titleConfirms, titleOf, withMul } from "./wikidata.mjs";

describe("titleConfirms", () => {
  it("takes the title as it is, without a trailing bracket, or before its first comma", () => {
    expect(titleConfirms("Oslo", "Oslo")).toBe(true);
    expect(titleConfirms("Caribou (Maine)", "Caribou")).toBe(true);
    expect(titleConfirms("Caribou, Maine", "Caribou")).toBe(true);
  });
  it("ignores the case of the first letter only", () => {
    expect(titleConfirms("Toki pona", "toki pona")).toBe(true);
    expect(titleConfirms("Esperanto (język)", "esperanto")).toBe(true);
    expect(titleConfirms("Toki Pona", "toki pona")).toBe(false);
  });
  it("rejects a title that names the item otherwise, and a missing side", () => {
    expect(titleConfirms("Carl von Linné", "Carl Linnaeus")).toBe(false);
    expect(titleConfirms("Oslo kommune", "Oslo")).toBe(false);
    expect(titleConfirms(undefined, "Oslo")).toBe(false);
    expect(titleConfirms("Oslo", undefined)).toBe(false);
  });
});

describe("titleOf", () => {
  it("reads `titles`, else a `title` flag among the names down the language's chain", () => {
    expect(titleOf({ titles: { de: "Oslo" } }, "de")).toBe("Oslo");
    expect(titleOf({ names: { nb: [{ name: "Oslo", title: true }] } }, "no")).toBe("Oslo");
    expect(titleOf({ names: {} }, "de")).toBeUndefined();
  });
  it("gives both Chinese columns zhwiki's title, flagged on `zh`", () => {
    const de = { names: { zh: [{ name: "德国", title: true, alias: true }] } };
    expect(titleOf(de, "zh-Hans")).toBe("德国");
    expect(titleOf(de, "zh-Hant")).toBe("德国");
  });
});

describe("withMul", () => {
  const oslo = {
    names: { mul: [{ name: "Oslo", pref: true }], de: [{ name: "Oslo", pref: true }], fr: [{ name: "Christiania", alias: true }] },
    titles: { en: "Oslo", fr: "Oslo (ville)", it: "Oslo, Norvegia", es: "Oslo kommune", ru: "Осло", ja: "オスロ" },
  };

  it("fills a Latin-script language whose article title confirms mul", () => {
    const names = withMul(oslo);
    expect(labelFor(names, "en")).toBe("Oslo");
    expect(labelFor(names, "fr")).toBe("Oslo");
    expect(labelFor(names, "it")).toBe("Oslo");
    expect(mulFilled(names)).toEqual(["en", "fr", "it"]);
  });
  it("leaves a language with its own label, a differing title, no article, or a non-Latin script", () => {
    const names = withMul(oslo);
    expect(labelFor(names, "es")).toBeUndefined();
    expect(labelFor(names, "pt")).toBeUndefined();
    expect(labelFor(names, "ru")).toBeUndefined();
    expect(labelFor(names, "ja")).toBeUndefined();
    expect(names.de).toEqual(oslo.names.de);
  });
  it("keeps the aliases behind the filled label and never touches the dump's own names", () => {
    const names = withMul(oslo);
    expect(names.fr.map((t) => t.name)).toEqual(["Oslo", "Christiania"]);
    expect(oslo.names.en).toBeUndefined();
    expect(oslo.names.fr).toHaveLength(1);
  });
  it("hands back the dump's names when there is no mul label", () => {
    const item = { names: { de: [{ name: "Oslo", pref: true }] }, titles: { en: "Oslo" } };
    expect(withMul(item)).toBe(item.names);
  });
});

describe("cleanName", () => {
  it("drops invisible characters and makes every run of spaces one plain space", () => {
    expect(cleanName("\u200E氦")).toBe("氦");
    expect(cleanName("Neu\u00A0Delhi")).toBe("Neu Delhi");
    expect(cleanName("Port  Moresby ")).toBe("Port Moresby");
    expect(cleanName("Oslo")).toBe("Oslo");
  });
  it("cleans every name the builds read through withMul, and leaves clean names as they are", () => {
    const item = { names: { "zh-hans": [{ name: "\u200E氦", pref: true }], de: [{ name: "Helium", pref: true }] } };
    expect(labelFor(withMul(item), "zh-Hans")).toBe("氦");
    expect(withMul({ names: item.names.de && { de: item.names.de } }).de).toBe(item.names.de);
  });
});
