import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { countCases, mergeCombos, nested } from "./cases";
import { CASES } from "./legend";
import { type CoverageItem, signOf } from "./states";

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

  it("names a label that shows another sign by that sign's case alone, not also by \"✓\"", () => {
    const w = countCases(["de"], [{ qid: "Q3", c: { de: { k: ["w"] } } }]);
    expect(w.combos.on.map((c) => c.cases)).toEqual([["w"]]);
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

describe("the counts of the built coverage data", () => {
  const dir = join(__dirname, "..", "..", "data", "coverage");
  const topics = readdirSync(dir).filter((f) => f.endsWith(".json") && !f.endsWith(".variants.json"));
  for (const f of topics) {
    const { meta, items } = JSON.parse(readFileSync(join(dir, f), "utf8")) as { meta: { langs: string[] }; items: CoverageItem[] };
    it(`${f}: "✓" counts the cells that show it, a base case's plain cells stay within it`, () => {
      const n = countCases(meta.langs, items);
      for (const c of CASES.filter((x) => !x.parent && n.plain.on[x.id] !== undefined)) {
        expect(n.plain.on[c.id], c.id).toBeLessThanOrEqual(n.byCase[c.id]);
        expect(n.plain.off[c.id], c.id).toBeLessThanOrEqual(n.byCase[c.id]);
      }
      // A refining subcase of a case read from marks alone ("w", "~") stays within it.
      for (const c of CASES.filter((x) => x.parent && x.parent !== "check" && nested(x))) expect(n.byCase[c.id], c.id).toBeLessThanOrEqual(n.byCase[c.parent!]);
      const shown = items.reduce((a, it) => a + meta.langs.filter((l) => !it.miss?.includes(l) && signOf(it, l) === "✓").length, 0);
      expect(n.byCase.check).toBe(shown);
    }, 30_000); // the languages run over 100,000 cells, beyond the default 5 s under a full run
  }
});
