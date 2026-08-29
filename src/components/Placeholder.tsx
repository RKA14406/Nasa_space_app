import { getPlaceholder, type PlaceholderId } from "@/content/placeholders";

/**
 * Renders unapproved content in a treatment that cannot be mistaken for
 * confirmed information. See docs/CONTENT_SPEC.md §4.
 *
 * Three things make it distinguishable, and all three are asserted in
 * tests/placeholders.test.ts:
 *  - `data-placeholder` carries the id, so the page can be audited
 *  - a visible "TO BE CONFIRMED" marker precedes the label
 *  - the label is the only prose, and it never states the missing fact
 *
 * It is a server component on purpose: no interaction, and nothing here should
 * be able to disappear behind a failed hydration.
 */
export function Placeholder({ id, className = "" }: { id: PlaceholderId; className?: string }) {
  const record = getPlaceholder(id);
  return (
    <p className={`placeholder ${className}`.trim()} data-placeholder={record.id} role="note">
      <span className="placeholder-marker">To be confirmed</span>
      <span className="placeholder-label">{record.label}</span>
    </p>
  );
}

/**
 * The inline variant, for a placeholder standing in for a single value inside a
 * sentence or a card field — a venue name, an address. Same guarantees.
 */
export function PlaceholderValue({ id }: { id: PlaceholderId }) {
  const record = getPlaceholder(id);
  return (
    <span className="placeholder placeholder-inline" data-placeholder={record.id} role="note">
      <span className="placeholder-marker">To be confirmed</span>
      <span className="placeholder-label">{record.label}</span>
    </span>
  );
}
