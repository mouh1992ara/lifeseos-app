"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Monetag ad tags — in-page push (quge5), push (nap5k) and vignette (n6wxm).
 *
 * Design constraints, matching how AdSense is mounted in this layout:
 *  - Injected from an effect, not as a server-rendered <script>: the landing
 *    page must hydrate first, and client-side navigation must not re-register
 *    the zones on every route change.
 *  - Once per document: all three tags are global SDKs; a second injection
 *    would double-register the zones.
 *  - Never on auth, admin, dashboard, protected or legal/trust pages: an
 *    interstitial over a login form or a privacy page breaks the page it is
 *    supposed to monetise.
 *  - Failures are swallowed: an ad blocker, CSP or network error must never
 *    take the page down.
 */
const EXCLUDED_SECTIONS = new Set([
  "auth",
  "admin",
  "dashboard",
  "protected",
  "privacy",
  "terms",
  "editorial",
  "about",
  "contact",
]);

const LOCALES = new Set(["en", "ar", "fr", "zh"]);

const EXTERNAL_TAGS = [
  { src: "https://quge5.com/88/tag.min.js", zone: "325524" },
] as const;

const INLINE_TAGS = [
  "(function(s){s.dataset.zone='12524684',s.src='https://nap5k.com/tag.min.js'})([document.documentElement, document.body].filter(Boolean).pop().appendChild(document.createElement('script')))",
  "(function(s){s.dataset.zone='12524690',s.src='https://n6wxm.com/vignette.min.js'})([document.documentElement, document.body].filter(Boolean).pop().appendChild(document.createElement('script')))",
];

let injected = false;

/** First path segment after an optional locale prefix ("/en/auth/login" → "auth"). */
function sectionOf(pathname: string) {
  const segments = pathname.split("/").filter(Boolean);
  const first = segments[0] ?? "";
  return LOCALES.has(first) ? segments[1] ?? "" : first;
}

export default function Monetag() {
  const pathname = usePathname();

  useEffect(() => {
    if (injected) return;
    if (EXCLUDED_SECTIONS.has(sectionOf(pathname))) return;
    injected = true;

    try {
      for (const { src, zone } of EXTERNAL_TAGS) {
        if (document.querySelector(`script[src="${src}"]`)) continue;
        const script = document.createElement("script");
        script.src = src;
        script.async = true;
        script.setAttribute("data-zone", zone);
        script.setAttribute("data-cfasync", "false");
        document.body.appendChild(script);
      }

      for (const code of INLINE_TAGS) {
        const script = document.createElement("script");
        script.textContent = code;
        document.body.appendChild(script);
      }
    } catch {
      /* ad blockers and script-injection failures are expected; ignore */
    }
  }, [pathname]);

  return null;
}
