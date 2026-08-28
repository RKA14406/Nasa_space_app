import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { event, officialLinks } from "@/content/event";
import { assetPath } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__grid shell">
        <div className="site-footer__identity">
          <Image src={assetPath("/images/brand/space-apps-color-white.svg")} width={190} height={76} alt="NASA Space Apps Challenge" />
          <p>{event.statement}<br />Amman + Aqaba / {event.dates}</p>
          <div className="site-footer__organizer"><Image src={assetPath("/images/organizer/mena-logo-official.png")} width={512} height={768} alt="MENA" /><span>LOCAL ORGANIZER<br /><strong>Jordan Local Events</strong></span></div>
        </div>
        <div>
          <div className="footer-label">Jordan site</div>
          <Link href="/register">Registration guide</Link>
          <Link href="/2025">2025 archive</Link>
          <Link href="/privacy">Privacy</Link>
        </div>
        <div>
          <div className="footer-label">Official Space Apps</div>
          <a href={officialLinks.global} target="_blank" rel="noreferrer">Global website <ArrowUpRight aria-hidden="true" size={15} /></a>
          <a href={officialLinks.participantTerms} target="_blank" rel="noreferrer">Participant terms <ArrowUpRight aria-hidden="true" size={15} /></a>
          <a href={officialLinks.resources} target="_blank" rel="noreferrer">Resources <ArrowUpRight aria-hidden="true" size={15} /></a>
        </div>
      </div>
      <div className="site-footer__legal shell">
        <p>Independent local-event website operated by MENA. Registration takes place on the official platform at spaceappschallenge.org; this website does not collect participant details.</p>
        <p>© 2026 MENA / Jordan Local Event</p>
      </div>
    </footer>
  );
}
