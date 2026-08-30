import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { archive2025 } from "@/content/event";
import { archiveIntro, experience2025, gallery } from "@/content/pages";
import { Reveal } from "@/components/Reveal";
import { assetPath, siteHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "Amman 2025 Archive",
  description: "Archive of NASA Space Apps Challenge Amman 2025, including verified photography and the three winning teams.",
  alternates: { canonical: siteHref("/2025/") }
};

export default function ArchivePage() {
  return (
    <div className="archive-page">
      <section className="archive-hero">
        <Image src={assetPath("/images/2025/2025-group-social.webp")} alt="Organizers and collaborators at NASA Space Apps Challenge Amman 2025" fill priority sizes="100vw" />
        <div className="archive-hero__wash" />
        <div className="shell archive-hero__inner">
          <Link className="back-link" href="/"><ArrowLeft aria-hidden="true" size={17} /> Back to 2026</Link>
          <p className="eyebrow">ARCHIVE / PREVIOUS EDITION</p>
          <h1>AMMAN<br /><strong>2025</strong></h1>
          <p>{archive2025.title}</p>
        </div>
      </section>

      <section className="archive-intro section section--light">
        <div className="shell archive-intro__grid">
          <div className="section-marker"><span>01</span> THE EDITION</div>
          {/* Client copy, 30 August 2026, verbatim. */}
          <h2>{archiveIntro.heading}</h2>
          <div>
            <p className="lead-copy">{archiveIntro.subhead}</p>
            <p>{archiveIntro.body}</p>
          </div>
        </div>
      </section>

      {/* Client brief §12, verbatim. The stats describe 2025 and stay on /2025. */}
      <section className="archive-experience section" aria-labelledby="experience-title">
        <div className="shell">
          <div className="section-marker section-marker--dark"><span>02</span> THE NUMBERS</div>
          <h2 id="experience-title">{experience2025.heading}</h2>
          {experience2025.intro.map((paragraph) => (
            <p className="archive-experience__intro" key={paragraph}>{paragraph}</p>
          ))}
          <dl className="stat-row">
            {experience2025.stats.map((stat) => (
              <div className="stat" key={stat.label}>
                <dt className="stat__value">{stat.value}</dt>
                <dd className="stat__label">
                  {stat.label}
                  {"detail" in stat ? <span className="stat__detail">{stat.detail}</span> : null}
                </dd>
              </div>
            ))}
          </dl>
          {/*
            Was a single band image. The client asked for several. Each carries
            its year, which is how 2025 imagery stays distinct from a 2026 event
            that has not happened. Drawn from the tail of gallery.items so it
            does not repeat the six shown further down this page.
          */}
          <div className="archive-experience__grid">
            {gallery.items.slice(6, 10).map((item) => (
              <figure className="gallery-item" key={item.src}>
                <Image src={assetPath(item.src)} alt={item.alt} width={1200} height={800} sizes="(max-width: 768px) 50vw, 25vw" />
                <figcaption className="gallery-item__year">{item.year}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="archive-winners section" aria-labelledby="winners-title">
        <div className="shell archive-winners__header"><div className="section-marker section-marker--dark"><span>02</span> LOCAL RESULTS</div><h2 id="winners-title">2025 winning teams.</h2></div>
        <div className="archive-winners__grid shell">
          {archive2025.winners.map((winner) => (
            <article key={winner.team}>
              <Reveal variant="soft" className="archive-winner__image"><Image src={assetPath(winner.image)} alt={`${winner.team}, a winning team at NASA Space Apps Challenge Amman 2025`} fill sizes="(max-width: 768px) 100vw, 33vw" /></Reveal>
              <span>{winner.place}</span><h3>{winner.team}</h3><p>{winner.place === "01" ? "First place" : winner.place === "02" ? "Second place" : "Third place"}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="archive-gallery section section--light" aria-labelledby="gallery-title">
        <div className="shell archive-gallery__header"><div className="section-marker"><span>03</span> IN THE ROOM</div><h2 id="gallery-title">Build. Test. Share.</h2></div>
        <div className="archive-gallery__grid shell">
          <Reveal variant="soft"><Image src={assetPath("/images/2025/2025-hacking.webp")} alt="Participants collaborating at laptops during the 2025 Amman event" fill sizes="(max-width: 768px) 100vw, 58vw" /></Reveal>
          <Reveal variant="soft"><Image src={assetPath("/images/2025/2025-vr.webp")} alt="Participant testing a virtual reality experience at the 2025 Amman event" fill sizes="(max-width: 768px) 100vw, 42vw" /></Reveal>
        </div>
        {/*
          Four further 2025 photographs, from the page of the partnership deck
          headed "NASA Space Apps Challenge 2025". Provenance matters here: the
          deck also contains MENA ORG photographs from other events, and those
          are deliberately not used anywhere. See ASSET_SOURCES.md.
        */}
        <div className="archive-gallery__grid archive-gallery__grid--wide shell">
          {gallery.items.slice(0, 6).map((item) => (
            <Reveal variant="soft" key={item.src}>
              <Image src={assetPath(item.src)} alt={item.alt} width={1200} height={800} sizes="(max-width: 768px) 100vw, 33vw" />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="archive-return"><div className="shell"><span>NOW / 2026</span><h2>The Next Frontier<br />is ahead.</h2><Link className="button button--primary" href="/register">Register for 2026 <ArrowRight aria-hidden="true" /></Link></div></section>
    </div>
  );
}
