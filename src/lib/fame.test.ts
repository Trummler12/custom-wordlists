import { describe, expect, it } from "vitest";
import {
  depthFromKey,
  depthFromPointer,
  fameGroups,
  isFullDepth,
  nearestIndex,
  rulerTip,
  skipCollapsed,
  snapPositions,
  tierNoteAt,
  tierSizes,
} from "./fame";
import type { Group, LocalizedString } from "./types";

const tiered = (...sizes: number[]): Group => ({
  id: "g",
  title: "G",
  tiers: sizes.map((n, t) => Array.from({ length: n }, (_, i) => `t${t}-${i}`)),
});
const flat = (n: number): Group => ({
  id: "g",
  title: "G",
  words: Array.from({ length: n }, (_, i) => `w${i}`),
});

describe("fameGroups", () => {
  it("counts tiers, and reports a flat list as none", () => {
    expect(fameGroups(tiered(3, 4))).toBe(2);
    expect(fameGroups(flat(10))).toBe(0);
  });
});

describe("isFullDepth", () => {
  it("takes a depth past the last tier as full, as a longer tier order leaves it", () => {
    const g = tiered(3, 4);
    expect(isFullDepth(g, 1)).toBe(false);
    expect(isFullDepth(g, 2)).toBe(true);
    expect(isFullDepth(g, 3)).toBe(true);
  });
});

describe("tierSizes", () => {
  it("reads a flat list as one step holding everything", () => {
    expect(tierSizes(tiered(3, 4))).toEqual([3, 4]);
    expect(tierSizes(flat(10))).toEqual([10]);
  });
});

describe("snapPositions", () => {
  it("starts at 0 and ends at exactly 1", () => {
    for (const g of [tiered(1, 1), tiered(10, 20, 30), tiered(1, 999), flat(7)]) {
      const pos = snapPositions(g);
      expect(pos[0]).toBe(0);
      expect(pos.at(-1)).toBe(1);
    }
  });

  it("gives one position per tier boundary, both ends included", () => {
    expect(snapPositions(tiered(5, 5, 5))).toHaveLength(4);
    expect(snapPositions(flat(5))).toEqual([0, 1]);
  });

  it("increases strictly, so no two stops share a spot", () => {
    const pos = snapPositions(tiered(1, 1, 1, 200));
    for (let i = 1; i < pos.length; i++) expect(pos[i]).toBeGreaterThan(pos[i - 1]);
  });

  it("spaces stops by tier size, but never below the minimum gap", () => {
    // A huge tier next to a tiny one: the big one takes more travel, and the
    // small one still gets a reachable stop rather than being crushed to zero.
    const [, a, b] = snapPositions(tiered(1, 99));
    expect(b - a).toBeGreaterThan(a);
    expect(a).toBeGreaterThan(0.15);
  });

  it("all but touches the two stops around an interior empty tier", () => {
    // A list whose tier boundaries come from outside — a population, a year — can
    // have nothing in one band between two that do. Its stop stays, so a reader
    // sees one stop carries two condition steps, but the gap shrinks to near zero
    // so it claims none of the room a full tier would.
    const pos = snapPositions(tiered(5, 0, 5));
    expect(pos).toHaveLength(4);
    for (let i = 1; i < pos.length; i++) expect(pos[i]).toBeGreaterThan(pos[i - 1]);
    const emptyGap = pos[2] - pos[1];
    expect(emptyGap).toBeGreaterThan(0);
    expect(emptyGap).toBeLessThan(0.05);
  });

  it("collapses leading empty tiers onto the famous end", () => {
    // Oceania has no country over 100M: its top bands are empty. They pile onto 0,
    // so the first perceptible stop is the one that brings in real entries.
    const pos = snapPositions(tiered(0, 0, 5, 5));
    expect(pos).toHaveLength(5);
    expect(pos[0]).toBe(0);
    expect(pos[1]).toBe(0);
    expect(pos[2]).toBe(0);
    expect(pos[3]).toBeGreaterThan(0);
    expect(pos.at(-1)).toBe(1);
  });

  it("collapses trailing empty tiers onto the least-famous end", () => {
    const pos = snapPositions(tiered(5, 5, 0, 0));
    expect(pos).toHaveLength(5);
    expect(pos[2]).toBe(1);
    expect(pos[3]).toBe(1);
    expect(pos.at(-1)).toBe(1);
    expect(pos[1]).toBeLessThan(1);
  });

  it("survives a group whose tiers are all empty", () => {
    // Not a list anyone would write, but the sizes sum to zero and the spacing
    // maths divides by that sum.
    const pos = snapPositions(tiered(0, 0));
    expect(pos[0]).toBe(0);
    expect(pos.at(-1)).toBe(1);
  });

  it("survives a group with no tiers at all", () => {
    // Unreachable through the schema, which requires a tier — but the function
    // is in lib/, where the next caller won't know that.
    expect(snapPositions({ id: "g", title: "G", tiers: [] })).toEqual([0]);
  });
});

