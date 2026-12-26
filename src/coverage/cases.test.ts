import { describe, expect, it } from "vitest";
import { countCases, mergeCombos } from "./cases";
import type { CoverageItem } from "./states";

// Two items in two languages: a missing label, a plain label, a label with a non-cosmetic
// subcase (sc) and one with only a cosmetic one (case).
const items: CoverageItem[] = [
  { qid: "Q1", miss: ["de"], c: { fr: { k: ["sc"] } } },
  { qid: "Q2", c: { de: { k: ["case"] } } },
];

describe("countCases", () => {
  const n = countCases(["de", "fr"], items);

  it("counts every cell once per case it falls under", () => {
    expect(n.cells).toBe(4);
    expect(n.byCase.x).toBe(1);
    expect(n.byCase.check).toBe(3);
    expect(n.byCase.spCase).toBe(1);
    expect(n.byCase.case).toBe(1);
  });

  it("counts a base case's plain cells, folding the cosmetic subcases in when they are hidden", () => {
    expect(n.plain.on.check).toBe(1);
    expect(n.plain.off.check).toBe(2);
  });

  it("counts every cell once under its combination, the base case first in its parts", () => {
    expect(n.combos.on.map((c) => [c.key, c.n, c.cases])).toEqual([
      ["✓", 1, ["check"]],
      ["✓ case", 1, ["check", "case"]],
      ["✓ sc", 1, ["check", "spCase"]],
      ["✗", 1, ["x"]],
    ]);
    expect(n.combos.off.map((c) => [c.key, c.n])).toEqual([
      ["✓", 2],
      ["✓ sc", 1],
      ["✗", 1],
    ]);
    expect(n.combos.on.reduce((a, c) => a + c.n, 0)).toBe(n.cells);
  });
});

describe("mergeCombos", () => {
  it("joins the topics' combinations by key, most cells in all first", () => {
    const a = countCases(["de"], [{ qid: "Q1", miss: ["de"] }]).combos.on;
    const b = countCases(["de", "fr"], [{ qid: "Q2", miss: ["de", "fr"] }, { qid: "Q3" }]).combos.on;
    expect(mergeCombos([a, b]).map((r) => [r.combo.key, r.counts, r.total])).toEqual([
      ["✗", [1, 2], 3],
      ["✓", [0, 2], 2],
    ]);
  });
});
