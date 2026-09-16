import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PlaceholderImage } from "@/components/PlaceholderImage";
import { Reveal } from "@/components/Reveal";
import { officialLinks } from "@/content/event";
import { challenges, eventPage, locations } from "@/content/pages";
import { siteHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "The Event",
  description: "The 13–14 November 2026 event, Amman and Aqaba locations, and official 2026 challenge updates.",
  alternates: { canonical: siteHref("/event/") }
};

export default function EventPage() {
  return (
    <article className="content-page">
      <header className="page-head shell">
        <p className="eyebrow">13–14 NOVEMBER 2026</p>
        <h1>{eventPage.heading}</h1>
        <p className="page-head__intro">{eventPage.subheading}</p>
      </header>

      <section className="content-section shell">
        <Reveal>
          <h2>{eventPage.participantsWillLabel}</h2>
          <ul className="marker-list">
            {eventPage.participantsWill.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section className="content-section shell" id="event-details">
        <Reveal>
          <h2>{eventPage.details.heading}</h2>
          <dl className="detail-list">
            {eventPage.details.rows.map((row) => (
              <div className="detail-list__row" key={row.label}>
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      <section className="content-band">
        <PlaceholderImage id="event-band-participants" className="content-band__image" />
      </section>

      <section className="content-section participant-section shell">
        <Reveal>
          <div className="participant-layout">
            <h2>{eventPage.who.heading}</h2>
            <ul className="participant-list">
              {eventPage.who.groups.map((group) => (
                <li key={group}>{group}</li>
              ))}
            </ul>
            <p className="content-caption">{eventPage.who.closing}</p>
          </div>
        </Reveal>
      </section>

      <section className="content-band">
        <PlaceholderImage id="event-band-hackathon" className="content-band__image" />
      </section>

      <section className="content-section shell">
        <Reveal>
          <h2>{eventPage.hackathon.heading}</h2>
          <ol className="step-list">
            {eventPage.hackathon.steps.map((step) => (
              <li key={step.number}>
                <span className="step-list__number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.detail}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      <section className="content-section shell" id="locations" aria-labelledby="locations-title">
        <p className="eyebrow">AMMAN &amp; AQABA</p>
        <h2 id="locations-title">{locations.heading}</h2>
        <div className="location-grid">
          {locations.cards.map((card, index) => (
            <Reveal variant="image" key={card.localEvent}>
              <article className="location-card">
                <PlaceholderImage
                  id={index === 0 ? "logo-spaceapps-amman" : "logo-spaceapps-aqaba"}
                  className="location-card__mark"
                />
                <h3>{card.city}</h3>
                <p className="location-card__lead">{card.lead.name}</p>
                <p className="location-card__role">{card.lead.role}</p>
                <dl className="location-card__facts">
                  <div><dt>Location</dt><dd>{card.location}</dd></div>
                  <div><dt>Participation</dt><dd>{card.participation}</dd></div>
                </dl>
                <Link className="button button--primary" href={`/register/?location=${card.localEvent}`}>
                  {locations.registerLabel} — {card.city}
                </Link>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="content-section shell" id="challenges" aria-labelledby="challenges-title">
        <p className="eyebrow">COMING SOON</p>
        <h2 id="challenges-title">{challenges.heading}</h2>
        <p className="page-head__intro">
          Challenge statements are written and released by NASA for every Space Apps edition. When the 2026 statements
          are published, they will appear here for the Amman and Aqaba local events.
        </p>
        <p className="challenge-statement">
          Challenge statements will be published here once NASA releases them.
        </p>
        <a className="text-link" href={officialLinks.register} target="_blank" rel="noreferrer">
          Follow the official 2026 challenge announcements <ArrowUpRight aria-hidden="true" size={16} />
        </a>
      </section>
    </article>
  );
}
