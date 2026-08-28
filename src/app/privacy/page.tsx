import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { officialLinks } from "@/content/event";
import { siteHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Privacy information for the static NASA Space Apps Challenge Jordan 2026 website.",
  alternates: { canonical: siteHref("/privacy/") }
};

export default function PrivacyPage() {
  return (
    <article className="policy-page shell">
      <Link className="back-link" href="/"><ArrowLeft aria-hidden="true" size={17} /> Back to 2026</Link>
      <p className="eyebrow">LOCAL WEBSITE / PRIVACY</p>
      <h1>Clear data.<br />Clear purpose.</h1>
      <p className="policy-page__intro">This is the standalone Jordan 2026 information website, organized locally by MENA and hosted on GitHub Pages. It does not contain a local registration form or collect participant details.</p>

      <section>
        <h2>Browsing this website</h2>
        <p>This site has no registration database, login, analytics scripts or advertising trackers. Fonts and images are served with the website. The motion control changes the current page’s animation state; it does not create an account or store participant information.</p>
        <p>Do not send national IDs, passports, passwords, NASA login credentials or sensitive documents to the local organizing team.</p>
      </section>

      <section>
        <h2>Website hosting</h2>
        <p>GitHub provides the hosting for this website. Information handled by the hosting service is covered by GitHub’s privacy statement.</p>
        <a className="text-link" href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noreferrer">GitHub privacy statement <ArrowUpRight aria-hidden="true" size={16} /></a>
      </section>

      <section>
        <h2>Official NASA registration is separate</h2>
        <p>Registration links take you to spaceappschallenge.org. This local website does not create, verify or replace an account on the official platform. The official platform’s privacy policy and participant terms apply there.</p>
        <a className="text-link" href={officialLinks.participantTerms} target="_blank" rel="noreferrer">Read official Participant Terms <ArrowUpRight aria-hidden="true" size={16} /></a>
      </section>

      <section>
        <h2>Questions</h2>
        <p>
          For privacy requests, contact the local organizer at{" "}
          <a href="mailto:contact@menaorg.com">contact@menaorg.com</a>. Do not send sensitive identity documents by email.
        </p>
      </section>

      <p className="policy-page__updated">Last updated: August 28, 2026</p>
    </article>
  );
}
