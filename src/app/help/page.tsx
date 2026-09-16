import type { Metadata } from "next";
import { Mail, Phone } from "lucide-react";
import { PlaceholderImage } from "@/components/PlaceholderImage";
import { contact, faq } from "@/content/pages";
import { siteHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "Help",
  description: "Frequently asked questions and contact details for the NASA Space Apps Challenge local events in Amman and Aqaba.",
  alternates: { canonical: siteHref("/help/") }
};

export default function HelpPage() {
  return (
    <article className="content-page">
      <header className="page-head shell">
        <p className="eyebrow">PARTICIPANT INFORMATION</p>
        <h1>HELP</h1>
      </header>

      <section className="content-section shell" id="faq" aria-labelledby="faq-title">
        <h2 id="faq-title">{faq.heading}</h2>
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

      <section className="content-section shell" id="contact" aria-labelledby="contact-title">
        <p className="eyebrow">LOCAL ORGANIZER</p>
        <h2 id="contact-title">{contact.heading}</h2>
        <p className="page-head__intro">{contact.organization}</p>
        <ul className="contact-list">
          <li><Phone aria-hidden="true" size={18} /><a href={`tel:${contact.phone.replace(/\s+/g, "")}`}>{contact.phone}</a></li>
          <li><Mail aria-hidden="true" size={18} /><a href={`mailto:${contact.email}`}>{contact.email}</a></li>
        </ul>
        <ul className="contact-list contact-list--social">
          {contact.social.map((account) => (
            <li key={account.network}>
              <span className="contact-list__network">{account.network}</span>
              {account.href ? (
                <a href={account.href} target="_blank" rel="noreferrer">{account.handle}</a>
              ) : (
                <span>{account.handle}</span>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="content-band">
        <PlaceholderImage id="contact-band" className="content-band__image" />
      </section>
    </article>
  );
}
