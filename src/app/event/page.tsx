import type { Metadata } from "next";
import { Placeholder } from "@/components/Placeholder";
import { PlaceholderImage } from "@/components/PlaceholderImage";
import { Reveal } from "@/components/Reveal";
import { eventPage } from "@/content/pages";
import { siteHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "The Event",
  description: "A two-day innovation experience in Amman and Aqaba on 13–14 November 2026: what happens, who can take part, and the event details.",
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

      <section className="content-section shell">
        <Reveal>
          <h2>{eventPage.details.heading}</h2>
          <dl className="detail-list">
            {eventPage.details.rows.map((row) => (
              <div className="detail-list__row" key={row.label}>
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
            <div className="detail-list__row">
              <dt>Agenda</dt>
              <dd><Placeholder id="agenda" /></dd>
            </div>
          </dl>
        </Reveal>
      </section>

      <section className="content-band">
        <PlaceholderImage id="event-band-participants" className="content-band__image" />
      </section>

      <section className="content-section shell">
        <Reveal>
          <h2>{eventPage.who.heading}</h2>
          <div className="card-grid">
            {eventPage.who.groups.map((group) => (
              <div className="card" key={group}>{group}</div>
            ))}
          </div>
          <p className="content-caption">{eventPage.who.closing}</p>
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
    </article>
  );
}
