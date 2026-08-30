/**
 * PLACEHOLDER REGISTRY
 *
 * Content the client has NOT approved. See docs/CONTENT_SPEC.md §4.
 *
 * This is a typed registry, not a set of TODO comments, and the distinction is
 * the whole point: a TODO is invisible in the rendered page, so an unapproved
 * venue address or a draft legal sentence can ship looking exactly like
 * confirmed information. A registry entry cannot — it renders through
 * <Placeholder />, which is visually and structurally distinct, and it can be
 * counted, listed and tested.
 *
 * To resolve an entry: delete it from this registry and put the real content in
 * the page. The build fails if a page references an id that no longer exists,
 * so nothing is left dangling.
 */

export type PlaceholderOwner = "client" | "legal" | "mena-org" | "nasa";

export interface PlaceholderRecord {
  /** Stable slug, referenced from the page. */
  id: string;
  /** What the reader sees in place of the content. Never a guess at the content itself. */
  label: string;
  /** What specifically must be approved before this can be written. */
  awaiting: string;
  /** Who approves it. */
  owner: PlaceholderOwner;
  /** Routes and sections that cannot ship as final while this is unresolved. */
  blocks: string[];
  /** True when the client said registration must not launch without it. */
  launchBlocker?: true;
}

export const placeholders = [
  {
    id: "venue-amman",
    label: "Venue to be announced",
    awaiting: "Final Amman venue name",
    owner: "client",
    blocks: ["/locations — Amman card", "/faq — Where will the event take place?"]
  },
  {
    id: "venue-aqaba",
    label: "Venue to be announced",
    awaiting: "Final Aqaba venue name",
    owner: "client",
    blocks: ["/locations — Aqaba card", "/faq — Where will the event take place?"]
  },
  {
    id: "address-amman",
    label: "Address and map to be announced",
    awaiting: "Exact Amman address and map location",
    owner: "client",
    blocks: ["/locations — Amman map"]
  },
  {
    id: "address-aqaba",
    label: "Address and map to be announced",
    awaiting: "Exact Aqaba address and map location",
    owner: "client",
    blocks: ["/locations — Aqaba map"]
  },
  {
    id: "challenges-2026",
    label: "The official challenge statements are released by NASA closer to the event",
    awaiting: "Official 2026 challenge statements",
    owner: "nasa",
    blocks: ["/challenges — the whole page", "/faq — What are the challenges?"]
  },
  {
    id: "agenda",
    label: "Detailed agenda to be announced",
    awaiting: "The two-day agenda",
    owner: "client",
    blocks: ["/event — agenda section"]
  },
  {
    id: "registration-deadline",
    label: "Registration deadline to be announced",
    awaiting: "The registration deadline",
    owner: "client",
    blocks: ["/register", "/ — registration call to action"]
  },
  {
    id: "eligibility-local",
    label: "Local eligibility requirements to be announced",
    awaiting: "Local eligibility requirements for Amman and Aqaba",
    owner: "client",
    blocks: ["/register", "/faq — Who can participate?"]
  },
  {
    id: "legal-terms",
    // The page is no longer empty: standard participation terms were written at
    // the client's instruction (src/content/legal.ts) and /terms renders them.
    // This entry stays because the BLOCKER is the review, not the drafting --
    // nobody with legal training has read that text, and it has not been checked
    // against Jordanian law or the rules covering participants outside Jordan.
    // Close this only when someone qualified has signed it off.
    label: "Terms and conditions are being finalised and are pending legal review",
    awaiting: "Legal review and sign-off of the drafted terms in src/content/legal.ts",
    owner: "legal",
    blocks: ["/terms — drafted but unreviewed", "/register — consentTerms"],
    launchBlocker: true
  },
  {
    id: "legal-privacy",
    // Drafted at the client's instruction (src/content/legal.ts) and rendered by
    // /privacy. Still a blocker for the same reason as legal-terms: nobody
    // qualified has reviewed it. One clause needs a decision rather than a
    // review -- retention says "a limited period" because no period has been
    // chosen and /api/cron/cleanup does not exist, so it promises only what can
    // currently be honoured.
    label: "The privacy policy is being rewritten and is pending legal review",
    awaiting: "Legal review of the drafted policy, and a decided retention period to replace the open wording",
    owner: "legal",
    blocks: ["/privacy — drafted but unreviewed", "/register — consentPrivacy"],
    launchBlocker: true
  },
  {
    id: "faq-answers",
    label: "Answer to be confirmed",
    awaiting: "Answers to all ten FAQ questions — the brief supplied the questions only",
    owner: "client",
    blocks: ["/faq — every entry"]
  },
  {
    id: "judging-criteria",
    label: "Judging criteria to be announced",
    awaiting: "How projects are judged",
    owner: "client",
    blocks: ["/faq — How are projects judged?"]
  }

] as const satisfies readonly PlaceholderRecord[];

export type PlaceholderId = (typeof placeholders)[number]["id"];

const byId = new Map(placeholders.map((record) => [record.id, record as PlaceholderRecord]));

/**
 * Throws on an unknown id rather than rendering nothing. A placeholder that
 * silently disappears is the failure this registry exists to prevent.
 */
export function getPlaceholder(id: PlaceholderId): PlaceholderRecord {
  const record = byId.get(id);
  if (!record) throw new Error(`Unknown placeholder id: ${id}`);
  return record;
}

export const launchBlockers = placeholders.filter((record) => "launchBlocker" in record);
