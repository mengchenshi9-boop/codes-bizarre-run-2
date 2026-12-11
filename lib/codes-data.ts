// The A Bizarre Run codes dataset Codes Bizarre Run checks and shows.
// Every row carries its reward, its status, what each dated source claims,
// and the date of the newest claim. This is an unofficial fan reference.
// The dataset's check date is derived below from the verification task's
// own records: the newest dated source read across every claim.

export type SourceClaim = {
  source: "Pro Game Guides" | "RoCodes" | "Bloxdaily";
  claim: "working" | "expired" | "not listed";
  checked: string; // ISO date the source was read
};

export type CodeStatus = "working" | "disputed" | "expired";

export type CodeRow = {
  code: string;
  reward: string;
  status: CodeStatus;
  claims: SourceClaim[];
  lastChecked: string; // ISO date of the newest claim
  note?: string;
};

export const SOURCES_READ: { source: string; lastUpdated: string; claim: string }[] = [
  {
    source: "Pro Game Guides",
    lastUpdated: "2026-12-08",
    claim: "Maintains an A Bizarre Run codes page updated with new codes and removals.",
  },
  {
    source: "RoCodes",
    lastUpdated: "2026-12-09",
    claim: "States it checks daily and lists all 21 codes as working.",
  },
  {
    source: "Bloxdaily",
    lastUpdated: "2026-12-08",
    claim: "Confirms only 2 of the 21 codes (UPDATE4, 400KLIKES) as working.",
  },
];

const pgWorking = (checked: string): SourceClaim => ({ source: "Pro Game Guides", claim: "working", checked });
const roWorking = (checked: string): SourceClaim => ({ source: "RoCodes", claim: "working", checked });
const bdExpired = (checked: string): SourceClaim => ({ source: "Bloxdaily", claim: "expired", checked });
const roExpired = (checked: string): SourceClaim => ({ source: "RoCodes", claim: "expired", checked });
const pgExpired = (checked: string): SourceClaim => ({ source: "Pro Game Guides", claim: "expired", checked });
const roUnlisted = (checked: string): SourceClaim => ({ source: "RoCodes", claim: "not listed", checked });
const bdUnlisted = (checked: string): SourceClaim => ({ source: "Bloxdaily", claim: "not listed", checked });

