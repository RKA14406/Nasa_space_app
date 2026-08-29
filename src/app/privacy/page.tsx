import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { officialLinks } from "@/content/event";
import { Placeholder } from "@/components/Placeholder";
import { siteHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Privacy information for the NASA Space Apps Challenge Amman and Aqaba 2026 website.",
  alternates: { canonical: siteHref("/privacy/") },
  robots: { index: false, follow: true }
};

export default function PrivacyPage() {
  return (
    <article className="policy-page shell">
      <Link className="back-link" href="/"><ArrowLeft aria-hidden="true" size={17} /> Back to 2026</Link>
      <p className="eyebrow">LOCAL WEBSITE / PRIVACY</p>
      <h1>Clear data.<br />Clear purpose.</h1>
      {/*
        This page used to describe a website that collected nothing. The
        registration form changed that: the site now collects names, emails,
        phone numbers, employer and free-text essays. The rewrite needs legal
        review and is deliberately not drafted here — plausible-looking privacy
        copy would be worse than none, because it would look reviewed.
        See CONTENT_SPEC §8.
      */}
      <p className="policy-page__intro">This is the Amman and Aqaba 2026 local event website, organized by MENA ORG and hosted on GitHub Pages. It now includes a registration form, and this policy is being rewritten to describe what that form collects.</p>
      <Placeholder id="legal-privacy" />

      <section>
        <h2>Browsing this website</h2>
        <p>This site has no login, analytics scripts or advertising trackers, and no database of its own: the registration form sends what you enter to a separate service operated by MENA ORG. Fonts and images are served with the website. The motion control changes the current page’s animation state; it does not create an account or store participant information.</p>
        <p>Do not send national IDs, passports, passwords, NASA login credentials or sensitive documents to the local organizing team.</p>
      </section>

      <section>
        <h2>Website hosting</h2>
        <p>GitHub provides the hosting for this website. Information handled by the hosting service is covered by GitHub’s privacy statement.</p>
        <a className="text-link" href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noreferrer">GitHub privacy statement <ArrowUpRight aria-hidden="true" size={16} /></a>
      </section>

      <section>
        <h2>Official NASA registration is separate</h2>
        <p>Registering on this website does not create, verify or replace an account on the official platform at spaceappschallenge.org, and official registration is required to take part. The official platform’s privacy policy and participant terms apply there.</p>
        <a className="text-link" href={officialLinks.participantTerms} target="_blank" rel="noreferrer">Read official Participant Terms <ArrowUpRight aria-hidden="true" size={16} /></a>
      </section>

      <section>
        <h2>Questions</h2>
        <p>
          For privacy requests, contact the local organizer at{" "}
          <a href="mailto:contact@menaorg.com">contact@menaorg.com</a>. Do not send sensitive identity documents by email.
        </p>
      </section>

      <p className="policy-page__updated">Last updated: August 29, 2026 — pending legal review</p>
    </article>
  );
}
