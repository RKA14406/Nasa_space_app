import type { Metadata } from "next";
import { Suspense } from "react";
import { ConfirmationDetails } from "@/components/ConfirmationDetails";
import { OfficialRegistrationNotice } from "@/components/OfficialRegistrationNotice";
import { confirmation } from "@/content/pages";
import { siteHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "Registration received",
  description: "Your registration for NASA Space Apps Challenge Amman & Aqaba 2026 has been received.",
  alternates: { canonical: siteHref("/register/confirmation/") },
  robots: { index: false, follow: true }
};

/**
 * The confirmation page carries the single most important message on the site:
 * official NASA registration is a SEPARATE MANDATORY step. It sits directly
 * under the confirmation heading, above everything else, because the top risk
 * in this project is a participant who registers locally, believes they are
 * done, and never completes the global registration.
 *
 * The backend's confirmation email carries the same message. Change one and you
 * must change the other. See docs/CONTENT_SPEC.md §6.
 */
export default function ConfirmationPage() {
  return (
    <article className="content-page confirmation-page">
      <header className="page-head shell">
        <p className="eyebrow">REGISTRATION</p>
        <h1>{confirmation.heading}</h1>
        <p className="page-head__intro">{confirmation.thanks}</p>
        <Suspense fallback={null}>
          <ConfirmationDetails />
        </Suspense>
        <p className="confirmation-page__submitted">{confirmation.submitted}</p>
      </header>

      <section className="content-section shell">
        <OfficialRegistrationNotice />
      </section>
    </article>
  );
}
