import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { officialLinks } from "@/content/event";
import { privacy, privacyUpdated } from "@/content/legal";
import { siteHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How MENA ORG handles the information collected when you register for NASA Space Apps Challenge Amman and Aqaba 2026.",
  alternates: { canonical: siteHref("/privacy/") },
  robots: { index: false, follow: true }
};

/**
 * The copy lives in src/content/legal.ts, where every factual claim is tied to
 * the backend that makes it true — the field list, the hashed identifiers, the
 * hosting region. `legal-privacy` stays a launch blocker: this is drafted, not
 * reviewed, and noindex until it is.
 */
export default function PrivacyPage() {
  return (
    <article className="policy-page shell">
      <Link className="back-link" href="/"><ArrowLeft aria-hidden="true" size={17} /> Back to 2026</Link>
      <p className="eyebrow">LOCAL WEBSITE / PRIVACY</p>
      <h1>Clear data.<br />Clear purpose.</h1>
      <p className="policy-page__intro">{privacy.intro}</p>

      {privacy.sections.map((section) => (
        <section key={section.heading}>
          <h2>{section.heading}</h2>
          {section.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {section.heading === "Who is responsible" ? (
            <a className="text-link" href={officialLinks.participantTerms} target="_blank" rel="noreferrer">
              Official NASA Space Apps participant terms <ArrowUpRight aria-hidden="true" size={16} />
            </a>
          ) : null}
          {section.heading === "What the registration form collects" ? (
            <Link className="text-link" href="/terms/">Read the Terms &amp; Conditions</Link>
          ) : null}
        </section>
      ))}

      <p className="policy-page__updated">Last updated: {privacyUpdated}</p>
    </article>
  );
}
