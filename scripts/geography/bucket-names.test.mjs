import { describe, expect, it } from "vitest";
import { bucketLangWiki, bucketWiki } from "./bucket-names.mjs";

describe("bucketLangWiki", () => {
  it("takes the current official name, the ended ones as old, latest first", () => {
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
      others: ["Burma"],
    });
  });
  it("lets a preferred value win within its language only, the normal ones going to others", () => {
    const terms = [
      { name: "United States", pref: true, short: [{ outranked: true }] },
      { name: "the United States of America", official: [{ preferred: true }] },
      { name: "United States of America", official: [{ outranked: true }] },
      { name: "USA", short: [{ preferred: true }] },
    ];
    expect(bucketLangWiki(terms, new Set(["USA"]))).toEqual({
      pref: "United States",
      short: "USA",
      official: "the United States of America",
      others: ["United States of America"],
    });
    // A preferred value in another language (the native one) leaves this one's normal value the form.
    expect(bucketLangWiki([{ name: "Germany", pref: true }, { name: "Federal Republic of Germany", official: [{ outranked: true }] }])).toEqual({
      pref: "Germany",
      official: "Federal Republic of Germany",
    });
  });
  it("chooses among several: official the shortest still longer than pref, short the longest still shorter", () => {
    const terms = [
      { name: "английский язык", pref: true },
      { name: "англ.", short: true },
      { name: "английский", short: true },
    ];
    expect(bucketLangWiki(terms)).toEqual({ pref: "английский язык", short: "английский", others: ["англ."] });
  });
  it("keeps the label as the short name where it is one, and never takes a case variant", () => {
    expect(bucketLangWiki([{ name: "Bangkok", pref: true, short: true }, { name: "BKK", short: true }], new Set(["BKK"]))).toEqual({
      pref: "Bangkok",
      others: ["BKK"],
    });
    expect(bucketLangWiki([{ name: "Persian", pref: true }, { name: "persian", short: true }])).toEqual({ pref: "Persian", others: ["persian"] });
  });
  it("falls back to a shorter article title only where the language has no short name", () => {
    expect(bucketLangWiki([{ name: "Republik Abchasien", pref: true }, { name: "Abchasien", title: true }])).toEqual({
      pref: "Republik Abchasien",
      short: "Abchasien",
    });
    expect(bucketLangWiki([{ name: "Victoria", pref: true }, { name: "Victoria (Seychelles)", title: true }])).toBe("Victoria");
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
  it("names a dissolved item by its last official name", () => {
    const names = {
      en: [
        { name: "Yugoslavia", pref: true },
        { name: "Federal Republic of Yugoslavia", official: [{ end: "2003-02-04" }] },
        { name: "Socialist Federal Republic of Yugoslavia", official: [{ end: "1992-04-27" }] },
      ],
    };
    expect(bucketWiki(names).en).toEqual({
      pref: "Yugoslavia",
      official: "Federal Republic of Yugoslavia",
      old: "Socialist Federal Republic of Yugoslavia",
    });
  });
});
