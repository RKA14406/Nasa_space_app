import type { Metadata } from "next";
import { faq } from "@/content/pages";
import { siteHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about NASA Space Apps Challenge in Amman and Aqaba 2026.",
  alternates: { canonical: siteHref("/faq/") }
};

/**
 * The brief supplied the ten questions and none of the answers. The questions
 * are worth publishing on their own — they tell a visitor what the event covers
 * — but the answers are not invented: three of them depend on venues, challenge
 * statements and judging criteria that are genuinely undecided.
 */
export default function FaqPage() {
  return (
    <article className="content-page">
      <header className="page-head shell">
        <p className="eyebrow">PARTICIPANT INFORMATION</p>
        <h1>{faq.heading}</h1>
      </header>

      <section className="content-section shell">
        {/*
          Questions only. The client supplied the ten questions and none of the
          answers, and the placeholder boxes that stood in for them were removed.
          A <dl> with no <dd> is invalid, so this is a plain list — and inventing
          answers to "Where will the event take place?" or "How are projects
          judged?" would be worse than leaving them open, because venues and
          judging criteria are genuinely undecided.
        */}
        <ul className="faq-list faq-list--questions">
          {faq.entries.map((entry) => (
            <li key={entry.question}>{entry.question}</li>
          ))}
        </ul>
        <p className="content-caption">
          Answers are published here as details are confirmed. In the meantime, ask us directly at{" "}
          <a className="text-link" href="mailto:contact@menaorg.com">contact@menaorg.com</a>.
        </p>
      </section>
    </article>
  );
}
