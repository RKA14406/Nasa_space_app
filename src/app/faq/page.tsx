import type { Metadata } from "next";
import { Placeholder } from "@/components/Placeholder";
import { faq } from "@/content/pages";
import { siteHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about NASA Space Apps Challenge in Amman and Aqaba 2026.",
  alternates: { canonical: siteHref("/faq/") }
};

/**
 * The brief supplied the ten questions and none of the answers, so every answer
 * routes through the placeholder registry. Writing plausible answers here would
 * be inventing information the client has not approved — three of them depend
 * on venues, challenge statements and judging criteria nobody has yet.
 */
export default function FaqPage() {
  return (
    <article className="content-page">
      <header className="page-head shell">
        <p className="eyebrow">PARTICIPANT INFORMATION</p>
        <h1>{faq.heading}</h1>
      </header>

      <section className="content-section shell">
        <dl className="faq-list">
          {faq.entries.map((entry) => (
            <div className="faq-list__entry" key={entry.question}>
              <dt>{entry.question}</dt>
              <dd><Placeholder id={entry.answer} /></dd>
            </div>
          ))}
        </dl>
      </section>
    </article>
  );
}
