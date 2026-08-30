import type { Metadata } from "next";
import Link from "next/link";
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
                {/*
                  The official Space Apps locale mark for this city, supplied by
                  the organizer. It names the city itself, so it belongs on the
                  card rather than in a generic header.
                */}
                <PlaceholderImage
                  id={index === 0 ? "logo-spaceapps-amman" : "logo-spaceapps-aqaba"}
                  className="location-card__mark"
                />
                {/*
                  The city name IS the card now. The client removed the
                  photographs on 30 August 2026 and asked for a typographic
                  treatment, so this carries the visual weight a photo used to.
                */}
                <h2>{card.city}</h2>
                <p className="location-card__lead">{card.lead.name}</p>
                <p className="location-card__role">{card.lead.role}</p>
                <dl className="location-card__facts">
                  <div>
                    <dt>Location</dt>
                    <dd>{card.location}</dd>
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
