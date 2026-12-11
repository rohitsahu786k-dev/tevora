"use client";

import { openCookieSettings } from "@/lib/consent/store";

export function CookieSettingsButton() {
  return (
    <button
      type="button"
      onClick={openCookieSettings}
      className="motion-link flex min-h-9 w-fit items-center text-xs leading-5 text-white/70 hover:text-emerald-300"
    >
      Cookie settings
    </button>
  );
}