describe("nearestIndex", () => {
  const pos = [0, 0.25, 0.5, 1];

  it("snaps to the closest stop", () => {
    expect(nearestIndex(pos, 0)).toBe(0);
    expect(nearestIndex(pos, 0.26)).toBe(1);
    expect(nearestIndex(pos, 0.9)).toBe(3);
  });

  it("takes the lower stop when a position sits exactly between two", () => {
    expect(nearestIndex(pos, 0.375)).toBe(1);
  });
});

describe("depthFromPointer", () => {
  // A 108px track: INSET 8 on each side ⇒ span 92, so frac = (clientX - 8) / 92.
  const ev = (clientX: number) =>
    ({ clientX, currentTarget: { getBoundingClientRect: () => ({ left: 0, width: 108 }) } }) as unknown as PointerEvent;

  it("selects the last tier when dragged past the right end, though it is empty", () => {
    const g = tiered(3, 4, 0); // the empty last tier collapses onto the end
    expect(depthFromPointer(ev(200), g)).toBe(3); // frac > 1 ⇒ n = tiers.length ⇒ full
  });

  it("keeps the last non-empty tier when the pointer stops at the end", () => {
    const g = tiered(3, 4, 0);
    // at frac 1 the collapsed stops 2 and 3 tie; the low tie-break holds depth 2.
    expect(depthFromPointer(ev(100), g)).toBe(2);
  });

  it("is unchanged for a non-empty last tier: past the end and at the end both select all", () => {
    const g = tiered(3, 4);
    expect(depthFromPointer(ev(200), g)).toBe(2);
    expect(depthFromPointer(ev(100), g)).toBe(2);
  });

  it("snaps to the nearest boundary within the rail", () => {
    expect(depthFromPointer(ev(8), tiered(3, 4, 0))).toBe(0); // frac 0 ⇒ nothing selected
  });

  it("resolves a leading collapse (empty first tiers) to its inner edge from the rail", () => {
    const g = tiered(0, 0, 2, 0, 24); // t0,t1 empty ⇒ N0,N1,N2 all at pos 0
    // A pointer just right of the collapse lands on N2 (depth 2), not depth 0.
    expect(depthFromPointer(ev(12), g)).toBe(2);
  });

  it("deselects all only when dragged past the left end", () => {
    expect(depthFromPointer(ev(0), tiered(0, 0, 2, 0, 24))).toBe(0); // frac < 0
  });

  it("still deselects at the far left of a ruler with no empty first tier", () => {
    expect(depthFromPointer(ev(9), tiered(3, 4))).toBe(0); // pos[1] > 0 ⇒ no inner bump
  });
});

describe("depthFromKey", () => {
  const key = (k: string) => ({ key: k }) as KeyboardEvent;

  it("moves one step per arrow, in both spellings of each direction", () => {
    expect(depthFromKey(key("ArrowRight"), 2, 5)).toBe(3);
    expect(depthFromKey(key("ArrowUp"), 2, 5)).toBe(3);
    expect(depthFromKey(key("ArrowLeft"), 2, 5)).toBe(1);
    expect(depthFromKey(key("ArrowDown"), 2, 5)).toBe(1);
  });

  it("stops at both ends", () => {
    expect(depthFromKey(key("ArrowRight"), 5, 5)).toBe(5);
    expect(depthFromKey(key("ArrowLeft"), 0, 5)).toBe(0);
  });

  it("jumps to an end with Home and End", () => {
    expect(depthFromKey(key("Home"), 3, 5)).toBe(0);
    expect(depthFromKey(key("End"), 3, 5)).toBe(5);
  });

  it("returns null for anything else, so the caller leaves the event alone", () => {
    expect(depthFromKey(key("Tab"), 3, 5)).toBeNull();
    expect(depthFromKey(key("a"), 3, 5)).toBeNull();
  });
});

describe("skipCollapsed", () => {
  it("leaves a step alone when its stop is a pixel of its own", () => {
    const pos = [0, 0.3, 0.6, 1];
    expect(skipCollapsed(pos, 1, 2)).toBe(2);
    expect(skipCollapsed(pos, 2, 1)).toBe(1);
  });

  it("steps past leading stops collapsed onto 0, so an arrow moves the thumb", () => {
    // pos for tiered(0, 0, 5, 5): [0, 0, 0, x, 1]. From rest, one press should reach
    // the first stop with a pixel of its own, not the invisible duplicate at 0.
    const pos = snapPositions(tiered(0, 0, 5, 5));
    expect(skipCollapsed(pos, 0, 1)).toBe(3);
  });

  it("steps back past trailing stops collapsed onto 1", () => {
    // pos for tiered(5, 5, 0, 0): [0, x, 1, 1, 1] — depths 2, 3 and 4 share the far
    // pixel and the same visible entries, so one press back from the end lands on
    // depth 1, the first stop that actually moves the thumb and drops a real tier.
    const pos = snapPositions(tiered(5, 5, 0, 0));
    expect(skipCollapsed(pos, 4, 3)).toBe(1);
  });

  it("never leaves the range, so Home and End still reach the true ends", () => {
    const pos = snapPositions(tiered(0, 0, 5));
    expect(skipCollapsed(pos, 3, 0)).toBe(0);
    expect(skipCollapsed(pos, 0, 3)).toBe(3);
  });
});

