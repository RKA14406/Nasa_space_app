import { ArrowUpRight } from "lucide-react";
import { officialLinks } from "@/content/event";
import { officialRegistrationNotice } from "@/content/pages";

/**
 * The local and official registrations remain separate. Team leads confirm the
 * official step before submission; the reminder stays prominent afterwards.
 */
export function OfficialRegistrationNotice() {
  return (
    <aside className="official-notice" aria-labelledby="official-notice-heading">
      <p className="official-notice__flag">Required</p>
      <h2 id="official-notice-heading">{officialRegistrationNotice.heading}</h2>
      {officialRegistrationNotice.body.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <a className="button button--primary" href={officialLinks.register} target="_blank" rel="noreferrer">
        {officialRegistrationNotice.actionLabel} <ArrowUpRight aria-hidden="true" size={18} />
      </a>
    </aside>
  );
}
