import { describe, expect, it } from "vitest";
import { typable } from "./skribbl";

describe("typable", () => {
  it("swaps click letters and modifier apostrophes for their ASCII stand-ins", () => {
    expect(typable("ǃKung")).toBe("!Kung");
    expect(typable("Juǀʼhoansi")).toBe("Ju|'hoansi");
    expect(typable("Nǁng")).toBe("N||ng");
    expect(typable("ʻAreʻare")).toBe("'Are'are");
  });
  it("leaves ǂ and every other letter alone", () => {
    expect(typable("ǂKxʼauǁʼein")).toBe("ǂKx'au||'ein");
    expect(typable("Köln")).toBe("Köln");
  });
});
