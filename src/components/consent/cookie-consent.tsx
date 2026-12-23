"use client";

import Link from "@/components/navigation/page-link";
import { Cookie, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { ButtonControl, Button } from "@/components/ui/button";
import { CONSENT_OPEN_EVENT } from "@/lib/consent/consent";
import {
  acceptAllConsent,
  globalPrivacyControlEnabled,
  rejectNonEssentialConsent,
  saveConsent,
  useConsent,
} from "@/lib/consent/store";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

const categories = [
  {
    id: "necessary",
    title: "Strictly necessary",
    description:
      "Keep the site secure and working, and remember this choice. Drafts you choose to save, such as an enquiry or a configuration, stay on your device. These cannot be switched off.",
  },
  {
    id: "analytics",
    title: "Analytics",
    description:
      "Help us understand which pages and products are useful so we can improve the site. Data is used in aggregate.",
  },
  {
    id: "marketing",
    title: "Marketing",
    description:
      "Allow measurement of campaigns and relevant content on other platforms. We do not currently run advertising tags; this applies if that changes.",
  },
] as const;

type Draft = { analytics: boolean; marketing: boolean };

const focusable =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

function CookieMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "bg-brand-900 relative flex shrink-0 items-center justify-center text-white shadow-[inset_0_0_0_1px_rgb(255_255_255_/_14%)]",
        className,
      )}
      style={{ borderRadius: "9999px" }}
    >
      <span
        className="border-accent/40 absolute -inset-1 border"
        style={{ borderRadius: "9999px" }}
      />
      <Cookie className="size-1/2" strokeWidth={1.6} />
    </span>
  );
}

function PolicyLink() {
  return (
    <Link
      href={routes.legal("cookie-policy") as never}
      className="text-brand-900 decoration-accent/50 hover:text-accent font-medium underline underline-offset-4"
    >
      Cookie Policy
    </Link>
  );
}

