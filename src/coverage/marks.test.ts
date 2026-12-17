import { describe, expect, it } from "vitest";
import { drawingOf, hasMarks } from "./marks";

describe("drawingOf", () => {
  it("fills by state, red for a missing cell", () => {
    expect(drawingOf(undefined, false, false).fill).toBe("in");
    expect(drawingOf(undefined, true, false).fill).toBe("out");
    expect(drawingOf({ s: "↪", t: "X" }, false, false).fill).toBe("redirect");
  });
  it("draws a bracket's third and a second name over the whole width", () => {
    expect(drawingOf({ k: ["br"] }, false, false).top).toEqual({ fill: "title", from: 2 / 3, to: 1 });
    expect(drawingOf({ k: ["br", "bra"] }, false, false).top?.fill).toBe("alias");
    expect(drawingOf({ k: ["two"] }, false, false).top).toEqual({ fill: "alias", from: 0, to: 1 });
  });
  it("turns a label in another script violet but for a green corner bottom right, and gives look-alikes the large corner", () => {
    const d = drawingOf({ k: ["scr"] }, false, false);
    expect(d.fill).toBe("foreign");
    expect(d.corners[0]).toEqual({ at: "br", size: "large", fill: "in" });
    expect(drawingOf({ k: ["look"] }, false, false).corners).toEqual([{ at: "tl", size: "large", fill: "foreign" }]);
  });
  it("hides the cosmetic marks unless asked, the en title's half band included", () => {
    const cell = { k: ["w", "en", "case", "als"] };
    const plain = drawingOf(cell, false, false);
    expect(plain.bottom).toBeUndefined();
    expect(plain).toMatchObject({ corners: [], notch: false });
    expect(drawingOf(cell, false, true)).toMatchObject({ bottom: { fill: "title", half: true }, notch: true });
    expect(hasMarks({ k: ["dup"] }, false)).toBe(false);
    expect(hasMarks({ k: ["dup"] }, true)).toBe(true);
  });
  it("makes the mul corner large and red on \"?\", and keeps it on \"~\" without the box", () => {
    expect(drawingOf({ s: "?", k: ["muln"] }, false, false).corners).toEqual([{ at: "tr", size: "large", fill: "out" }]);
    expect(drawingOf({ s: "~", k: ["muln"] }, false, false).corners).toEqual([{ at: "tr", size: "small", fill: "suggest" }]);
  });
  it("puts the title's other forms bottom right, with the alias or abbreviation sub-corner", () => {
    expect(drawingOf({ k: ["less", "al"] }, false, false).corners).toEqual([
      { at: "br", size: "large", fill: "title" },
      { at: "br", size: "sub", fill: "alias" },
    ]);
    expect(drawingOf({ k: ["ab"] }, false, false).corners[1]).toEqual({ at: "br", size: "sub", fill: "form" });
  });
});
