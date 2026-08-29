import type { Metadata } from "next";
import { Mail, Phone } from "lucide-react";
import { PlaceholderImage } from "@/components/PlaceholderImage";
import { contact } from "@/content/pages";
import { siteHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact MENA ORG, local organizer of NASA Space Apps Challenge in Amman and Aqaba.",
  alternates: { canonical: siteHref("/contact/") }
};

export default function ContactPage() {
  return (
    <article className="content-page">
      <header className="page-head shell">
        <p className="eyebrow">LOCAL ORGANIZER</p>
        <h1>{contact.heading}</h1>
        <p className="page-head__intro">{contact.organization}</p>
      </header>

      <section className="content-section shell">
        <ul className="contact-list">
          <li>
            <Phone aria-hidden="true" size={18} />
            <a href={`tel:${contact.phone.replace(/\s+/g, "")}`}>{contact.phone}</a>
          </li>
          <li>
            <Mail aria-hidden="true" size={18} />
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
          </li>
        </ul>

        {/*
          The brief gave a handle and a description of the LinkedIn page, but no
          URLs (open question 5). These render as text rather than as links that
          would guess at an address and could land on the wrong account.
        */}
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
