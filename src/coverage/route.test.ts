import { describe, expect, it } from "vitest";
import { coverageTopicOf, dropPrefix, resolveRoute, restoreFromQuery, segmentsToRoute, stripBase } from "./route";

describe("stripBase", () => {
  it("drops the deploy base and empty segments", () => {
    expect(stripBase("/custom-wordlists/countries/de", "/custom-wordlists/")).toEqual(["countries", "de"]);
  });
  it("handles the root base used in dev", () => {
    expect(stripBase("/countries/de/en", "/")).toEqual(["countries", "de", "en"]);
  });
  it("drops the coverage.html filename", () => {
    expect(stripBase("/custom-wordlists/coverage.html", "/custom-wordlists/")).toEqual([]);
  });
});

describe("restoreFromQuery", () => {
  it("decodes a ?/ packed path", () => {
    expect(restoreFromQuery("?/countries/de")).toEqual(["countries", "de"]);
  });
  it("stops at the first & and percent-decodes", () => {
    expect(restoreFromQuery("?/languages/zh-Hans&foo=bar")).toEqual(["languages", "zh-Hans"]);
  });
  it("is null without the ?/ marker", () => {
    expect(restoreFromQuery("?lang=de")).toBeNull();
    expect(restoreFromQuery("")).toBeNull();
  });
});

describe("dropPrefix", () => {
  it("drops a leading coverage/ prefix", () => {
    expect(dropPrefix(["coverage", "countries", "de"])).toEqual(["countries", "de"]);
  });
  it("leaves prefix-less segments untouched", () => {
    expect(dropPrefix(["countries", "de"])).toEqual(["countries", "de"]);
  });
});

describe("segmentsToRoute", () => {
  it("keeps a known topic and its languages", () => {
    expect(segmentsToRoute(["capitals", "fr", "en"])).toEqual({ topic: "capitals", lang: "fr", uiLang: "en" });
  });
  it("nulls an unknown topic", () => {
    expect(segmentsToRoute(["banana", "de"])).toEqual({ topic: null, lang: "de", uiLang: null });
  });
  it("returns an empty route for no segments", () => {
    expect(segmentsToRoute([])).toEqual({ topic: null, lang: null, uiLang: null });
  });
  it("reads the case count page in place of a topic, keeping the languages after it", () => {
    expect(segmentsToRoute(["cases"])).toEqual({ topic: null, lang: null, uiLang: null, cases: true });
    expect(segmentsToRoute(["cases", "de", "en"])).toEqual({ topic: null, lang: "de", uiLang: "en", cases: true });
  });
});

describe("coverageTopicOf", () => {
  const wd = "Wikidata";
  it("matches the 1:1 topics by their file", () => {
    expect(coverageTopicOf({ id: "languages", path: "geography/human/languages.json", dataOrigin: wd })).toBe("languages");
    expect(
      coverageTopicOf({
        id: "continents",
        path: "geography/physical/continents.json",
        dataOrigin: ["Wikidata", "Wikipedia", "Bird (2003)"],
      }),
    ).toBe("continents");
  });
  it("matches the per-continent leaves by their file", () => {
    expect(coverageTopicOf({ id: "africa-countries", path: "geography/human/africa/countries.json", dataOrigin: wd })).toBe(
      "countries",
    );
    expect(
      coverageTopicOf({ id: "north-america-capitals", path: "geography/human/north-america/capitals.json", dataOrigin: wd }),
    ).toBe("capitals");
  });
  it("matches a synthesized merge topic (no file) by its id", () => {
    expect(coverageTopicOf({ id: "geography-human-countries", path: "", dataOrigin: wd })).toBe("countries");
    expect(coverageTopicOf({ id: "geography-human-capitals", path: "", dataOrigin: wd })).toBe("capitals");
  });
  it("is null for a topic whose names don't come from Wikidata", () => {
    expect(coverageTopicOf({ id: "africa-countries", path: "geography/human/africa/countries.json" })).toBeNull();
    expect(coverageTopicOf({ id: "items", path: "gaming/pokemon/items.json", dataOrigin: "PokéAPI" })).toBeNull();
  });
  it("matches a single topic outside geography", () => {
    expect(coverageTopicOf({ id: "elements", path: "science/chemistry/elements.json", dataOrigin: wd })).toBe("elements");
  });
  it("keeps a hyphenated page name whole", () => {
    const path = "science/astronomy/constellations/chinese-constellations.json";
    expect(coverageTopicOf({ id: "chinese-constellations", path, dataOrigin: wd })).toBe("chinese-constellations");
  });
  it("is null for a Wikidata topic with no coverage page", () => {
    expect(coverageTopicOf({ id: "athletes", path: "sports/olympia/athletes.json", dataOrigin: wd })).toBeNull();
  });
});

describe("resolveRoute", () => {
  it("reads a clean prefixed pathname", () => {
    expect(resolveRoute("/custom-wordlists/coverage/languages/ja", "", "/custom-wordlists/")).toEqual({
      topic: "languages",
      lang: "ja",
      uiLang: null,
    });
  });
  it("reads the dev root base", () => {
    expect(resolveRoute("/coverage/capitals/fr", "", "/")).toEqual({ topic: "capitals", lang: "fr", uiLang: null });
  });
  it("prefers a ?/ restore query (carrying the coverage/ prefix) over the pathname", () => {
    expect(resolveRoute("/custom-wordlists/coverage.html", "?/coverage/countries/de/en", "/custom-wordlists/")).toEqual({
      topic: "countries",
      lang: "de",
      uiLang: "en",
    });
  });
});