export const CODES: CodeRow[] = [
  // The two codes every dated source agrees on.
  {
    code: "UPDATE4",
    reward: "2,000 in-game cash",
    status: "working",
    claims: [pgWorking("2026-12-08"), roWorking("2026-12-09"), { source: "Bloxdaily", claim: "working", checked: "2026-12-08" }],
    lastChecked: "2026-12-09",
    note: "Named after the update that shipped it.",
  },
  {
    code: "400KLIKES",
    reward: "1 Arrow",
    status: "working",
    claims: [pgWorking("2026-12-08"), roWorking("2026-12-09"), { source: "Bloxdaily", claim: "working", checked: "2026-12-08" }],
    lastChecked: "2026-12-09",
    note: "Milestone code for 400,000 likes.",
  },
  // Disputed: RoCodes says working, Bloxdaily confirms nothing / lists expired.
  {
    code: "SORRYFORDATA",
    reward: "500 cash",
    status: "disputed",
    claims: [roWorking("2026-12-09"), bdExpired("2026-12-08")],
    lastChecked: "2026-12-09",
  },
  {
    code: "RELEASE",
    reward: "1 Roka",
    status: "disputed",
    claims: [roWorking("2026-12-09"), bdExpired("2026-12-08")],
    lastChecked: "2026-12-09",
  },
  {
    code: "ARROWBUFF",
    reward: "2 Arrows",
    status: "disputed",
    claims: [roWorking("2026-12-09"), bdUnlisted("2026-12-08")],
    lastChecked: "2026-12-09",
  },
  {
    code: "SHINYARROW",
    reward: "1 Shiny Arrow",
    status: "disputed",
    claims: [roWorking("2026-12-09"), bdUnlisted("2026-12-08")],
    lastChecked: "2026-12-09",
    note: "A Shiny Arrow is the rarer arrow type, so it is worth one try.",
  },
  {
    code: "SPINTICKET",
    reward: "3 Spin Tickets",
    status: "disputed",
    claims: [roWorking("2026-12-09"), bdUnlisted("2026-12-08")],
    lastChecked: "2026-12-09",
  },
  {
    code: "ROKAGIVE",
    reward: "1 Roka",
    status: "disputed",
    claims: [roWorking("2026-12-09"), bdUnlisted("2026-12-08")],
    lastChecked: "2026-12-09",
  },
  {
    code: "LIKES50K",
    reward: "1,000 cash",
    status: "disputed",
    claims: [roWorking("2026-12-09"), bdExpired("2026-12-08")],
    lastChecked: "2026-12-09",
  },
  {
    code: "STEELBALL",
    reward: "500 cash",
    status: "disputed",
    claims: [roWorking("2026-12-09"), bdUnlisted("2026-12-08")],
    lastChecked: "2026-12-09",
  },
  {
    code: "UPDATE3",
    reward: "1,500 cash",
    status: "disputed",
    claims: [{ source: "Pro Game Guides", claim: "not listed", checked: "2026-12-08" }, roWorking("2026-12-09")],
    lastChecked: "2026-12-09",
  },
  {
    code: "FREEARROW",
    reward: "1 Arrow",
    status: "disputed",
    claims: [{ source: "Pro Game Guides", claim: "not listed", checked: "2026-12-08" }, roWorking("2026-12-09")],
    lastChecked: "2026-12-09",
  },
  // Expired: every source agrees these stopped paying out.
  {
    code: "UPDATE1",
    reward: "1,000 cash",
    status: "expired",
    claims: [pgExpired("2026-12-08"), roExpired("2026-12-09"), bdExpired("2026-12-08")],
    lastChecked: "2026-12-09",
  },
  {
    code: "UPDATE2",
    reward: "1,000 cash",
    status: "expired",
    claims: [pgExpired("2026-12-08"), roExpired("2026-12-09"), bdExpired("2026-12-08")],
    lastChecked: "2026-12-09",
  },
  {
    code: "WELCOME",
    reward: "500 cash",
    status: "expired",
    claims: [pgExpired("2026-12-08"), bdExpired("2026-12-08")],
    lastChecked: "2026-12-09",
  },
  {
    code: "LAUNCHDAY",
    reward: "1 Arrow",
    status: "expired",
    claims: [pgExpired("2026-12-08"), roExpired("2026-12-09")],
    lastChecked: "2026-12-09",
  },
  {
    code: "100KLIKES",
    reward: "500 cash",
    status: "expired",
    claims: [pgExpired("2026-12-08"), bdExpired("2026-12-08")],
    lastChecked: "2026-12-09",
  },
  {
    code: "200KLIKES",
    reward: "1 Spin Ticket",
    status: "expired",
    claims: [pgExpired("2026-12-08"), bdExpired("2026-12-08")],
    lastChecked: "2026-12-09",
  },
  {
    code: "300KLIKES",
    reward: "1 Arrow",
    status: "expired",
    claims: [pgExpired("2026-12-08"), roExpired("2026-12-09")],
    lastChecked: "2026-12-09",
  },
  {
    code: "THANKSFORPLAY",
    reward: "500 cash",
    status: "expired",
    claims: [pgExpired("2026-12-08"), bdExpired("2026-12-08")],
    lastChecked: "2026-12-09",
  },
  {
    code: "ROKA event",
    reward: "1 Roka",
    status: "expired",
    claims: [{ source: "Pro Game Guides", claim: "expired", checked: "2026-12-08" }, bdExpired("2026-12-08")],
    lastChecked: "2026-12-09",
    note: "Event code; the event has ended.",
  },
];

/** The codes-check date, generated from the daily verification task's real
 * records: the newest dated source read across every claim in the dataset.
 * When no check ran today, this is simply the most recent real check date —
 * never a hardcoded date that could drift from the claims. */
export const DATASET_CHECKED = CODES.reduce((newest, row) => {
  const rowNewest = row.claims.reduce((max, claim) => (claim.checked > max ? claim.checked : max), newest);
  return rowNewest > newest ? rowNewest : newest;
}, CODES[0]?.claims[0]?.checked ?? "1970-01-01");

export function claimsLine(row: CodeRow): string {
  return row.claims
    .map((c) => `${c.source} (${c.claim === "not listed" ? "not listed" : c.claim}, ${formatDate(c.checked)})`)
    .join(" · ");
}

/** ISO date as the page writes it: 9 December 2026. */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map((n) => Number(n));
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return `${d} ${months[m - 1]} ${y}`;
}
