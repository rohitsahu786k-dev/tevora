/**
 * Cookie-consent model. Pure functions only (no DOM access) so they can be unit
 * tested and reused on the server. Browser wiring lives in `./store.ts`.
 */

export const CONSENT_COOKIE = "onespace_consent";
/** Bump to ask every visitor again, for example after adding a new category. */
export const CONSENT_VERSION = 1;
/** Choices are re-requested after this period. */
export const CONSENT_MAX_AGE_DAYS = 180;
export const CONSENT_MAX_AGE_SECONDS = CONSENT_MAX_AGE_DAYS * 24 * 60 * 60;

/** Fired on `window` after the stored choice changes. */
export const CONSENT_CHANGE_EVENT = "onespace:consent-change";
/** Dispatch on `window` to reopen the preferences panel. */
export const CONSENT_OPEN_EVENT = "onespace:open-cookie-settings";

export const consentCategories = ["analytics", "marketing"] as const;
export type ConsentCategory = (typeof consentCategories)[number];
export type ConsentSource = "accept-all" | "reject-all" | "custom";

export interface ConsentState {
  version: number;
  /** Epoch milliseconds when the choice was made. */
  timestamp: number;
  analytics: boolean;
  marketing: boolean;
  source: ConsentSource;
}

export type ConsentChoices = Record<ConsentCategory, boolean>;

const sources: readonly ConsentSource[] = [
  "accept-all",
  "reject-all",
  "custom",
];

export function createConsent(
  choices: ConsentChoices,
  source: ConsentSource,
  now = Date.now(),
): ConsentState {
  return {
    version: CONSENT_VERSION,
    timestamp: now,
    analytics: choices.analytics,
    marketing: choices.marketing,
    source,
  };
}

export function serializeConsent(state: ConsentState): string {
  return encodeURIComponent(JSON.stringify(state));
}

/** Returns null for anything missing, malformed, outdated or expired. */
export function parseConsent(
  raw: string | null | undefined,
  now = Date.now(),
): ConsentState | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(decodeURIComponent(raw));
    if (!value || typeof value !== "object") return null;
    const record = value as Record<string, unknown>;
    if (record.version !== CONSENT_VERSION) return null;
    if (
      typeof record.timestamp !== "number" ||
      !Number.isFinite(record.timestamp) ||
      record.timestamp > now + 60_000 ||
      now - record.timestamp > CONSENT_MAX_AGE_SECONDS * 1000
    )
      return null;
    if (
      typeof record.analytics !== "boolean" ||
      typeof record.marketing !== "boolean" ||
      !sources.includes(record.source as ConsentSource)
    )
      return null;
    return {
      version: record.version,
      timestamp: record.timestamp,
      analytics: record.analytics,
      marketing: record.marketing,
      source: record.source as ConsentSource,
    };
  } catch {
    return null;
  }
}

export function readCookie(cookieHeader: string, name: string) {
  for (const part of cookieHeader.split(";")) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    if (part.slice(0, index).trim() === name)
      return part.slice(index + 1).trim();
  }
  return null;
}

export function buildConsentCookie(state: ConsentState, secure: boolean) {
  return [
    `${CONSENT_COOKIE}=${serializeConsent(state)}`,
    "Path=/",
    `Max-Age=${CONSENT_MAX_AGE_SECONDS}`,
    "SameSite=Lax",
    secure ? "Secure" : "",
  ]
    .filter(Boolean)
    .join("; ");
}

/**
 * Global Privacy Control is a legally recognised opt-out of sale and sharing in
 * several jurisdictions. Marketing can therefore never be enabled while it is on.
 */
export function applyPrivacySignals(
  choices: ConsentChoices,
  signals: { globalPrivacyControl: boolean },
): ConsentChoices {
  return signals.globalPrivacyControl
    ? { ...choices, marketing: false }
    : choices;
}
