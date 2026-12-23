// Country codes are the two-letter values returned by Vercel. English is the
// default for international markets without a supported local translation.
const markets: Record<string, string> = {
  en: "AG AI AS AU BB BM BS BW BZ CA CC CK CX DM ER FJ FK FM GB GD GG GH GI GM GS GU GY HM IE IM IO JE JM KE KI KN KY LC LR LS MH MP MS MT MU MV NA NF NG NR NU NZ PG PN PW RW SB SC SG SH SL SS SX SZ TC TK TO TT TV UG UM US VC VG VI VU WS ZA ZM ZW AQ TF BT TM",
  fr: "BF BI BJ BL CD CF CG CI CM DJ FR GA GF GN GP HT MC MF MG ML MQ NC NE PF PM RE SN TD TG WF YT",
  es: "AR BO CL CO CR CU DO EC ES GQ GT HN MX NI PA PE PY PR SV UY VE",
  ar: "AE BH DZ EG EH IQ JO KM KW LB LY MA MR OM PS QA SA SD SO SY TN YE",
  de: "AT CH DE LI",
  pt: "AO BR CV GW MZ PT ST TL",
  ru: "RU",
  zh: "CN",
  "zh-TW": "HK MO TW",
  nl: "AW BE BQ CW NL SR",
  it: "IT SM VA",
  sv: "AX SE",
  no: "NO SJ BV",
  lb: "LU",
  da: "DK FO GL",
  fi: "FI",
  is: "IS",
  cs: "CZ",
  sk: "SK",
  pl: "PL",
  sl: "SI",
  sr: "ME RS",
  hr: "HR",
  bs: "BA",
  bg: "BG",
  mk: "MK",
  sq: "AL XK",
  ro: "MD RO",
  hu: "HU",
  el: "CY GR",
  tr: "TR",
  uk: "UA",
  be: "BY",
  et: "EE",
  lv: "LV",
  lt: "LT",
  ca: "AD",
  hy: "AM",
  ka: "GE",
  az: "AZ",
  hi: "IN",
  bn: "BD",
  ne: "NP",
  si: "LK",
  fa: "IR AF",
  iw: "IL",
  kk: "KZ",
  ky: "KG",
  tg: "TJ",
  uz: "UZ",
  mn: "MN",
  ja: "JP",
  ko: "KR KP",
  vi: "VN",
  th: "TH",
  km: "KH",
  lo: "LA",
  my: "MM",
  id: "ID",
  ms: "BN MY",
  am: "ET",
  sw: "TZ",
  so: "SO",
  ny: "MW",
  ur: "PK",
  tl: "PH",
};
const languages: Record<string, string> = {};
for (const [lang, codes] of Object.entries(markets))
  for (const code of codes.split(" "))
    languages[code] = lang === "zh" ? "zh-CN" : lang;

const alternatives: Record<string, string[]> = {
  CA: ["fr"],
  BE: ["fr", "de"],
  CH: ["fr", "it"],
  IN: ["en", "bn", "ta", "te", "gu", "mr", "kn", "ml", "pa", "ur"],
  AE: ["en"],
  SG: ["zh-CN", "ms", "ta"],
  HK: ["en", "zh-CN"],
  MO: ["pt", "zh-CN"],
  LK: ["ta", "en"],
  PK: ["en"],
  PH: ["en"],
  ZA: ["af", "zu", "xh"],
  NZ: ["mi"],
  IL: ["ar"],
  US: ["es"],
  MY: ["en", "zh-CN"],
  KZ: ["ru"],
  FI: ["sv"],
  IE: ["ga"],
  KE: ["sw"],
  LU: ["fr", "de"],
  MT: ["mt"],
  PR: ["en"],
  ES: ["ca", "eu", "gl"],
  AF: ["ps"],
};

const regions = new Intl.DisplayNames("en", { type: "region" });
export const countries = Object.keys(languages)
  .map((code) => ({ code, name: regions.of(code) ?? code }))
  .sort((a, b) => a.name.localeCompare(b.name, "en"));
export const languageCodes = [
  ...new Set([
    ...Object.values(languages),
    ...Object.values(alternatives).flat(),
  ]),
].sort();
export const isCountry = (code: string) =>
  typeof code === "string" &&
  (code === "GLOBAL" || Object.hasOwn(languages, code));
export const isRTL = (lang: string) =>
  ["ar", "fa", "iw", "ps", "ur"].includes(lang);
export function defaultLanguage(country: string) {
  return isCountry(country) ? (languages[country] ?? "en") : "en";
}
export function detectRegion(country: string, browser: string) {
  let region = country.toUpperCase(),
    preferred = "";
  try {
    const locale = new Intl.Locale(browser);
    if (!isCountry(region)) region = locale.region ?? "";
    preferred =
      locale.language === "zh"
        ? locale.script === "Hant" ||
          ["HK", "TW", "MO"].includes(locale.region ?? "")
          ? "zh-TW"
          : "zh-CN"
        : locale.language === "he"
          ? "iw"
          : locale.language === "fil"
            ? "tl"
            : locale.language;
  } catch {
    /* A missing browser locale still permits country detection. */
  }
  if (!isCountry(region))
    return {
      country: "GLOBAL",
      language: languageCodes.includes(preferred) ? preferred : "en",
    };
  return {
    country: region,
    language: alternatives[region]?.includes(preferred)
      ? preferred
      : defaultLanguage(region),
  };
}
export function languageName(code: string) {
  const locale = code === "iw" ? "he" : code;
  return (
    new Intl.DisplayNames(locale, { type: "language" }).of(locale) ?? locale
  );
}
