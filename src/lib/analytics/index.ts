import { hasConsent } from "@/lib/consent/store";

/** Events are dropped unless the visitor has accepted analytics cookies. */
export function trackEvent(
  name: string,
  properties: Record<string, unknown> = {},
) {
  if (!hasConsent("analytics")) return;
  if (process.env.NODE_ENV === "development")
    console.debug("[analytics]", name, properties);
}
