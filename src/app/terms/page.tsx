import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { officialLinks } from "@/content/event";
import { terms, termsUpdated } from "@/content/legal";
import { siteHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms and conditions for the NASA Space Apps Challenge Amman and Aqaba 2026 local event.",
  alternates: { canonical: siteHref("/terms/") },
  robots: { index: false, follow: true }
};

/**
 * The copy lives in src/content/legal.ts, which records what it is: standard
 * participation wording, written at the client's instruction, NOT reviewed by a
 * lawyer. `legal-terms` stays a launch blocker in the placeholder registry —
 * the page is no longer empty, but the review has not happened.
 *
 * Still noindex, for the same reason.
 */
export default function TermsPage() {
  return (
    <article className="policy-page shell">
      <Link className="back-link" href="/"><ArrowLeft aria-hidden="true" size={17} /> Back to 2026</Link>
      <p className="eyebrow">LOCAL WEBSITE / TERMS</p>
      <h1>Terms &amp; Conditions</h1>
      <p className="policy-page__intro">{terms.intro}</p>

      {terms.sections.map((section) => (
        <section key={section.heading}>
          <h2>{section.heading}</h2>
          {section.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {section.heading === "Official NASA registration is separate, and required" ? (
            <a className="text-link" href={officialLinks.register} target="_blank" rel="noreferrer">
              Register on the official NASA Space Apps platform <ArrowUpRight aria-hidden="true" size={16} />
            </a>
          ) : null}
          {section.heading === "Your work" ? (
            <a className="text-link" href={officialLinks.participantTerms} target="_blank" rel="noreferrer">
              Official NASA Space Apps participant terms <ArrowUpRight aria-hidden="true" size={16} />
            </a>
          ) : null}
          {section.heading === "The information you give us" ? (
            <Link className="text-link" href="/privacy/">Read the Privacy Policy</Link>
          ) : null}
        </section>
      ))}

      <p className="policy-page__updated">Last updated: {termsUpdated}</p>
    </article>
  );
}
