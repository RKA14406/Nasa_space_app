import type { Metadata } from "next";
import Link from "next/link";
import { PlaceholderValue } from "@/components/Placeholder";
import { PlaceholderImage } from "@/components/PlaceholderImage";
import { Reveal } from "@/components/Reveal";
import { locations } from "@/content/pages";
import { siteHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "Locations",
  description: "Choose your location: the Amman and Aqaba local events, their Local Leads, and how to register for each.",
  alternates: { canonical: siteHref("/locations/") }
};

export default function LocationsPage() {
  return (
    <article className="content-page">
      <header className="page-head shell">
        <p className="eyebrow">AMMAN & AQABA</p>
        <h1>{locations.heading}</h1>
      </header>

      <section className="content-section shell">
        <div className="location-grid">
          {locations.cards.map((card, index) => (
            <Reveal variant="image" key={card.localEvent}>
              <article className="location-card">
                <PlaceholderImage id={index === 0 ? "location-card-amman" : "location-card-aqaba"} />
                <h2>{card.city}</h2>
                <p className="location-card__lead">{card.lead.name}</p>
                <p className="location-card__role">{card.lead.role}</p>
                <dl className="location-card__facts">
                  <div>
                    <dt>Location</dt>
                    <dd>{card.location}</dd>
                  </div>
                  <div>
                    <dt>Venue</dt>
                    <dd><PlaceholderValue id={card.venuePlaceholder} /></dd>
                  </div>
                  <div>
                    <dt>Map</dt>
                    <dd><PlaceholderValue id={card.mapPlaceholder} /></dd>
                  </div>
                </dl>
                {/*
                  The city choice must be explicit and carried into the
                  submitted data, so the link pre-selects it rather than
                  dropping the participant into a blank form. Phase 4 reads it.
                */}
                <Link className="button button--primary" href={`/register/?location=${card.localEvent}`}>
                  {locations.registerLabel} — {card.city}
                </Link>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
    </article>
  );
}
