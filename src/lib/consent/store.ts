import { useSyncExternalStore } from "react";
import {
  CONSENT_CHANGE_EVENT,
  CONSENT_COOKIE,
  CONSENT_OPEN_EVENT,
  applyPrivacySignals,
  buildConsentCookie,
  createConsent,
  parseConsent,
  readCookie,
  type ConsentCategory,
  type ConsentChoices,
  type ConsentSource,
  type ConsentState,
} from "./consent";

/**
 * Browser store for the visitor's cookie choice.
 *
 * Snapshot values: `undefined` = not hydrated yet (server render),
 * `null` = no valid decision, `ConsentState` = decision made.
 */

// Used when the browser refuses to store the cookie, so the banner does not
// reappear on every navigation within the same page session.
let memoryConsent: ConsentState | null = null;
let cachedRaw: string | null | undefined;
let cachedState: ConsentState | null = null;

function readStoredConsent(): ConsentState | null {
  if (typeof document === "undefined") return null;
  const raw = readCookie(document.cookie, CONSENT_COOKIE);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedState = parseConsent(raw);
  }
  return cachedState ?? memoryConsent;
}

export function getConsent(): ConsentState | null {
  return readStoredConsent();
}

export function hasConsent(category: ConsentCategory): boolean {
  return readStoredConsent()?.[category] === true;
}

export function globalPrivacyControlEnabled() {
  return (
    typeof navigator !== "undefined" &&
    (navigator as Navigator & { globalPrivacyControl?: boolean })
      .globalPrivacyControl === true
  );
}

function emit() {
  window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
}

export function saveConsent(choices: ConsentChoices, source: ConsentSource) {
  const state = createConsent(
    applyPrivacySignals(choices, {
      globalPrivacyControl: globalPrivacyControlEnabled(),
    }),
    source,
  );
  memoryConsent = state;
  document.cookie = buildConsentCookie(state, location.protocol === "https:");
  emit();
  return state;
}

export const acceptAllConsent = () =>
  saveConsent({ analytics: true, marketing: true }, "accept-all");
export const rejectNonEssentialConsent = () =>
  saveConsent({ analytics: false, marketing: false }, "reject-all");

export function openCookieSettings() {
  window.dispatchEvent(new Event(CONSENT_OPEN_EVENT));
}

function subscribe(notify: () => void) {
  // Cookies fire no change event, so re-check when returning to the tab to pick
  // up a choice made in another tab or window.
  const events = [CONSENT_CHANGE_EVENT, "focus", "visibilitychange"] as const;
  for (const name of events) window.addEventListener(name, notify);
  return () => {
    for (const name of events) window.removeEventListener(name, notify);
  };
}

export function useConsent(): ConsentState | null | undefined {
  return useSyncExternalStore(subscribe, readStoredConsent, () => undefined);
}

/** Run `callback` now if allowed, and whenever the category becomes allowed. */
export function onConsent(category: ConsentCategory, callback: () => void) {
  let ran = false;
  const check = () => {
    if (!ran && hasConsent(category)) {
      ran = true;
      callback();
    }
  };
  check();
  window.addEventListener(CONSENT_CHANGE_EVENT, check);
  return () => window.removeEventListener(CONSENT_CHANGE_EVENT, check);
}
