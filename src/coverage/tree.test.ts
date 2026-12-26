import { describe, expect, it } from "vitest";
import type { TopicSummary } from "../lib/types";
import { categoryName, coverageTree, pageName, pagesOf, pathTo } from "./tree";

const wd = "Wikidata";
const topic = (id: string, category: string, file: string, title: TopicSummary["title"], dataOrigin?: string): TopicSummary =>
  ({ id, category, path: `${category}/${file}`, title, ...(dataOrigin ? { dataOrigin } : {}) }) as TopicSummary;

const topics = [
  topic("western-constellations", "science/astronomy/constellations", "western-constellations.json", { short: { en: "Western" }, long: { en: "Western Constellations" } }, wd),
  topic("languages", "geography/human", "languages.json", { en: "Languages" }, wd),
  topic("africa-countries", "geography/human/africa", "countries.json", { en: "Countries" }, wd),
  topic("asia-countries", "geography/human/asia", "countries.json", { en: "Countries" }, wd),
  topic("south-park", "animation/south-park", "characters.json", { en: "Characters" }),
];
const pages = ["countries", "languages", "western-constellations"];

describe("coverageTree", () => {
  const root = coverageTree(topics, pages);

  it("keeps only the categories that hold a page, in the manifest's order", () => {
    expect(root.children.map((c) => c.path)).toEqual(["science", "geography"]);
  });
  it("hangs a page fed by several topics where they all meet", () => {
    expect(pathTo(root, "countries").map((c) => c.path)).toEqual(["geography", "geography/human"]);
    expect(pathTo(root, "western-constellations").map((c) => c.name)).toEqual(["science", "astronomy", "constellations"]);
  });
  it("lists a node's pages in the tree's order", () => {
    expect(pagesOf(root)).toEqual(["western-constellations", "languages", "countries"]);
    expect(pagesOf(root.children[1])).toEqual(["languages", "countries"]);
  });
  it("names a page by its long title and a category by its own or its folder's name", () => {
    const western = pathTo(root, "western-constellations").at(-1)!.topics[0];
    expect(pageName(western, "en")).toBe("Western Constellations");
    expect(categoryName(root.children[0], { science: { title: { en: "Science", de: "Wissenschaft" } } }, "de")).toBe("Wissenschaft");
    expect(categoryName(root.children[1], {}, "en")).toBe("Geography");
  });
});
