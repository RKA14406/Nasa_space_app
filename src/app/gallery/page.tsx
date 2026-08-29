import type { Metadata } from "next";
import { Placeholder } from "@/components/Placeholder";
import { PlaceholderImage } from "@/components/PlaceholderImage";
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
            {[0, 1, 2, 3, 4, 5].map((index) => (
              <PlaceholderImage id="gallery-item" key={index} />
            ))}
          </div>
        </Reveal>
      </section>
    </article>
  );
}
