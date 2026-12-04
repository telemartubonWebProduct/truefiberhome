/* ------------------------------------------------------------------ */
/*  Ad attribution for the lead form                                   */
/*                                                                     */
/*  An ad link lands with utm_* values and Meta's fbclid in the URL.   */
/*  They are kept in sessionStorage (this tab only, gone when it       */
/*  closes) so the lead form can send them even after the visitor has  */
/*  moved to another page. Nothing here is sent anywhere until the     */
/*  visitor submits the form.                                          */
/* ------------------------------------------------------------------ */

import type { LeadAttribution } from "./lead";

const STORAGE_KEY = "lead-attribution";

const PARAMS: Record<keyof LeadAttribution, string> = {
  utmSource: "utm_source",
  utmMedium: "utm_medium",
  utmCampaign: "utm_campaign",
  utmContent: "utm_content",
  utmTerm: "utm_term",
  fbclid: "fbclid",
};

/** The attribution values in a query string, or null when it carries none. */
export function attributionFromSearch(search: string): Partial<LeadAttribution> | null {
  const query = new URLSearchParams(search);
  const found: Partial<LeadAttribution> = {};
  for (const [key, param] of Object.entries(PARAMS) as [keyof LeadAttribution, string][]) {
    const value = query.get(param)?.trim();
    if (value) found[key] = value.slice(0, 500);
  }
  return Object.keys(found).length > 0 ? found : null;
}

/** Remembers the landing URL's values. A later ad click in the same tab replaces them. */
export function captureAttribution(): void {
  try {
    const found = attributionFromSearch(window.location.search);
    if (found) window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(found));
  } catch {
    // Storage blocked (private mode, in-app browser settings): the lead is sent without attribution.
  }
}

/** What the lead form sends: the current URL's values when present, else what was remembered. */
export function readAttribution(): Partial<LeadAttribution> | null {
  try {
    const current = attributionFromSearch(window.location.search);
    if (current) return current;
    const stored = window.sessionStorage.getItem(STORAGE_KEY);
    return stored ? (JSON.parse(stored) as Partial<LeadAttribution>) : null;
  } catch {
    return null;
  }
}
