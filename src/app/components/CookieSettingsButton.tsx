"use client";

import { openConsentBanner } from "./CookieNotice";

export default function CookieSettingsButton() {
  return (
    <button
      type="button"
      onClick={openConsentBanner}
      className="inline-flex min-h-[36px] cursor-pointer items-center text-left text-[var(--muted)] hover:text-[var(--ink)]"
    >
      Cookie settings
    </button>
  );
}
