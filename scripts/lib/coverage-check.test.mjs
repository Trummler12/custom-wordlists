import { describe, expect, it } from "vitest";
import { checkCell, scriptFinding, topicContext } from "./coverage-check.mjs";

const lab = (name) => [{ name, pref: true }];
/** A one-item topic around `item`, plus filler items so the column has a case majority. */
function cell(item, tag, others = {}) {
  const dump = { Q1: item, ...others };
  return checkCell("Q1", item, tag, topicContext(dump, ["en", tag]));
}

describe("scriptFinding", () => {
  it("finds look-alike letters within a word, a foreign run, and nothing in an exempt run", () => {
    expect(scriptFinding("aлтайский язык", "ru")).toBe("look");
    expect(scriptFinding("Beograd", "sr")).toBe("foreign");
    expect(scriptFinding("Galo語", "ja")).toBe("foreign");
    expect(scriptFinding("NATO-Staaten", "de")).toBe(null);
    expect(scriptFinding("Карл XII", "ru")).toBe(null);
  });
});

describe("checkCell, a label", () => {
  it("is plain where it equals the title but for the first letter", () => {
    expect(cell({ names: { de: lab("esperanto") }, titles: { de: "Esperanto" } }, "de")).toBe(null);
  });
  it("cuts a bracket and compares on", () => {
    expect(cell({ names: { de: lab("Pool (Billard)") }, titles: { de: "Poolbillard" } }, "de")).toMatchObject({ k: ["br", "w"] });
  });
  it("marks the spelling kinds", () => {
    expect(cell({ names: { de: lab("Neu Delhi") }, titles: { de: "Neu-Delhi" } }, "de")?.k).toEqual(["sp"]);
    expect(cell({ names: { pt: lab("Teerao") }, titles: { pt: "Teerão" } }, "pt")?.k).toEqual(["sd"]);
  });
  it("takes a class word on either side as equal", () => {
    expect(cell({ names: { pl: lab("język dzongkha") }, titles: { pl: "Dzongkha" } }, "pl")).toBe(null);
    expect(cell({ names: { de: lab("Klingonisch") }, titles: { de: "Klingonische Sprache" } }, "de")).toBe(null);
  });
  it("marks another name, letters apart and the en title on it", () => {
    const item = { names: { en: lab("Cape Town"), tr: lab("Kap Şehri") }, titles: { tr: "Cape Town" } };
    expect(cell(item, "tr")?.k).toEqual(["w", "en"]);
    expect(cell({ names: { es: lab("Canberra") }, titles: { es: "Camberra" } }, "es")?.k).toEqual(["w", "l1"]);
  });
  it("finds labels crossed with another item", () => {
    const a = { names: { pl: lab("Kręgle") }, titles: { pl: "Bowling" } };
    const b = { names: { pl: lab("Bowling") }, titles: { pl: "Kręgle" } };
    expect(cell(a, "pl", { Q2: b })).toMatchObject({ o: "Q2" });
    expect(cell(a, "pl", { Q2: b }).k).toContain("x");
  });
  it("leaves a homonym the other item's own page carries too", () => {
    const a = { names: { tr: lab("İskoç Gaelcesi") }, titles: { tr: "İskoçça (Kelt dili)" } };
    const b = { names: { tr: lab("İskoçça") }, titles: { tr: "İskoçça (Cermen dili)" } };
    expect(cell(a, "tr", { Q2: b }).k).not.toContain("x");
  });
});

describe("checkCell, no label", () => {
  const mul = (name) => [{ name, pref: true }];
  it("reads A, M, ↪, ~, ?, ¿ and ✗ in that order", () => {
    expect(cell({ names: { de: [{ name: "Tschad", alias: true }] } }, "de")).toEqual({ s: "A", a: ["Tschad"] });
    expect(cell({ names: { mul: mul("toki pona") }, titles: { pl: "Toki pona" } }, "pl")).toEqual({ s: "M" });
    expect(cell({ names: { mul: mul("Tehrān") }, titles: { pl: "Tehran" } }, "pl")).toMatchObject({ s: "~", k: ["sd"] });
    expect(cell({ names: {}, titles: { de: "Ozeanien" }, redirects: ["de"] }, "de")).toEqual({ s: "↪", t: "Ozeanien" });
    expect(cell({ names: {}, titles: { de: "Ozeanien" } }, "de")).toEqual({ s: "~", t: "Ozeanien" });
    expect(cell({ names: { mul: mul("Abuja"), en: lab("Abuja") } }, "de")).toEqual({ s: "?" });
    expect(cell({ names: { mul: mul("相撲") } }, "tl")).toEqual({ s: "¿" });
    expect(cell({ names: {} }, "de")).toBe("miss");
  });
});

describe("checkCell, the alias mark", () => {
  const al = (...xs) => xs.map((name) => ({ name, alias: true }));
  it("marks look-alike letters and another language's name in another script", () => {
    expect(cell({ names: { ru: [...lab("алтайский язык"), ...al("aлтайский")] } }, "ru")).toEqual({ l: "алтайский язык", a: ["aлтайский"], k: ["als"] });
    expect(cell({ names: { mk: [...lab("Ашхабад"), ...al("Aşkabat", "Ашгабат")] } }, "mk")).toEqual({ l: "Ашхабад", a: ["Aşkabat"], k: ["als"] });
  });
  it("leaves codes, Serbian Latin, Han with Latin, pinyin and the mul or en label alone", () => {
    expect(cell({ names: { ru: [...lab("кальций"), ...al("Ca")] } }, "ru")).toBe(null);
    expect(cell({ names: { sr: [...lab("Београд"), ...al("Beograd")] } }, "sr")).toBe(null);
    expect(cell({ names: { "zh-hans": [...lab("埃菲克语"), ...al("Efik语", "Běipíng")] } }, "zh-Hans")).toBe(null);
    expect(cell({ names: { en: lab("Sagittarius"), el: [...lab("Τοξότης"), ...al("Sagittarius")] } }, "el")).toBe(null);
  });
  it("adds to an \"A\" cell", () => {
    expect(cell({ names: { fr: al("Кишинёв") } }, "fr")).toEqual({ s: "A", a: ["Кишинёв"], k: ["als"] });
  });
});

describe("checkCell, a non-Latin mul", () => {
  it("is \"¿\" only in a column that doesn't write its script, and never a fallback", () => {
    expect(cell({ names: { mul: lab("Москва") } }, "de")).toEqual({ s: "¿" });
    expect(cell({ names: { mul: lab("Москва") } }, "ru")).toBe("miss");
    expect(cell({ names: { mul: lab("Москва") }, titles: { de: "Moskau" } }, "de")).toEqual({ s: "~", t: "Moskau" });
  });
});
