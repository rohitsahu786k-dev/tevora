import { describe, expect, it } from "vitest";
import {
  CONSENT_COOKIE,
  CONSENT_MAX_AGE_SECONDS,
  CONSENT_VERSION,
  applyPrivacySignals,
  buildConsentCookie,
  createConsent,
  parseConsent,
  readCookie,
  serializeConsent,
} from "@/lib/consent/consent";

const now = Date.UTC(2026, 0, 1);
const accepted = createConsent(
  { analytics: true, marketing: false },
  "custom",
  now,
);

describe("cookie consent", () => {
  it("round-trips a saved choice", () => {
    expect(parseConsent(serializeConsent(accepted), now + 1000)).toEqual(
      accepted,
    );
  });

  it("treats missing or malformed values as undecided", () => {
    for (const raw of [
      null,
      undefined,
      "",
      "%E0%A4%A",
      "not-json",
      encodeURIComponent("null"),
      encodeURIComponent('"text"'),
      encodeURIComponent(JSON.stringify({ ...accepted, analytics: "yes" })),
      encodeURIComponent(JSON.stringify({ ...accepted, source: "other" })),
      encodeURIComponent(JSON.stringify({ ...accepted, timestamp: "now" })),
    ])
      expect(parseConsent(raw, now)).toBeNull();
  });

  it("asks again when the consent version changes", () => {
    const stale = { ...accepted, version: CONSENT_VERSION + 1 };
    expect(parseConsent(serializeConsent(stale), now)).toBeNull();
  });

  it("asks again after the choice expires or has a future timestamp", () => {
    const raw = serializeConsent(accepted);
    expect(
      parseConsent(raw, now + (CONSENT_MAX_AGE_SECONDS - 1) * 1000),
    ).not.toBeNull();
    expect(
      parseConsent(raw, now + (CONSENT_MAX_AGE_SECONDS + 1) * 1000),
    ).toBeNull();
    expect(parseConsent(raw, now - 10 * 60_000)).toBeNull();
  });

  it("reads the consent cookie from a cookie header", () => {
    const value = serializeConsent(accepted);
    const header = `a=1; ${CONSENT_COOKIE}=${value}; b=2`;
    expect(readCookie(header, CONSENT_COOKIE)).toBe(value);
    expect(readCookie("a=1; b=2", CONSENT_COOKIE)).toBeNull();
    expect(readCookie(`x${CONSENT_COOKIE}=1`, CONSENT_COOKIE)).toBeNull();
  });

  it("builds a first-party, scoped cookie with a limited lifetime", () => {
    const secure = buildConsentCookie(accepted, true);
    expect(secure).toContain(`${CONSENT_COOKIE}=`);
    expect(secure).toContain("Path=/");
    expect(secure).toContain(`Max-Age=${CONSENT_MAX_AGE_SECONDS}`);
    expect(secure).toContain("SameSite=Lax");
    expect(secure).toContain("Secure");
    expect(buildConsentCookie(accepted, false)).not.toContain("Secure");
    // The value must not contain characters that would end the cookie early.
    expect(secure.split("; ")[0]).not.toMatch(/[;,\s]/);
  });

  it("keeps marketing off when Global Privacy Control is present", () => {
    const all = { analytics: true, marketing: true };
    expect(applyPrivacySignals(all, { globalPrivacyControl: true })).toEqual({
      analytics: true,
      marketing: false,
    });
    expect(applyPrivacySignals(all, { globalPrivacyControl: false })).toEqual(
      all,
    );
  });
});
