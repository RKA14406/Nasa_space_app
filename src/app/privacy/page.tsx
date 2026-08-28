import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { officialLinks } from "@/content/event";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Privacy information for local NASA Space Apps Challenge Jordan 2026 registration.",
  alternates: { canonical: "/privacy" }
};

export default function PrivacyPage() {
  return (
    <article className="policy-page shell">
      <Link className="back-link" href="/"><ArrowLeft aria-hidden="true" size={17} /> Back to 2026</Link>
      <p className="eyebrow">LOCAL WEBSITE / PRIVACY</p>
      <h1>Clear data.<br />Clear purpose.</h1>
      <p className="policy-page__intro">This notice explains the limited information collected through the standalone NASA Space Apps Challenge Jordan 2026 local website. The local database is operated by MENA for local-event coordination; it is not operated by NASA.</p>

      <section>
        <h2>What we collect</h2>
        <p>The local registration form records the participant name, contact email, optional phone/WhatsApp number, chosen city, adult/under-18 status, broad participant profile, skills/interests, team status, self-reported official Space Apps registration status, required guardian acknowledgement when applicable, and consent. We also store a one-way hash derived from the request network address for short-term abuse prevention.</p>
        <p>Do not submit national IDs, passports, exact birth dates, home addresses, passwords, NASA login credentials, or sensitive documents.</p>
      </section>

      <section>
        <h2>Why we collect it</h2>
        <p>MENA uses this information only to coordinate the Amman and Aqaba 2026 Local Events: participant communication, city-level planning, broad skill/team support, and compliance with the under-18 participation requirement.</p>
      </section>

      <section>
        <h2>Official NASA registration is separate</h2>
        <p>Submitting this local form does not create, verify, or replace an account on the official NASA Space Apps platform. NASA’s own privacy policy and participant terms apply when you use that platform.</p>
        <a className="text-link" href={officialLinks.participantTerms} target="_blank" rel="noreferrer">Read official Participant Terms <ArrowUpRight aria-hidden="true" size={16} /></a>
      </section>

      <section>
        <h2>Access, retention, and questions</h2>
        <p>Access should be limited to authorized local organizers. Registration exports contain personal information and must be stored securely. MENA should retain local records only as long as needed to coordinate and close the 2026 event, then securely delete them according to its operational requirements.</p>
        <p>
          For privacy requests, contact the local organizer at{" "}
          <a href="mailto:contact@menaorg.com">contact@menaorg.com</a>. Do not send sensitive identity documents by email.
        </p>
      </section>

      <p className="policy-page__updated">Last updated: August 27, 2026</p>
    </article>
  );
}
