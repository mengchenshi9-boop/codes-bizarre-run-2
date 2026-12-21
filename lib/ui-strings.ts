// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.

/** Every string the site's code uses, in the primary language. */
const primary = {
  toolTitle: "Code board",
  toolHint: "Filter, read the sources, tap to copy.",
  labelStatus: "Status",
  labelSearch: "Search",
  placeholderSearch: "Search codes or rewards…",
  filterAll: "All",
  filterWorking: "Working",
  filterDisputed: "Disputed",
  filterExpired: "Expired",
  statusWorking: "Working",
  statusDisputed: "Disputed",
  statusExpired: "Expired",
  columnCode: "Code",
  columnReward: "Reward",
  columnSources: "What sources say",
  columnChecked: "Last checked",
  copy: "Copy",
  copied: "Copied",
  copyAll: "Copy all working codes",
  copiedAll: "Copied {count} codes",
  copyFailed: "Press Ctrl+C to copy",
  emptyResult: "No code matches that filter.",
  countShowing: "{shown}/{total} codes",
  checkedOn: "Checked {date}",
  claimsSameAs: "Same dated verdicts as {code} — read them on the row above.",
  navHome: "Codes",
  navContact: "Contact",
  navPrivacy: "Privacy",
  navTerms: "Terms",
  navCookies: "Cookies",
  menuOpen: "Open menu",
  menuClose: "Close menu",
  skipHome: "Skip to the code board",
  skipStands: "Skip to the stand guide",
  skipTierList: "Skip to the stand tier list",
  skipStandStats: "Skip to the stand stats guide",
  skipUpdates: "Skip to the update log",
  skipAbout: "Skip to the verification method",
  skipRedeem: "Skip to the redeem steps",
  skipContact: "Skip to the contact form",
  skipPrivacy: "Skip to the privacy policy",
  skipTerms: "Skip to the terms of service",
  skipCookies: "Skip to the cookie policy",
  footerNote: "Unofficial fan reference. Not affiliated with A Bizarre Run or its developers.",
  copyright: "© {year} Codes Bizarre Run",
  faqTitle: "Questions people ask",
  tocTitle: "On this page",
  backToTool: "Back to Copy a code",
  labelEmail: "Your email",
  labelMessage: "Your message",
  submitContact: "Send message",
  contactSending: "Sending…",
  contactStored: "Message stored. We read every report and check the code the same day.",
  contactFailed: "That did not send. Try again in a moment.",
  contactRetention: "We keep reports for 90 days, only to check the code you name, then delete them.",
  contactEmailLabel: "Your email",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word. A key left out shows the
 * primary text. */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots. */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it. */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it. */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
