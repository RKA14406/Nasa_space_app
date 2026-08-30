import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { challenges } from "@/content/pages";
import { officialLinks } from "@/content/event";
import { siteHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "Challenges",
  description: "The 2026 NASA Space Apps challenge statements are released by NASA closer to the event. This page will carry them for the Amman and Aqaba local events.",
  alternates: { canonical: siteHref("/challenges/") }
};

/**
 * A DELIBERATE SHELL, NOT AN EMPTY PAGE.
 *
 * The brief is explicit: no 2025 challenges appear here, and the page must be
 * ready to receive the 2026 official statements when NASA releases them. It has
 * to read as "coming soon" rather than as broken, which is why it explains the
 * wait and previews the card structure instead of rendering nothing.
 * See CONTENT_SPEC §4.c.
 */
export default function ChallengesPage() {
  return (
    <article className="content-page">
      <header className="page-head shell">
        <p className="eyebrow">COMING SOON</p>
        <h1>{challenges.heading}</h1>
        <p className="page-head__intro">
          Challenge statements are written and released by NASA for every Space Apps edition. When the 2026 statements
          are published, they will appear here for the Amman and Aqaba local events.
        </p>
      </header>

      <section className="content-section shell">
        {/*
          One statement instead of three empty card skeletons, which read as a
          broken page. The .challenge-preview styles and challenges.cardFields
          are deliberately KEPT: when NASA releases the 2026 statements this
          becomes a card grid again, and the fix was never to delete the
          component -- only to stop rendering empty instances of it.
        */}
        <p className="challenge-statement">
          Challenge statements will be published here once NASA releases them.
        </p>

        <a className="text-link" href={officialLinks.register} target="_blank" rel="noreferrer">
          Follow the official 2026 challenge announcements <ArrowUpRight aria-hidden="true" size={16} />
        </a>
      </section>
    </article>
  );
}
