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
  it("names the alias the title matches, its bracket cut or not", () => {
    const item = { names: { de: [{ name: "Republik Tschad", pref: true }, { name: "Tschad", alias: true }] }, titles: { de: "Tschad (Staat)" } };
    expect(cell(item, "de")).toMatchObject({ k: ["less", "al"], a: ["Tschad"] });
  });
  it("tells an intentional redirect apart, and a title abbreviating the label", () => {
    expect(cell({ names: { de: lab("Ozeanien") }, titles: { de: "Ozeanien" }, redirects: ["de"], intentional: ["de"] }, "de")?.k).toEqual(["rdi"]);
    expect(cell({ names: { de: lab("Vereinigte Staaten") }, titles: { de: "VS" } }, "de")?.k).toEqual(["abt"]);
  });
  it("marks a label whose page is reached through a redirect", () => {
    expect(cell({ names: { de: lab("Ozeanien") }, titles: { de: "Ozeanien" }, redirects: ["de"] }, "de")).toEqual({ l: "Ozeanien", k: ["rd"], t: "Ozeanien" });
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
    expect(cell({ names: { mul: mul("toki pona") }, titles: { pl: "Toki pona" } }, "pl")).toEqual({ s: "M", t: "Toki pona" });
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
    expect(cell({ names: { ru: [...lab("алтайский язык"), ...al("aлтайский")] } }, "ru")).toEqual({ l: "алтайский язык", a: ["aлтайский"], k: ["alk"] });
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

describe("checkCell, aliases and stray space", () => {
  it("marks an alias repeating the label in another case, one with a bracket, and one naming another item", () => {
    const a = { names: { de: [{ name: "Klingonisch", pref: true }, { name: "klingonisch", alias: true }, { name: "Klingon (Sprache)", alias: true }, { name: "Tlhingan", alias: true }] } };
    const b = { names: { de: lab("Tlhingan") } };
    expect(cell(a, "de", { Q2: b })).toMatchObject({ k: ["alc", "alb", "alx"], oa: "Q2", a: ["klingonisch", "Klingon (Sprache)", "Tlhingan"] });
  });
  it("tells an alias that is another item's title apart from one that is its label", () => {
    const a = { names: { de: [{ name: "Okzitanisch", pref: true }, { name: "Provenzalisch", alias: true }] } };
    const b = { names: { de: lab("Provenzalische Sprache") }, titles: { de: "Provenzalisch" } };
    expect(cell(a, "de", { Q2: b })).toMatchObject({ k: ["alt"], ot: "Q2", a: ["Provenzalisch"] });
  });
  it("takes a sign in place of the click letter it looks like for a look-alike, and judges no case after it", () => {
    expect(cell({ names: { hu: lab("!Kung nyelv") }, titles: { hu: "ǃKung nyelv" } }, "hu")?.k).toEqual(["look"]);
  });
  it("finds invisible characters or stray space in an alias and in the title", () => {
    expect(cell({ names: { en: [{ name: "Gwak", pref: true }, { name: "Bangim  Bununu", alias: true }] } }, "en")).toMatchObject({ k: ["inva"], a: ["Bangim  Bununu"] });
    expect(cell({ names: {}, titles: { de: "Ozeanien\u200E" } }, "de")).toEqual({ s: "~", t: "Ozeanien\u200E", k: ["invt"] });
  });
});

describe("checkCell, a non-Latin mul", () => {
  it("is \"¿\" only in a column that doesn't write its script, and never a fallback", () => {
    expect(cell({ names: { mul: lab("Москва") } }, "de")).toEqual({ s: "¿" });
    expect(cell({ names: { mul: lab("Москва") } }, "ru")).toBe("miss");
    expect(cell({ names: { mul: lab("Москва") }, titles: { de: "Moskau" } }, "de")).toEqual({ s: "~", t: "Moskau" });
  });
});
