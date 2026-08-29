import { ArrowUpRight } from "lucide-react";
import { officialLinks } from "@/content/event";
import { officialRegistrationNotice } from "@/content/pages";

/**
 * DO NOT REMOVE, DEMOTE, OR MOVE BELOW THE FOLD.
 *
 * The top risk in this project is a participant who registers locally, believes
 * they are finished, and never completes the global NASA registration. This
 * message used to be the whole of /register; it moved here when the local form
 * took that page over. It did not stop being mandatory.
 *
 * The backend's confirmation email carries the same wording. See CONTENT_SPEC §6.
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
