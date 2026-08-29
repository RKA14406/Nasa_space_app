import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Mail, Phone } from "lucide-react";
import { officialLinks } from "@/content/event";
import { footer } from "@/content/navigation";
import { contact } from "@/content/pages";
import { assetPath } from "@/lib/site";

/**
 * Client brief §18. The link list is the client's own order and is deliberately
 * NOT the same list as the nav — it adds Registration and 2025 Experience. Do
 * not deduplicate them against each other. See CONTENT_SPEC §1.d.
 */
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__grid shell">
        <div className="site-footer__identity">
          <Image src={assetPath("/images/brand/space-apps-color-white.svg")} width={190} height={76} alt="NASA Space Apps Challenge" />
          <p>
            {footer.title[0]}
            <br />
            {footer.title[1]}
          </p>
          <div className="site-footer__organizer">
            <Image src={assetPath("/images/organizer/mena-logo-official.png")} width={512} height={768} alt="MENA ORG" />
            <span>
              LOCAL ORGANIZER
              <br />
              <strong>{footer.organizer}</strong>
            </span>
          </div>
        </div>

        <div>
          <div className="footer-label">Jordan site</div>
          {footer.links.map((link) => (
            <Link href={link.href} key={link.href}>
              {link.label}
            </Link>
          ))}
        </div>

        <div>
          <div className="footer-label">Official Space Apps</div>
          <a href={officialLinks.global} target="_blank" rel="noreferrer">Global website <ArrowUpRight aria-hidden="true" size={15} /></a>
          <a href={officialLinks.participantTerms} target="_blank" rel="noreferrer">Participant terms <ArrowUpRight aria-hidden="true" size={15} /></a>
          <a href={officialLinks.resources} target="_blank" rel="noreferrer">Resources <ArrowUpRight aria-hidden="true" size={15} /></a>
        </div>

        <div>
          <div className="footer-label">Contact</div>
          <a href={`mailto:${contact.email}`}><Mail aria-hidden="true" size={15} /> {contact.email}</a>
          <a href={`tel:${contact.phone.replace(/\s+/g, "")}`}><Phone aria-hidden="true" size={15} /> {contact.phone}</a>
          {footer.legalLinks.map((link) => (
            <Link href={link.href} key={link.href}>
              {link.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="site-footer__legal shell">
        {/*
          This paragraph used to say the site "does not collect participant
          details". That stopped being true when the registration form shipped.
          What has NOT changed is that official NASA registration is separate
          and mandatory — see CONTENT_SPEC §6.
        */}
        <p>
          Independent local-event website operated by MENA ORG. Registering here does not replace registration on the
          official platform at spaceappschallenge.org, which is required to take part.
        </p>
        <p>{footer.copyright}</p>
      </div>
    </footer>
  );
}
