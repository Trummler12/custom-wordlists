import { describe, expect, it } from "vitest";
import { sortItems } from "./sort";
import { type CoverageItem, cellState, foreignMul, gapCount, hoverOf, needsWork, severity, signOf } from "./states";

const oslo: CoverageItem = {
  qid: "Q585",
  name: "Oslo",
  miss: ["ja"],
  c: {
    en: { s: "M" },
    es: { s: "~", t: "Oslo kommune" },
    it: { s: "↪", t: "Oslo" },
    fr: { s: "A", a: ["Christiania"] },
    tl: { s: "?" },
    bg: { k: ["br"], l: "Осло (град)" },
    pl: { k: ["w", "l1"], t: "Oslo" },
    nl: { k: ["sc"], t: "OSlo" },
  },
};

describe("cellState and signOf", () => {
  it("read each stored state, and a language in neither field as a plain label", () => {
    const langs = ["ja", "en", "es", "it", "fr", "tl", "bg", "pl", "nl", "de"];
    expect(langs.map((l) => signOf(oslo, l))).toEqual(["✗", "M", "~", "↪", "A", "?", ")(", "1", "✓", "✓"]);
    expect(langs.map((l) => cellState(oslo, l))).toEqual(["none", "mul", "title", "title", "alias", "suggest", "bracket", "label", "label", "label"]);
  });
  it("give a label the sign of its most serious mark", () => {
    const at = (k: string[]): CoverageItem => ({ qid: "Q1", c: { de: { k } } });
    expect(signOf(at(["w", "e", "scr"]), "de")).toBe("¿");
    expect(signOf(at(["w", "x", "l2"]), "de")).toBe("⇄");
    expect(signOf(at(["case", "dup", "als"]), "de")).toBe("✓");
  });
  it("tell a non-Latin mul from a suggestion", () => {
    const sumo: CoverageItem = { qid: "Q40561", c: { tl: { s: "¿" } }, mul: "相撲" };
    expect(cellState(sumo, "tl")).toBe("foreign");
    expect(foreignMul(sumo)).toBe(true);
    expect(foreignMul(oslo)).toBe(false);
  });
});

describe("work and hover", () => {
  it("count every cell but \"✓\" and \"M\" as work", () => {
    expect(gapCount(oslo)).toBe(7);
    expect(needsWork(oslo, "en")).toBe(false);
    expect(needsWork(oslo, "nl")).toBe(false);
    expect(needsWork(oslo, "pl")).toBe(true);
  });
  it("weigh a row by its most serious cells first, without weights", () => {
    const one: CoverageItem = { qid: "Q1", miss: ["de"] };
    const many: CoverageItem = { qid: "Q2", c: Object.fromEntries(["de", "fr", "it", "es"].map((l) => [l, { s: "~" as const, t: "X" }])) };
    expect(severity(one)).toBeGreaterThan(severity(many));
  });
  it("show the label, then mul, aliases and Wikipedia where the case involves them, each with its notes", () => {
    const withMul = { ...oslo, mul: "Oslo" };
    expect(hoverOf(oslo, "de")).toEqual([{ kind: "label", value: "Oslo", notes: [] }]);
    expect(hoverOf({ ...oslo, p: { de: "Osло" } }, "de")[0].value).toBe("Osло");
    expect(hoverOf(withMul, "es")).toEqual([
      { kind: "label", value: undefined, notes: [] },
      { kind: "mul", value: "Oslo", notes: [] },
      { kind: "wiki", value: "Oslo kommune", notes: [{ id: "tilde", own: true }] },
    ]);
    expect(hoverOf(oslo, "es")[2].notes).toEqual([{ id: "tildeNoMul", own: true }]);
    expect(hoverOf(oslo, "fr")).toEqual([
      { kind: "label", value: undefined, notes: [] },
      { kind: "aliases", value: "Christiania", notes: [{ id: "A", own: true }] },
    ]);
    expect(hoverOf(withMul, "tl").map((f) => [f.kind, f.value, f.notes.map((n) => n.id)])).toEqual([
      ["label", undefined, []],
      ["mul", "Oslo", ["q"]],
      ["wiki", undefined, []],
    ]);
    expect(hoverOf(oslo, "pl")).toEqual([
      { kind: "label", value: undefined, notes: [] },
      { kind: "wiki", value: "Oslo", notes: [{ id: "w", cosmetic: false }, { id: "wL1", cosmetic: false }] },
    ]);
  });
  it("say \"no label\", \"no mul\" and \"no Wikipedia\" on ✗, and why a mul there can't stand in", () => {
    expect(hoverOf(oslo, "ja")).toEqual([
      { kind: "label", value: undefined, notes: [] },
      { kind: "mul", value: undefined, notes: [] },
      { kind: "wiki", value: undefined, notes: [] },
    ]);
    expect(hoverOf({ ...oslo, mul: "Oslo" }, "ja")[1].notes).toEqual([{ id: "mulUnfit", own: true }]);
  });
  it("name a crossed label's or an alias's other item, and keep the en title a cosmetic case of its own", () => {
    const at = (cell: NonNullable<CoverageItem["c"]>[string]): CoverageItem => ({ qid: "Q1", c: { tr: cell } });
    expect(hoverOf(at({ l: "Kręgle", t: "Bowling", k: ["w", "x"], o: "Q2" }), "tr")[1].notes).toContainEqual({ id: "crossed", own: true, other: "Q2" });
    expect(hoverOf(at({ l: "Tunen", a: ["Banen"], k: ["alx"], oa: "Q3" }), "tr")[1]).toEqual({
      kind: "aliases",
      value: "Banen",
      notes: [{ id: "aliasOther", own: true, cosmetic: true, other: "Q3" }],
    });
    expect(hoverOf(at({ l: "Kap Şehri", t: "Cape Town", k: ["w", "en"] }), "tr")[1].notes).toEqual([{ id: "wEn", cosmetic: true }]);
    expect(signOf(at({ l: "Kap Şehri", t: "Cape Town", k: ["w", "en"] }), "tr")).toBe("✓");
  });
});

describe("sorting a language column by state", () => {
  it("puts the most work first: ✗, A, ?, ~, a label needing work, M, ✓; ties by the number of marks", () => {
    const at = (qid: string, cell?: CoverageItem["c"]): CoverageItem => ({ qid, ...(cell ? { c: cell } : {}) });
    const items = [
      at("Q1"),
      at("Q2", { de: { s: "M" } }),
      at("Q3", { de: { k: ["br"], l: "X (y)" } }),
      at("Q4", { de: { s: "~", t: "X" } }),
      at("Q5", { de: { s: "?" } }),
      at("Q6", { de: { s: "A", a: ["X"] } }),
      { qid: "Q7", miss: ["de"] },
      at("Q8", { de: { k: ["br", "w"], l: "X (y)", t: "Z" } }),
    ];
    expect(sortItems(items, { key: "de", dir: "desc" }).map((i) => i.qid)).toEqual(["Q7", "Q6", "Q5", "Q4", "Q8", "Q3", "Q2", "Q1"]);
  });
});
