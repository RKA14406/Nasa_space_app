import type { Metadata } from "next";
import { Placeholder } from "@/components/Placeholder";
import { PlaceholderImage } from "@/components/PlaceholderImage";
import { Reveal } from "@/components/Reveal";
import { about } from "@/content/pages";
import { siteHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "NASA Space Apps Challenge, its 2026 Local Event in Jordan, MENA ORG as local organizer, the founder and the local leadership.",
  alternates: { canonical: siteHref("/about/") }
};

/**
 * ONE page. The brief first proposed MENA ORG, Founder and Local Leadership as
 * three separate sections; a later message merged them here. The later message
 * wins. See CONTENT_SPEC §1.a.
 */
export default function AboutPage() {
  return (
    <article className="content-page">
      <header className="page-head shell">
        <p className="eyebrow">LOCAL EVENT / JORDAN</p>
        <h1>{about.sections[0].heading}</h1>
        {about.sections[0].body.map((paragraph) => (
          <p className="page-head__intro" key={paragraph}>{paragraph}</p>
        ))}
      </header>

      {about.sections.slice(1).map((section) => (
        <section className="content-section shell" key={section.heading}>
          <Reveal>
            <h2>{section.heading}</h2>
            {section.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </Reveal>
        </section>
      ))}

      <section className="content-section shell person-section">
        <Reveal variant="image">
          <h2>{about.founder.heading}</h2>
          <div className="person">
            <PlaceholderImage id="about-founder" className="person__portrait" />
            <div className="person__copy">
              <p className="person__name">{about.founder.name}</p>
              <p className="person__role">{about.founder.role}</p>
              <p>{about.founder.bio}</p>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="content-section shell" id="leadership">
        <Reveal>
          <h2>{about.leadership.heading}</h2>
          <div className="person-grid">
            {about.leadership.people.map((person, index) => (
              <div className="person person--stacked" key={person.name}>
                <PlaceholderImage id={index === 0 ? "about-lead-amman" : "about-lead-aqaba"} className="person__portrait" />
                <div className="person__copy">
                  <p className="person__name">{person.name}</p>
                  <p className="person__role">{person.role}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="content-caption">{about.leadership.caption}</p>
        </Reveal>
      </section>

      <section className="content-section shell">
        <h2>Eligibility</h2>
        <Placeholder id="eligibility-local" />
      </section>
    </article>
  );
}