describe("rulerTip", () => {
  // The fixtures use literal strings, so one resolver serves both the tooltip frame
  // (text/empty) and the conditions — production splits them into resolveProse / resolveCondition.
  const resolve = (s: LocalizedString) => (typeof s === "string" ? s : s.en);
  const g = (): Group => ({
    ...tiered(2, 3),
    tierConditions: ["100 million or more", "20 million or more"],
    rulerTooltip: {
      text: "Countries with {condition} inhabitants",
      empty: "Ranked by population.",
    },
  });

  it("is nothing for a list that declares none, so the caller can fall back", () => {
    expect(rulerTip(tiered(2, 3), 1, resolve, resolve, "Selected:")).toBeUndefined();
  });

  it("says what the list is ordered by at rest, with no prefix", () => {
    expect(rulerTip(g(), 0, resolve, resolve, "Selected:")).toBe("Ranked by population.");
  });

  it("prefixes the body and fills {condition} with the band just brought in", () => {
    expect(rulerTip(g(), 1, resolve, resolve, "Selected:")).toBe(
      "Selected: Countries with 100 million or more inhabitants",
    );
    expect(rulerTip(g(), 2, resolve, resolve, "Selected:")).toBe(
      "Selected: Countries with 20 million or more inhabitants",
    );
  });

  it("takes the prefix it is handed, so a mixed merge can say 'Mostly selected'", () => {
    expect(rulerTip(g(), 1, resolve, resolve, "Mostly selected:")).toBe(
      "Mostly selected: Countries with 100 million or more inhabitants",
    );
  });

  it("drops the token when there are no conditions to fill it", () => {
    const noConds: Group = {
      ...tiered(2, 3),
      rulerTooltip: { text: "{condition}", empty: "Ranked." },
    };
    expect(rulerTip(noConds, 1, resolve, resolve, "Selected:")).toBe("Selected: ");
  });

  it("clamps the primary to the last visible band rather than emptying the token", () => {
    // A capped group (two conditions) with a stored depth past them — the "< 1M"
    // case. Without the stored option, it still must not read an empty condition.
    expect(rulerTip(g(), 9, resolve, resolve, "Selected:")).toBe(
      "Selected: Countries with 20 million or more inhabitants",
    );
  });

  it("adds a parenthesised stored line naming the deeper setting the cap hides", () => {
    const full = [
      "100 million or more",
      "20 million or more",
      "5 million or more",
      "1 million or more",
      "100,000 or more",
    ];
    const stored = { conditions: full, wrap: (b: string) => `(Stored: ${b})` };
    expect(rulerTip(g(), 5, resolve, resolve, "Selected:", stored)).toBe(
      "Selected: Countries with 20 million or more inhabitants\n" +
        "(Stored: Countries with 100,000 or more inhabitants)",
    );
  });

  it("adds no stored line when the depth is within the visible tiers", () => {
    const stored = {
      conditions: ["100 million or more", "20 million or more"],
      wrap: (b: string) => `(Stored: ${b})`,
    };
    expect(rulerTip(g(), 2, resolve, resolve, "Selected:", stored)).toBe(
      "Selected: Countries with 20 million or more inhabitants",
    );
  });

  it("renders a condition's {br} second line as a newline", () => {
    // A tier that folds its caveat into the condition rather than a separate note.
    const g2: Group = {
      ...tiered(1, 3),
      tierConditions: ["Major plates{br}grouped by parent, not size"],
      rulerTooltip: { text: "{condition}", empty: "Ranked." },
    };
    expect(rulerTip(g2, 1, resolve, resolve, "Selected:")).toBe(
      "Selected: Major plates\ngrouped by parent, not size",
    );
  });
});

describe("tierNoteAt", () => {
  const g = (...notes: { fromTier: number; text: string }[]): Group => ({
    ...tiered(3, 4, 5, 6),
    tierNotes: notes,
  });

  it("says nothing until the ruler reaches the note", () => {
    const one = g({ fromTier: 3, text: "thin down here" });
    expect(tierNoteAt(one, 2)).toBeUndefined();
    expect(tierNoteAt(one, 3)?.text).toBe("thin down here");
    expect(tierNoteAt(one, 4)?.text).toBe("thin down here");
  });

  it("shows the deepest note that applies, not every one of them", () => {
    const two = g({ fromTier: 2, text: "second" }, { fromTier: 4, text: "fourth" });
    expect(tierNoteAt(two, 3)?.text).toBe("second");
    expect(tierNoteAt(two, 4)?.text).toBe("fourth");
  });

  it("is nothing for a list that declares none", () => {
    expect(tierNoteAt(tiered(3, 4), 2)).toBeUndefined();
    expect(tierNoteAt(flat(10), 1)).toBeUndefined();
  });
});
