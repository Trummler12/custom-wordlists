import { describe, expect, it } from "vitest";
import { sortItems } from "./sort";
import { type CoverageItem, cellState, foreignMul, gapCount, hoverValue, needsWork, SIGN } from "./states";

const oslo: CoverageItem = {
  qid: "Q585",
  name: "Oslo",
  miss: ["ja"],
  o: ["en"],
  t: { es: "Oslo kommune" },
  a: { fr: ["Christiania"] },
  m: ["tl"],
  d: { bg: "Осло (град)" },
};

describe("cellState", () => {
  it("reads each stored state, and a language in none as a label", () => {
    expect(["ja", "en", "es", "fr", "tl", "bg", "de"].map((l) => SIGN[cellState(oslo, l)])).toEqual(["✗", "O", "~", "A", "?", ")(", "✓"]);
  });
  it("tells a non-Latin mul from a suggestion", () => {
    const sumo: CoverageItem = { qid: "Q40561", q: ["tl"], mul: "相撲" };
    expect(cellState(sumo, "tl")).toBe("foreign");
    expect(foreignMul(sumo)).toBe(true);
    expect(foreignMul(oslo)).toBe(false);
  });
});

describe("work and hover", () => {
  it("counts every cell that asks for work, not a confirmed mul or a clean label", () => {
    expect(gapCount(oslo)).toBe(5);
    expect(needsWork("mul")).toBe(false);
    expect(needsWork("bracket")).toBe(true);
  });
  it("shows the candidate a cell offers", () => {
    expect(hoverValue(oslo, "es")).toEqual({ kind: "title", value: "Oslo kommune" });
    expect(hoverValue(oslo, "fr")).toEqual({ kind: "aliases", value: "Christiania" });
    expect(hoverValue({ ...oslo, mul: "Oslo" }, "tl")).toEqual({ kind: "mul", value: "Oslo" });
    expect(hoverValue(oslo, "bg")).toEqual({ kind: "label", value: "Осло (град)" });
    expect(hoverValue(oslo, "de")).toBeNull();
  });
});

describe("sorting a language column by state", () => {
  it("puts the most work first: ✗, A, ?, ~, )(, O, ✓", () => {
    const at = (qid: string, field: keyof CoverageItem, value: unknown): CoverageItem => ({ qid, [field]: value });
    const items = [
      { qid: "Q1" },
      at("Q2", "o", ["de"]),
      at("Q3", "d", { de: "X (y)" }),
      at("Q4", "t", { de: "X" }),
      at("Q5", "m", ["de"]),
      at("Q6", "a", { de: ["X"] }),
      at("Q7", "miss", ["de"]),
    ];
    expect(sortItems(items, { key: "de", dir: "desc" }).map((i) => i.qid)).toEqual(["Q7", "Q6", "Q5", "Q4", "Q3", "Q2", "Q1"]);
  });
});
