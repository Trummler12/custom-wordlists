import { describe, expect, it } from "vitest";
import { bucketLangWiki, bucketWiki, namesOf } from "./bucket-names.mjs";

describe("bucketLangWiki", () => {
  it("sorts current and ended names into their forms, the latest ended first", () => {
    const terms = [
      { name: "Myanmar", pref: true },
      { name: "Republic of the Union of Myanmar", official: true },
      { name: "Union of Myanmar", official: [{ end: "2010-10-20" }] },
      { name: "Union of Burma", official: [{ end: "1974-01-03" }] },
      { name: "Burma", short: [{ end: "1989-06-17" }] },
    ];
    expect(bucketLangWiki(terms)).toEqual({
      pref: "Myanmar",
      official: "Republic of the Union of Myanmar",
      old: ["Union of Myanmar", "Union of Burma"],
      shold: "Burma",
    });
  });
  it("keeps every value with its rank, preferred first, deprecated last", () => {
    const terms = [
      { name: "United States", pref: true, short: true },
      { name: "the United States of America", official: [{ rank: "+" }] },
      { name: "United States of America", official: true },
      { name: "USA", short: [{ rank: "+" }] },
      { name: "Columbia", short: [{ rank: "-" }] },
    ];
    expect(bucketLangWiki(terms, new Set(["USA"]))).toEqual({
      pref: "United States",
      short: [{ "+": "USA" }, "United States", { "-": "Columbia" }],
      official: [{ "+": "the United States of America" }, "United States of America"],
    });
  });
  it("keeps a value equal to the label, and both spellings across forms", () => {
    expect(bucketLangWiki([{ name: "Bangkok", pref: true, short: true }, { name: "BKK", short: true }], new Set(["BKK"]))).toEqual({
      pref: "Bangkok",
      short: ["Bangkok", "BKK"],
    });
    expect(bucketLangWiki([{ name: "Persian", pref: true }, { name: "persian", short: true }])).toEqual({ pref: "Persian", short: "persian" });
  });
  it("keeps one spelling within a form: the higher rank, then the label's", () => {
    expect(bucketLangWiki([{ name: "Persia", pref: true }, { name: "persia", official: [{ rank: "+" }] }, { name: "Persia", official: true }])).toEqual({
      pref: "Persia",
      official: { "+": "persia" },
    });
    expect(bucketLangWiki([{ name: "Persia", pref: true }, { name: "persia", official: true }, { name: "Persia", official: true }])).toEqual({
      pref: "Persia",
      official: "Persia",
    });
  });
  it("falls back to a shorter article title only where the language has no short name", () => {
    expect(bucketLangWiki([{ name: "Republik Abchasien", pref: true }, { name: "Abchasien", title: true }])).toEqual({
      pref: "Republik Abchasien",
      short: "Abchasien",
    });
    expect(bucketLangWiki([{ name: "Victoria", pref: true }, { name: "Victoria (Seychelles)", title: true }])).toBe("Victoria");
    expect(bucketLangWiki([{ name: "Abchasien", pref: true }, { name: "Abchasien (Land)", title: true }, { name: "Republik Abchasien", title: true }])).toEqual({
      pref: "Abchasien",
      others: ["Republik Abchasien"],
    });
  });
  it("gives no stand-in label where there is none", () => {
    expect(bucketLangWiki([{ name: "Fyrstedømmet Liechtenstein", official: true }])).toEqual({ official: "Fyrstedømmet Liechtenstein" });
  });
});

describe("bucketWiki", () => {
  it("reads a labelled source first down the language chain", () => {
    const names = {
      no: [{ name: "Fyrstedømmet Liechtenstein", official: true }, { name: "Liechtenstein", title: true }],
      nb: [{ name: "Liechtenstein", pref: true }],
    };
    expect(bucketWiki(names).no).toBe("Liechtenstein");
  });
  it("names a dissolved item by its last official and short names", () => {
    const names = {
      en: [
        { name: "Yugoslavia", pref: true, short: [{ end: "2003-02-04" }] },
        { name: "Federal Republic of Yugoslavia", official: [{ end: "2003-02-04" }] },
        { name: "Socialist Federal Republic of Yugoslavia", official: [{ end: "1992-04-27" }] },
        { name: "SFRY", short: [{ end: "1992-04-27" }] },
      ],
    };
    expect(bucketWiki(names, new Set(["SFRY"])).en).toEqual({
      pref: "Yugoslavia",
      short: "Yugoslavia",
      official: "Federal Republic of Yugoslavia",
      old: "Socialist Federal Republic of Yugoslavia",
      shold: "SFRY",
    });
  });
  it("keeps an existing item's ended names old, however none is current", () => {
    const names = { nl: [{ name: "Jakarta", pref: true }, { name: "Batavia", official: [{ start: "1619-01-01", end: "1949-01-01" }] }] };
    expect(bucketWiki(names, undefined, { exists: true }).nl).toEqual({ pref: "Jakarta", old: "Batavia" });
    expect(bucketWiki(names).nl).toEqual({ pref: "Jakarta", official: "Batavia" });
  });
});

describe("namesOf", () => {
  it("unwraps the rank marks and leaves the deprecated values out", () => {
    expect(namesOf([{ "+": "USA" }, "United States", { "-": "Columbia" }])).toEqual(["USA", "United States"]);
    expect(namesOf("Burma")).toEqual(["Burma"]);
    expect(namesOf(undefined)).toEqual([]);
  });
});
