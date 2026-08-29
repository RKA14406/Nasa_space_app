import type { Metadata } from "next";
import { Placeholder } from "@/components/Placeholder";
import Image from "next/image";
import { PlaceholderImage } from "@/components/PlaceholderImage";
import { assetPath } from "@/lib/site";
import { Reveal } from "@/components/Reveal";
import { gallery } from "@/content/pages";
import { siteHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Photographs from NASA Space Apps Challenge in Jordan: participants, teams, projects, mentors, judges and event moments in Amman and Aqaba.",
  alternates: { canonical: siteHref("/gallery/") }
};

export default function GalleryPage() {
  return (
    <article className="content-page">
      <header className="page-head shell">
        <p className="eyebrow">AMMAN & AQABA</p>
        <h1>{gallery.heading}</h1>
      </header>

      <section className="content-section shell">
        <Placeholder id={gallery.placeholder} />

        <ul className="tag-list">
          {gallery.subjects.map((subject) => (
            <li key={subject}>{subject}</li>
          ))}
        </ul>

        {/*
          Six slots at the real grid dimensions, so the layout is finished and
          dropping the photographs in causes no reflow. The count is provisional
          until the organizer's asset Drive is accessible.
        */}
        <Reveal variant="image">
          <div className="gallery-grid">
            {/*
              Every photograph here is from 2025 and is labelled as such. The
              2026 event has not happened, so an unlabelled photo on this page
              would read as a picture of it.
            */}
            {gallery.items.map((item) => (
              <figure className="gallery-item" key={item.src}>
                <Image src={assetPath(item.src)} alt={item.alt} width={1200} height={800} sizes="(max-width: 768px) 100vw, 33vw" />
                <figcaption className="gallery-item__year">{item.year}</figcaption>
              </figure>
            ))}
            {/* Slots still waiting on the organizer's asset Drive. */}
            {[0, 1].map((index) => (
              <PlaceholderImage id="gallery-item" key={`pending-${index}`} />
            ))}
          </div>
        </Reveal>
      </section>
    </article>
  );
}
