import { it, expect } from "vitest";
import {
  countries,
  languageCodes,
  languageName,
  detectRegion,
  defaultLanguage,
  isRTL,
  isCountry,
} from "@/lib/region";
import { GET } from "@/app/api/region/route";
it("assigns a selectable language to each region", () => {
  expect(countries.length).toBe(250);
  expect(new Set(countries.map((c) => c.code)).size).toBe(250);
  for (const { code } of countries)
    expect(languageCodes).toContain(defaultLanguage(code));
  for (const code of languageCodes) expect(languageName(code)).toBeTruthy();
  expect(defaultLanguage("GLOBAL")).toBe("en");
  expect(isCountry("constructor")).toBe(false);
  expect(defaultLanguage("IN")).toBe("hi");
  expect(defaultLanguage("DE")).toBe("de");
  expect(defaultLanguage("AE")).toBe("ar");
});
it("uses country defaults with multilingual preferences", () => {
  expect(detectRegion("fr", "en-US")).toEqual({
    country: "FR",
    language: "fr",
  });
  expect(detectRegion("CA", "fr-CA").language).toBe("fr");
  expect(detectRegion("IN", "en-IN").language).toBe("en");
  expect(detectRegion("IN", "ta-IN").language).toBe("ta");
  expect(detectRegion("SA", "en-GB").language).toBe("ar");
  expect(detectRegion("CH", "it-CH").language).toBe("it");
  expect(detectRegion("HK", "zh-Hant").language).toBe("zh-TW");
  expect(detectRegion("", "pt-BR")).toEqual({ country: "BR", language: "pt" });
  expect(detectRegion("", "ja")).toEqual({ country: "GLOBAL", language: "ja" });
  expect(detectRegion("XX", "invalid_locale")).toEqual({
    country: "GLOBAL",
    language: "en",
  });
  for (const lang of ["ar", "iw", "ur", "fa", "ps"])
    expect(isRTL(lang)).toBe(true);
  expect(isRTL("en")).toBe(false);
});
it("returns only an uncached country code", async () => {
  const response = GET(
    new Request("https://onespace.onepws.com/api/region", {
      headers: { "x-vercel-ip-country": "IT", "x-forwarded-for": "192.0.2.1" },
    }),
  );
  expect(await response.json()).toEqual({ country: "IT" });
  expect(response.headers.get("Cache-Control")).toContain("no-store");
});
