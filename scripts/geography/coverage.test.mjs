import { describe, expect, it } from "vitest";
import { variantData } from "./coverage.mjs";

describe("variantData", () => {
  it("writes each language's form values with rank and dates, and lists the forms found", () => {
    const dump = {
      Q836: {
        names: {
          en: [
            { name: "Myanmar", pref: true },
            { name: "Republic of the Union of Myanmar", official: [{ rank: "+" }] },
            { name: "Union of Burma", official: [{ start: "1948-01-04", end: "1974-01-03" }] },
          ],
          de: [{ name: "Republik Abchasien", pref: true }, { name: "Abchasien", title: true }],
        },
      },
    };
    const { meta, items } = variantData("countries", dump, ["en", "de"], {});
    expect(meta).toEqual({ topic: "countries", forms: ["official", "short", "old"] });
    expect(items).toEqual([
      {
        qid: "Q836",
        v: {
          en: { official: [{ n: "Republic of the Union of Myanmar", r: "+" }], old: [{ n: "Union of Burma", s: "1948-01-04", e: "1974-01-03" }] },
          de: { short: [{ n: "Abchasien", t: 1 }] },
        },
      },
    ]);
  });

  it("puts a form every language shares under one key", () => {
    const dump = { Q10476: { names: {}, official: { la: [{ name: "Gemini", official: true }] } } };
    expect(variantData("western-constellations", dump, ["en"], { shared: "la" })).toEqual({
      meta: { topic: "western-constellations", forms: ["official"], shared: "la" },
      items: [{ qid: "Q10476", v: { "*": { official: ["Gemini"] } } }],
    });
  });
});
