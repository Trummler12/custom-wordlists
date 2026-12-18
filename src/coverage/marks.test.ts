import { describe, expect, it } from "vitest";
import { drawingOf, hasMarks, shapesOf } from "./marks";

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
    expect(plain).toMatchObject({ corners: [], notches: [] });
    expect(drawingOf(cell, false, true)).toMatchObject({ bottom: { fill: "title", half: true }, notches: ["script"] });
    expect(hasMarks({ k: ["dup"] }, false)).toBe(false);
    expect(hasMarks({ k: ["dup"] }, true)).toBe(true);
  });
  it("makes the mul corner large and red on \"?\", and keeps it on \"~\" without the box", () => {
    expect(drawingOf({ s: "?", k: ["muln"] }, false, false).corners).toEqual([{ at: "tr", size: "large", fill: "out" }]);
    expect(drawingOf({ s: "~", k: ["muln"] }, false, false).corners).toEqual([{ at: "tr", size: "small", fill: "suggest" }]);
  });
  it("gives \"~\" whose page spells mul otherwise a yellow-green corner, not a yellow tile", () => {
    const d = drawingOf({ s: "~", k: ["sd"] }, false, false);
    expect(d.tiles).toEqual([]);
    expect(d.corners).toEqual([{ at: "tr", size: "small", fill: "mul" }]);
    expect(drawingOf({ k: ["sd"] }, false, false).tiles).toEqual(["spDia"]);
  });
  it("draws a label's redirect as a cosmetic blue corner, nested inside the forms' one", () => {
    expect(hasMarks({ k: ["rd"] }, false)).toBe(false);
    expect(drawingOf({ k: ["rd"] }, false, true).corners).toEqual([{ at: "br", size: "small", fill: "redirect" }]);
    expect(drawingOf({ k: ["less", "rd"] }, false, true).corners.at(-1)).toEqual({ at: "br", size: "tiny", fill: "redirect" });
  });
  it("edges the stray-space hole magenta for an alias and yellow for the title, inside the hole's corner", () => {
    expect(drawingOf({ k: ["inv"] }, false, true).corners).toEqual([{ at: "tl", size: "small", fill: "hole" }]);
    expect(drawingOf({ k: ["inva", "invt"] }, false, true).corners).toEqual([
      { at: "tl", size: "small", fill: "alias" },
      { at: "tl", size: "rim", fill: "title" },
      { at: "tl", size: "inner", fill: "hole" },
    ]);
  });
  it("draws the alias cases: a magenta corner top left, a square top right, a corner between the forms' two", () => {
    expect(drawingOf({ k: ["alc"] }, false, true).corners).toEqual([{ at: "tl", size: "sub", fill: "alias" }]);
    expect(drawingOf({ k: ["alb"] }, false, true).square).toBe(true);
    expect(drawingOf({ k: ["al", "alx", "rd"] }, false, true).corners).toEqual([
      { at: "br", size: "large", fill: "title" },
      { at: "br", size: "small", fill: "alias" },
      { at: "br", size: "sub", fill: "alias" },
      { at: "br", size: "tiny", fill: "redirect" },
    ]);
    expect(drawingOf({ k: ["alt"] }, false, true).corners).toEqual([
      { at: "br", size: "small", fill: "alias" },
      { at: "br", size: "sub", fill: "title" },
    ]);
  });
  it("splits the alias notch: edge to edge for another script, the narrow one for look-alikes", () => {
    expect(drawingOf({ k: ["als", "alk"] }, false, true).notches).toEqual(["script", "look"]);
  });
  it("flips the abbreviation's corner where the title abbreviates the label, and shrinks an intentional redirect", () => {
    expect(drawingOf({ k: ["abt"] }, false, true).corners).toEqual([
      { at: "br", size: "large", fill: "title" },
      { at: "br", size: "sub", fill: "form", flip: true },
    ]);
    expect(drawingOf({ k: ["rdi"] }, false, true).corners).toEqual([{ at: "br", size: "sub", fill: "redirect" }]);
    expect(drawingOf({ k: ["less", "rdi"] }, false, true).corners.at(-1)).toEqual({ at: "br", size: "mini", fill: "redirect" });
  });
  it("puts the title's other forms bottom right, with the alias or abbreviation sub-corner", () => {
    expect(drawingOf({ k: ["less", "al"] }, false, false).corners).toEqual([
      { at: "br", size: "large", fill: "title" },
      { at: "br", size: "sub", fill: "alias" },
    ]);
    expect(drawingOf({ k: ["ab"] }, false, false).corners[1]).toEqual({ at: "br", size: "sub", fill: "form" });
  });
});

describe("shapesOf", () => {
  it("paints bands first, then corners (a flipped one with its right angle inside), the notch, the frame", () => {
    const shapes = shapesOf(drawingOf({ k: ["br", "abt", "als", "dup"] }, false, true));
    expect(shapes.map((s) => s.kind + ":" + (s.kind === "poly" ? s.points : s.edge))).toEqual([
      "rect:none",
      "poly:100,100 30,100 100,30",
      "poly:65,65 65,100 100,65",
      "poly:100,0 100,100 66.67,50",
      "poly:100,25 100,75 66.67,50",
      "rect:dashed",
    ]);
  });
});
