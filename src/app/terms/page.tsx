import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Placeholder } from "@/components/Placeholder";
import { siteHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms and conditions for the NASA Space Apps Challenge Amman and Aqaba 2026 local event website.",
  alternates: { canonical: siteHref("/terms/") },
  robots: { index: false, follow: true }
};

/**
 * DELIBERATELY EMPTY OF LEGAL COPY.
 *
 * The registration form collects names, emails, phone numbers, employer and
 * free-text essays. The terms covering that need drafting and legal review, and
 * the client said the final wording must be approved before registration
 * launches. Writing plausible legal text here would be worse than writing
 * nothing: it would look reviewed. See CONTENT_SPEC §8.
 */
export default function TermsPage() {
  return (
    <article className="policy-page shell">
      <Link className="back-link" href="/"><ArrowLeft aria-hidden="true" size={17} /> Back to 2026</Link>
      <p className="eyebrow">LOCAL WEBSITE / TERMS</p>
      <h1>Terms &amp; Conditions</h1>
      <Placeholder id="legal-terms" />
      <section>
        <h2>Questions</h2>
        <p>
          Until this page is published, contact the local organizer at{" "}
          <a href="mailto:contact@menaorg.com">contact@menaorg.com</a> with any question about participation terms.
        </p>
      </section>
    </article>
  );
}
