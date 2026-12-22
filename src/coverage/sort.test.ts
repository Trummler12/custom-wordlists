import { describe, expect, it } from "vitest";
import { firstDir, sortItems, type SortableItem } from "./sort";

const items: SortableItem[] = [
  { qid: "Q1", name: "Alpha", num: 100, miss: ["de"] }, // 1 gap
  { qid: "Q2", name: "Bravo", num: 300, miss: ["de", "fr", "it"] }, // 3 gaps, de missing
  { qid: "Q3", name: "Charlie", num: 200 }, // 0 gaps, de present
  { qid: "Q4", name: "Delta", num: 300, miss: ["fr"] }, // 1 gap, de present
];

const ids = (arr: SortableItem[]) => arr.map((i) => i.qid);

describe("firstDir", () => {
  it("is ascending for the name column, descending otherwise", () => {
    expect(firstDir("name")).toBe("asc");
    expect(firstDir("num")).toBe("desc");
    expect(firstDir("de")).toBe("desc");
  });
});

describe("sortItems", () => {
  it("default (null): fewest gaps, then largest number, then name", () => {
    // Q3 (0 gaps) first; then the 1-gap pair by number desc — Q4 (300) before Q1 (100); then Q2 (3).
    expect(ids(sortItems(items, { key: null, dir: "desc" }))).toEqual(["Q3", "Q4", "Q1", "Q2"]);
  });

  it("a language column puts its missing labels on top, fewest gaps first, and the fully covered last", () => {
    // de missing: Q1, Q2 (top), fewest gaps first => Q1 (1) then Q2 (3).
    // de present: Q3, Q4, most gaps first => Q4 (1) then Q3 (0), so the fully covered row ends the table.
    expect(ids(sortItems(items, { key: "de", dir: "desc" }))).toEqual(["Q1", "Q2", "Q4", "Q3"]);
  });

  it("a reversed language column mirrors that order", () => {
    expect(ids(sortItems(items, { key: "de", dir: "asc" }))).toEqual(["Q3", "Q4", "Q2", "Q1"]);
  });

  it("the numeric column, descending, breaks ties by name", () => {
    // 300: Q2 (Bravo) & Q4 (Delta) -> name asc => Q2, Q4; then 200 Q3; then 100 Q1.
    expect(ids(sortItems(items, { key: "num", dir: "desc" }))).toEqual(["Q2", "Q4", "Q3", "Q1"]);
  });

  it("the name column sorts alphabetically and reverses on toggle", () => {
    expect(ids(sortItems(items, { key: "name", dir: "asc" }))).toEqual(["Q1", "Q2", "Q3", "Q4"]);
    expect(ids(sortItems(items, { key: "name", dir: "desc" }))).toEqual(["Q4", "Q3", "Q2", "Q1"]);
  });

  it("does not crash on a nameless item (no label in any language)", () => {
    const withNameless: SortableItem[] = [...items, { qid: "Q9", num: 50, miss: ["de", "fr"] }];
    // The nameless row sorts as "" (top under name-asc) and never throws.
    expect(() => sortItems(withNameless, { key: "name", dir: "asc" })).not.toThrow();
    expect(ids(sortItems(withNameless, { key: "name", dir: "asc" }))[0]).toBe("Q9");
  });

  it("does not mutate the input", () => {
    const before = ids(items);
    sortItems(items, { key: "name", dir: "desc" });
    expect(ids(items)).toEqual(before);
  });
});

describe("sortItems with subcases", () => {
  // All four are clean labels ("✓") in de; the marks are subcases of "✓" in the legend's
  // order: case (cosmetic), spCase, abbr.
  const rows: SortableItem[] = [
    { qid: "Q1", name: "Alpha", c: { de: { k: ["ab"] } } },
    { qid: "Q2", name: "Bravo", c: { de: { k: ["sc", "ab"] } } },
    { qid: "Q3", name: "Charlie", c: { de: { k: ["case"] } } },
    { qid: "Q4", name: "Delta" },
  ];

  it("without the box, the number of marks breaks a state's tie", () => {
    expect(ids(sortItems(rows, { key: "de", dir: "desc" }))).toEqual(["Q2", "Q1", "Q3", "Q4"]);
  });

  it("groups a state's cells by their subcases in the legend's order, plain cells last", () => {
    const opts = { subcases: { cosmetic: true } };
    expect(ids(sortItems(rows, { key: "de", dir: "desc" }, opts))).toEqual(["Q3", "Q2", "Q1", "Q4"]);
    expect(ids(sortItems(rows, { key: "de", dir: "asc" }, opts))).toEqual(["Q4", "Q1", "Q2", "Q3"]);
  });

  it("leaves hidden cosmetic marks out of the subcase order", () => {
    expect(ids(sortItems(rows, { key: "de", dir: "desc" }, { subcases: { cosmetic: false } }))).toEqual(["Q2", "Q1", "Q3", "Q4"]);
  });

  it("keeps the state first", () => {
    const withGap = [...rows, { qid: "Q5", name: "Echo", miss: ["de"] }];
    expect(ids(sortItems(withGap, { key: "de", dir: "desc" }, { subcases: { cosmetic: true } }))[0]).toBe("Q5");
  });
});
