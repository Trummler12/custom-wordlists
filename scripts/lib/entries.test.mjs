import { describe, expect, it } from "vitest";
import { capitalize } from "./entries.mjs";

describe("capitalize", () => {
  it("capitalizes in the name's own language where an i has a dot", () => {
    expect(capitalize("iyot", "tr")).toBe("İyot");
    expect(capitalize("iyot", "en")).toBe("Iyot");
  });
  it("keeps the accent of a Greek capital initial", () => {
    expect(capitalize("άργυρος", "el")).toBe("Άργυρος");
  });
  it("takes a first character outside the basic plane whole", () => {
    expect(capitalize("𐐨x")).toBe("𐐀x");
  });
});
