import { describe, expect, it } from "vitest";
import { cellOf, clockOf, scaleOf, valueLine, variantCell } from "./variants";
import { sortItems, type SortableItem } from "./sort";

const words = {
  preferred: "preferred",
  deprecated: "deprecated",
  from: (d: string) => `from ${d}`,
  until: (d: string) => `until ${d}`,
  title: "title",
};

describe("variantCell", () => {
  it("counts every value but the deprecated ones, its colour the preferred ones where there are any", () => {
    const c = variantCell([{ n: "USA", r: "+" }, "United States", "America", { n: "Columbia", r: "-" }], "short");
    expect(c.n).toBe(3);
    expect(c.c).toBe(1);
    expect(c.values).toHaveLength(4);
    expect(variantCell(["A", "B"], "official")).toMatchObject({ n: 2, c: 2 });
    expect(variantCell(undefined, "official")).toMatchObject({ n: 0, c: 0 });
  });

  it("colours the ended forms by their largest group sharing an end time", () => {
    const renamings = variantCell([{ n: "Union of Myanmar", e: "2010-10-20" }, { n: "Union of Burma", e: "1974-01-03" }], "old");
    expect(renamings).toMatchObject({ n: 2, c: 1 });
    const spellings = variantCell([{ n: "Сиам", e: "1939-06-24" }, { n: "Сиамское королевство", e: "1939-06-24" }], "old");
    expect(spellings).toMatchObject({ n: 2, c: 2 });
  });

  it("reads a language column or the shared one", () => {
    const item = { qid: "Q1", v: { "*": { official: ["Gemini"] }, de: { short: ["BRD", "Deutschland"] } } };
    expect(cellOf(item, "*", "official").n).toBe(1);
    expect(cellOf(item, "de", "short").n).toBe(2);
    expect(cellOf(item, "fr", "short").n).toBe(0);
    expect(cellOf(undefined, "de", "short").n).toBe(0);
  });
});

describe("clockOf", () => {
  it("marks a preferred value of the form in view that has ended", () => {
    const item = { qid: "Q1", v: { en: { old: [{ n: "Old", r: "+" as const, e: "1990-01-01" }, "Older"], official: [{ n: "Now", r: "+" as const }] } } };
    expect(clockOf(item, "en", "old")).toBe(true);
    expect(clockOf(item, "en", "official")).toBe(false);
    expect(clockOf(item, "de", "old")).toBe(false);
    expect(clockOf({ qid: "Q2", v: { en: { old: [{ n: "Old", e: "1990-01-01" }] } } }, "en", "old")).toBe(false);
  });
});

describe("scaleOf", () => {
  it("steps 0 to 3 and holds at 4 for more", () => {
    expect([0, 1, 2, 3, 4, 7].map(scaleOf)).toEqual([0, 1, 2, 3, 4, 4]);
  });
});

describe("valueLine", () => {
  it("names a value's rank, dates and origin in brackets", () => {
    expect(valueLine({ n: "USA", r: "+" }, words)).toBe("USA (preferred)");
    expect(valueLine({ n: "Union of Burma", s: "1948-01-04", e: "1974-01-03" }, words)).toBe("Union of Burma (from 1948-01-04, until 1974-01-03)");
    expect(valueLine({ n: "Abchasien", t: 1 }, words)).toBe("Abchasien (title)");
    expect(valueLine({ n: "Plain" }, words)).toBe("Plain");
  });
});

describe("sortItems with variant counts", () => {
  const items: SortableItem[] = [
    { qid: "Q1", name: "Alpha", num: 1 },
    { qid: "Q2", name: "Bravo", num: 2 },
    { qid: "Q3", name: "Charlie", num: 3 },
  ];
  const cells: Record<string, Record<string, { n: number; c: number }>> = {
    Q1: { de: { n: 3, c: 1 } },
    Q2: { de: { n: 2, c: 2 }, fr: { n: 1, c: 1 } },
    Q3: {},
  };
  const counts = { langs: ["de", "fr"], cell: (it: SortableItem, l: string) => cells[it.qid][l] ?? { n: 0, c: 0 } };
  const ids = (a: SortableItem[]) => a.map((i) => i.qid);

  it("puts the rows with the most competing values first by default", () => {
    expect(ids(sortItems(items, { key: null, dir: "desc" }, { variants: counts }))).toEqual(["Q2", "Q1", "Q3"]);
  });

  it("sorts a language column by its colour, then its number", () => {
    expect(ids(sortItems(items, { key: "de", dir: "desc" }, { variants: counts }))).toEqual(["Q2", "Q1", "Q3"]);
    expect(ids(sortItems(items, { key: "de", dir: "asc" }, { variants: counts }))).toEqual(["Q3", "Q1", "Q2"]);
  });

  it("puts the rows with values elsewhere first where the column itself is empty", () => {
    // fr: Q2 has its one value; of the empty rest, Q1 (values in de) before Q3 (none) despite
    // Q3's larger number.
    expect(ids(sortItems(items, { key: "fr", dir: "desc" }, { variants: counts }))).toEqual(["Q2", "Q1", "Q3"]);
    expect(ids(sortItems(items, { key: "it", dir: "desc" }, { variants: counts }))).toEqual(["Q2", "Q1", "Q3"]);
    expect(ids(sortItems(items, { key: "it", dir: "asc" }, { variants: counts }))).toEqual(["Q3", "Q1", "Q2"]);
  });
});
