import { describe, expect, it } from "vitest";
import { matchLanguage } from "./messages";

describe("matchLanguage", () => {
  it("takes the first language the app speaks, whatever its region", () => {
    expect(matchLanguage(["es-AR", "en-US"])).toBe("es");
    expect(matchLanguage(["fr-FR", "ES", "en"])).toBe("es");
    expect(matchLanguage(["en-GB", "es"])).toBe("en");
  });

  it("falls back to English", () => {
    expect(matchLanguage(["pt-BR", "fr"])).toBe("en");
    expect(matchLanguage([])).toBe("en");
  });
});
