import { describe, expect, it } from "vitest";
import { sortItems } from "./sort";
import { type CoverageItem, cellState, foreignMul, gapCount, hoverValue, needsWork, severity, signOf } from "./states";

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
  it("show the candidate a cell offers", () => {
    expect(hoverValue(oslo, "es")).toEqual({ kind: "title", value: "Oslo kommune" });
    expect(hoverValue(oslo, "fr")).toEqual({ kind: "aliases", value: "Christiania" });
    expect(hoverValue({ ...oslo, mul: "Oslo" }, "tl")).toEqual({ kind: "mul", value: "Oslo" });
    expect(hoverValue(oslo, "bg")).toEqual({ kind: "label", value: "Осло (град)" });
    expect(hoverValue(oslo, "pl")).toEqual({ kind: "title", value: "Oslo" });
    expect(hoverValue(oslo, "de")).toBeNull();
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