export function CookieConsent() {
  const consent = useConsent();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [draft, setDraft] = useState<Draft>({
    analytics: false,
    marketing: false,
  });
  const bannerHeadingRef = useRef<HTMLHeadingElement>(null);
  const modalHeadingRef = useRef<HTMLHeadingElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const consentRef = useRef(consent);
  const bannerTitleId = useId();
  const bannerTextId = useId();
  const modalTitleId = useId();
  const modalTextId = useId();

  const hydrated = consent !== undefined;
  const visible = hydrated && (consent === null || settingsOpen);
  const modalOpen = visible && showPreferences;
  const gpc = visible && globalPrivacyControlEnabled();

  useEffect(() => {
    consentRef.current = consent;
  }, [consent]);

  const close = useCallback(() => {
    setSettingsOpen(false);
    setShowPreferences(false);
    const target = returnFocusRef.current;
    returnFocusRef.current = null;
    if (target?.isConnected) target.focus();
  }, []);

  // Preferences open as a modal with the toggles set to the saved choice.
  const openPreferences = useCallback(() => {
    setDraft({
      analytics: consentRef.current?.analytics ?? false,
      marketing: consentRef.current?.marketing ?? false,
    });
    setShowPreferences(true);
  }, []);

  // Back / Escape: settings opened from the footer close fully; on a first
  // visit the modal returns to the banner, which stays until a choice is made.
  const dismissModal = useCallback(() => {
    if (settingsOpen) {
      close();
    } else {
      setShowPreferences(false);
      requestAnimationFrame(() => bannerHeadingRef.current?.focus());
    }
  }, [settingsOpen, close]);

  // The footer link (or any caller) reopens the preferences modal.
  useEffect(() => {
    const open = () => {
      returnFocusRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      setSettingsOpen(true);
      openPreferences();
    };
    window.addEventListener(CONSENT_OPEN_EVENT, open);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, open);
  }, [openPreferences]);

  // Modal behaviour: focus the heading, lock page scroll, close on Escape.
  useEffect(() => {
    if (!modalOpen) return;
    modalHeadingRef.current?.focus();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismissModal();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [modalOpen, dismissModal]);

  // Keep keyboard focus inside the modal.
  const trapFocus = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab" || !modalRef.current) return;
    const items = [
      ...modalRef.current.querySelectorAll<HTMLElement>(focusable),
    ].filter((item) => item.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (
      event.shiftKey &&
      (active === first || active === modalHeadingRef.current)
    ) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  if (!visible) return null;

  const decide = (action: () => unknown) => {
    action();
    close();
  };

  const reject = (
    <Button
      variant="secondary"
      className="min-h-11"
      onClick={() => decide(rejectNonEssentialConsent)}
    >
      Reject non-essential
    </Button>
  );
  const accept = (
    <Button
      variant={modalOpen ? "secondary" : "primary"}
      className="min-h-11"
      onClick={() => decide(acceptAllConsent)}
    >
      Accept all
    </Button>
  );

  return (
    <>
      {/* Bottom banner (stays mounted behind the modal on a first visit). */}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[70] p-3 sm:p-4 lg:p-6"
        aria-hidden={modalOpen || undefined}
        inert={modalOpen || undefined}
      >
        <section
          role="dialog"
          aria-modal="false"
          aria-labelledby={bannerTitleId}
          aria-describedby={bannerTextId}
          className="cookie-sheet border-line bg-surface text-graphite pointer-events-auto mx-auto w-full max-w-6xl overflow-hidden border shadow-[0_24px_70px_rgb(16_32_29_/_26%)]"
          style={{ borderRadius: "var(--radius-md)" }}
        >
          <div
            className="from-brand-900 via-accent to-brand-700 h-1 bg-gradient-to-r"
            aria-hidden
          />
          <div className="flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center lg:gap-8">
            <div className="flex min-w-0 flex-1 items-start gap-4 sm:gap-5">
              <CookieMark className="size-12 sm:size-14" />
              <div className="min-w-0">
                <h2
                  id={bannerTitleId}
                  ref={bannerHeadingRef}
                  tabIndex={-1}
                  className="text-base leading-6 font-semibold outline-none sm:text-lg"
                >
                  We value your privacy
                </h2>
                <p
                  id={bannerTextId}
                  className="text-ink-muted mt-1.5 max-w-3xl text-sm leading-6"
                >
                  We use essential cookies to run this site. With your
                  permission we also use optional cookies to measure and improve
                  it. Accept all, reject non-essential cookies, or choose what
                  suits you. See our <PolicyLink />.
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center lg:shrink-0">
              <Button
                variant="ghost"
                className="order-3 min-h-11 sm:order-1"
                onClick={openPreferences}
              >
                Manage preferences
              </Button>
              <div className="order-2 flex flex-col [&>*]:w-full">{reject}</div>
              <div className="order-1 flex flex-col sm:order-3 [&>*]:w-full">
                {accept}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Preferences modal. */}
      {modalOpen && (
        <div
          className="cookie-backdrop fixed inset-0 z-[80] flex items-end justify-center bg-[rgb(16_32_29_/_62%)] p-0 backdrop-blur-[3px] sm:items-center sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) dismissModal();
          }}
        >
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={modalTitleId}
            aria-describedby={modalTextId}
            onKeyDown={trapFocus}
            className="cookie-modal border-line bg-surface text-graphite flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden border shadow-[0_30px_90px_rgb(0_0_0_/_40%)] sm:max-h-[88dvh]"
            style={{ borderRadius: "var(--radius-md)" }}
          >
            <div
              className="from-brand-900 via-accent to-brand-700 h-1 shrink-0 bg-gradient-to-r"
              aria-hidden
            />
            <header className="border-line flex shrink-0 items-start gap-4 border-b p-5 sm:p-6">
              <CookieMark className="size-12" />
              <div className="min-w-0 flex-1">
                <h2
                  id={modalTitleId}
                  ref={modalHeadingRef}
                  tabIndex={-1}
                  className="text-lg leading-6 font-semibold outline-none"
                >
                  Cookie preferences
                </h2>
                <p
                  id={modalTextId}
                  className="text-ink-muted mt-1.5 text-sm leading-6"
                >
                  Choose which optional cookies ONESPACE may use. You can change
                  this at any time from Cookie settings in the footer. See our{" "}
                  <PolicyLink />.
                </p>
                {gpc && (
                  <p className="text-ink-muted mt-2 text-xs leading-5">
                    Your browser is sending a Global Privacy Control signal, so
                    marketing cookies stay off.
                  </p>
                )}
              </div>
              <ButtonControl
                type="button"
                onClick={dismissModal}
                aria-label="Close cookie preferences"
                className="text-ink-muted hover:text-graphite -mt-2 -mr-2 inline-flex size-10 shrink-0 items-center justify-center"
              >
                <X aria-hidden className="size-5" />
              </ButtonControl>
            </header>

            <ul className="divide-line flex-1 divide-y overflow-y-auto overscroll-contain px-5 sm:px-6">
              {categories.map((category) => {
                const necessary = category.id === "necessary";
                const locked =
                  necessary || (category.id === "marketing" && gpc);
                const checked = necessary ? true : draft[category.id];
                return (
                  <li key={category.id}>
                    <Toggle
                      title={category.title}
                      badge={necessary ? "Always active" : undefined}
                      description={category.description}
                      checked={checked}
                      locked={locked}
                      onChange={(value) => {
                        if (!necessary)
                          setDraft((current) => ({
                            ...current,
                            [category.id]: value,
                          }));
                      }}
                    />
                  </li>
                );
              })}
            </ul>

            <footer className="border-line bg-surface-muted/60 flex shrink-0 flex-col-reverse gap-2 border-t p-4 sm:flex-row sm:items-center sm:justify-end sm:px-6">
              {reject}
              {accept}
              <Button
                className="min-h-11"
                onClick={() => decide(() => saveConsent(draft, "custom"))}
              >
                Save preferences
              </Button>
            </footer>
          </div>
        </div>
      )}
    </>
  );
}

function Toggle({
  title,
  badge,
  description,
  checked,
  locked,
  onChange,
}: {
  title: string;
  badge?: string;
  description: ReactNode;
  checked: boolean;
  locked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label
      className={cn(
        "flex items-start justify-between gap-5 py-4",
        !locked && "cursor-pointer",
      )}
    >
      <span className="min-w-0">
        <span className="block text-sm font-semibold">
          {title}
          {badge && (
            <span className="bg-accent-light text-brand-900 ml-2 px-2 py-0.5 text-[0.6875rem] font-semibold tracking-wide uppercase">
              {badge}
            </span>
          )}
        </span>
        <span className="text-ink-muted mt-1 block text-sm leading-6">
          {description}
        </span>
      </span>
      <span className="relative mt-0.5 shrink-0">
        <input
          type="checkbox"
          role="switch"
          className="peer sr-only"
          checked={checked}
          disabled={locked}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span
          aria-hidden
          className="peer-checked:bg-accent peer-focus-visible:outline-accent block h-6 w-11 rounded-full bg-[var(--border-strong)] transition-colors duration-[var(--duration-base)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-disabled:opacity-60"
        />
        <span
          aria-hidden
          className="absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow-sm transition-transform duration-[var(--duration-base)] peer-checked:translate-x-5"
        />
      </span>
    </label>
  );
}
