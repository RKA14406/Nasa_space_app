import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Globe2 } from "lucide-react";
import { OrbitTimeline } from "@/components/OrbitTimeline";
import { Reveal } from "@/components/Reveal";
import { Starfield } from "@/components/Starfield";
import { HeroExperience } from "@/components/HeroExperience";
import { PortraitScene } from "@/components/PortraitScene";
import { event, leads, officialLinks, participationSteps } from "@/content/event";
import { about, eventPage, experience2025, home } from "@/content/pages";
import { PlaceholderImage } from "@/components/PlaceholderImage";
import { assetPath } from "@/lib/site";

export default function HomePage() {
  return (
    <>
      <HeroExperience>
        <Starfield />
        <div className="hero__orbital" aria-hidden="true">
          <svg viewBox="0 0 900 900">
            <circle className="hero__orbit-guide" cx="450" cy="450" r="330" />
            <ellipse className="hero__orbit-guide" cx="450" cy="450" rx="390" ry="200" transform="rotate(-32 450 450)" />
            <path className="hero__trajectory" d="M90 662 C30 410 358 147 655 227 S882 626 550 702" pathLength="1" />
            <path className="hero__crosshair" d="M435 450H465 M450 435V465" />
          </svg>
          <div className="hero__satellite"><span /></div>
        </div>
        <div className="hero__coordinate hero__coordinate--top">31.9539° N / 35.9106° E</div>
        <div className="hero__coordinate hero__coordinate--side">LOCAL EVENT / JORDAN</div>
        <div className="hero__inner shell">
          <div className="hero__kicker">
            <span>NASA SPACE APPS CHALLENGE</span>
            <span>JORDAN / 2026</span>
          </div>
          {/*
            The client's hero copy, verbatim. This replaces "THE NEXT /
            FRONTIER", which DESIGN.md's August 27 note asked to preserve — the
            brief is newer and names the event instead of the theme. The theme
            keeps its own section below, so it is moved rather than lost.
            Recorded as an override in CONTENT_SPEC §0.8.
          */}
          <div className="hero__title-wrap">
            <h1 id="hero-title">
              <span data-hero-line>{home.title[0]}</span>
              <strong data-hero-line>{home.title[1]}</strong>
            </h1>
            <p className="hero__intro">{home.intro}</p>
          </div>
          <div className="hero__facts">
            <div><span>WHEN</span><strong>{home.dates}</strong></div>
            <div><span>WHERE</span><strong>{home.location}</strong></div>
          </div>
          <div className="hero__actions">
            <Link className="button button--primary" href={home.actions[0].href}>{home.actions[0].label} <ArrowRight aria-hidden="true" size={18} /></Link>
            <Link className="button button--ghost" href={home.actions[1].href}>{home.actions[1].label} <ArrowDown aria-hidden="true" size={18} /></Link>
          </div>
          <p className="hero__statement">{event.statement}</p>
          {/*
            The brief asks for the logos to be clearly visible on the hero. The
            official Space Apps mark is in the header on every page; this adds
            the organizer's, explicitly labelled. AGENTS.md forbids any wording
            or placement implying MENA ORG is NASA, so the label is part of the
            lockup rather than a caption that could be cropped away from it.
          */}
          <div className="hero__marks">
            <PlaceholderImage id="logo-spaceapps-amman" className="hero__mark" />
            <PlaceholderImage id="logo-spaceapps-aqaba" className="hero__mark" />
          </div>
          {/*
            The organizer mark is kept in its own lockup with the words that
            name it. AGENTS.md forbids any placement where MENA ORG could read
            as NASA, so the label is part of the group, not a caption beside it.
          */}
          <div className="hero__organizer">
            <span>Organized by</span>
            <PlaceholderImage id="logo-mena" className="hero__organizer-mark" />
            <strong>MENA ORG</strong>
          </div>
          <div className="hero__signal" aria-hidden="true"><span /> OPEN DATA. CONNECTED MINDS.</div>
        </div>
      </HeroExperience>

      <section className="about section section--light" id="mission" aria-labelledby="about-title">
        <div className="shell about__grid">
          <div className="section-marker"><span>01</span> GLOBAL MISSION</div>
          <Reveal className="about__headline">
            <h2 id="about-title">{about.sections[0].heading}</h2>
          </Reveal>
          <Reveal className="about__copy">
            <p className="lead-copy">{about.sections[0].body[0]}</p>
            <p>{about.sections[1].body[0]}</p>
            <Link className="text-link" href="/about/">Read about MENA ORG and the local leadership <ArrowRight aria-hidden="true" size={17} /></Link>
          </Reveal>
          <div className="about__axis" aria-hidden="true"><Globe2 /><span>OPEN DATA / GLOBAL COLLABORATION</span></div>
        </div>
      </section>

      <section className="frontier section" id="frontier" aria-labelledby="frontier-title">
        <Starfield quiet className="starfield--continuity" />
        <div className="section-continuity" aria-hidden="true" />
        <div className="frontier__grid shell">
          <div className="section-marker section-marker--dark"><span>02</span> 2026 THEME</div>
          <Reveal className="frontier__copy">
            <p className="eyebrow">A NEW DIRECTION FOR OPEN INNOVATION</p>
            <h2 id="frontier-title">The Next Frontier</h2>
            <p>This year, participants will develop tools that benefit humanity and contribute to the science and technology propelling us forward.</p>
          </Reveal>
          <div className="frontier__destinations" aria-label="Moon, Mars and beyond">
            <Reveal><span>01</span><strong>MOON</strong></Reveal>
            <Reveal><span>02</span><strong>MARS</strong></Reveal>
            <Reveal><span>03</span><strong>BEYOND</strong></Reveal>
          </div>
        </div>
      </section>

      {/* Brief §3, in summary. The full list lives on /event. */}
      <section className="home-event section" id="the-event" aria-labelledby="home-event-title">
        <div className="shell home-event__grid">
          <div className="section-marker section-marker--dark"><span>03</span> THE EVENT</div>
          <Reveal>
            <h2 id="home-event-title">{eventPage.subheading}</h2>
            <p className="lead-copy">{eventPage.participantsWillLabel}</p>
            <ul className="marker-list">
              {eventPage.participantsWill.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <Link className="text-link" href="/event/">See the full two-day experience <ArrowRight aria-hidden="true" size={17} /></Link>
          </Reveal>
        </div>
        <div className="home-band home-band--inset">
          <PlaceholderImage id="home-about-teaser" />
        </div>
      </section>

      <section className="journey section" id="journey" aria-labelledby="journey-title">
        <div className="shell">
          <div className="journey__header">
            <div className="section-marker section-marker--dark"><span>03</span> 2026 JOURNEY</div>
            <Reveal><h2 id="journey-title">From first signal<br />to global stage.</h2></Reveal>
            <p>Milestones from the current 2026 participant journey. Challenge statements will be linked only when officially released.</p>
          </div>
          <OrbitTimeline />
          <div className="journey-handoff"><span>GLOBAL JOURNEY. LOCAL CONNECTION.</span><a className="text-link" href="#jordan">Continue to Jordan <ArrowDown aria-hidden="true" size={18} /></a></div>
        </div>
      </section>

      <section className="jordan section section--light" id="jordan" aria-labelledby="jordan-title">
        <div className="section-continuity section-continuity--arrival" aria-hidden="true" />
        <div className="shell jordan__header">
          <div className="section-marker"><span>04</span> JORDAN 2026</div>
          <Reveal><h2 id="jordan-title">Two cities.<br />One global challenge.</h2></Reveal>
        </div>
        <div className="cities shell">
          <svg className="cities__trajectory" viewBox="0 0 1200 640" aria-hidden="true"><path d="M130 190C320 -20 780 45 990 450" /><path className="cities__trace" d="M130 190C320 -20 780 45 990 450" pathLength="1" /><circle className="cities__node cities__node--amman" cx="130" cy="190" r="12" /><circle className="cities__node cities__node--aqaba" cx="990" cy="450" r="12" /><path d="M80 190H180 M130 140V240 M940 450H1040 M990 400V500" /></svg>
          <article className="city city--amman">
            <div className="city__coordinate">31.9539° N / 35.9106° E</div>
            <span className="city__index">01</span>
            <h3>AMMAN</h3>
            <p>In-person Local Event · venue and local program details will be announced by the organizing team.</p>
            <a className="city__lead-link" href="#lead-amman">Meet the Amman Local Lead <ArrowDown aria-hidden="true" size={17} /></a>
            <a href={officialLinks.amman} target="_blank" rel="noreferrer">Verified official Local Event page <ArrowUpRight aria-hidden="true" size={17} /></a>
          </article>
          <article className="city city--aqaba">
            <div className="city__coordinate">29.5321° N / 35.0063° E</div>
            <span className="city__index">02</span>
            <h3>AQABA</h3>
            <p>In-person Local Event · venue and local program details will be announced by the organizing team.</p>
            <a className="city__lead-link" href="#lead-aqaba">Meet the Aqaba Local Lead <ArrowDown aria-hidden="true" size={17} /></a>
            <a href={officialLinks.localEvents} target="_blank" rel="noreferrer">Check official Local Events directory <ArrowUpRight aria-hidden="true" size={17} /></a>
          </article>
        </div>
      </section>

      <section className="leads section section--light" id="leads" aria-labelledby="leads-title">
        <div className="shell leads__header">
          <div className="section-marker"><span>05</span> LOCAL LEADERSHIP</div>
          <Reveal><h2 id="leads-title">Meet the 2026<br />Local Leads.</h2></Reveal>
        </div>
        <div className="shell leads__grid">
          {leads.map((lead, index) => (
            <Reveal variant="image" className={`lead-portrait lead-portrait--${index + 1}`} key={lead.name}>
              <div className="lead-portrait__city" id={`lead-${lead.city.toLowerCase()}`} tabIndex={-1}>{lead.city}<span>JORDAN / 2026</span></div>
              <div className="lead-portrait__image">
                <Image src={assetPath(lead.image)} alt={lead.imageAlt} fill sizes="(max-width: 700px) 100vw, (max-width: 1500px) 56vw, 800px" />
              </div>
              <div className="lead-portrait__caption">
                <div><span>{lead.city} / Jordan</span><h3>{lead.name}</h3></div>
                <strong>{lead.role}</strong>
              </div>
              <a className="lead-portrait__link" href={index === 0 ? officialLinks.amman : officialLinks.localEvents} target="_blank" rel="noreferrer">{index === 0 ? "Amman Local Event" : "Local Events directory"}<ArrowUpRight aria-hidden="true" size={18} /></a>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="organizer section" id="organizer" aria-labelledby="organizer-title">
        <div className="organizer__heading shell"><span>LOCAL ROOTS.</span><span>GLOBAL POSSIBILITIES.</span></div>
        <div className="organizer__grid shell">
          <PortraitScene>
            <div className="organizer__orbit" aria-hidden="true" />
            <Reveal className="organizer__photo" variant="image"><Image src={assetPath("/images/organizer/salam-abualhayjaa.webp")} alt="Eng. Salam Abualhayjaa wearing a black analog astronaut suit" width={1500} height={1875} sizes="(max-width: 700px) 100vw, (max-width: 1500px) 56vw, 800px" /></Reveal>
          </PortraitScene>
          <Reveal className="organizer__copy">
            <div className="organizer__identity"><span className="eyebrow">LOCAL ORGANIZER</span><Image className="organizer__mark" src={assetPath("/images/organizer/mena-logo-official.png")} alt="MENA" width={512} height={768} /></div>
            <h2 id="organizer-title">Built in Jordan.<br />Connected globally.</h2>
            <p>MENA brings the Jordan Local Events together—connecting participants, Local Leads, and the regional STEM community with the global NASA Space Apps Challenge.</p>
            <div className="organizer__name"><span>FOUNDER &amp; CEO / MENA</span><strong>Eng. Salam Abualhayjaa</strong></div>
          </Reveal>
        </div>
      </section>

      <section className="participants section section--light" aria-labelledby="participants-title">
        <div className="shell participants__grid">
          <div className="section-marker"><span>06</span> WHO CAN JOIN</div>
          <Reveal><h2 id="participants-title">{eventPage.who.heading}</h2></Reveal>
          <p>{eventPage.who.closing}</p>
          <div className="participant-roles">
            {eventPage.who.groups.map((group, index) => <span key={group}><small>{String(index + 1).padStart(2, "0")}</small>{group}</span>)}
          </div>
        </div>
      </section>

      <section className="participation section" aria-labelledby="participation-title">
        <div className="shell participation__header">
          <div className="section-marker section-marker--dark"><span>07</span> HOW IT WORKS</div>
          <Reveal><h2 id="participation-title">Your next step.<br />Both matter.</h2></Reveal>
          {/*
            This said "This website does not collect registrations." It does now.
            What has not changed is that official NASA registration is separate
            and required — step 02 registers here, step 03 registers officially.
            The full version of that message is on /register/confirmation.
          */}
          <p>Register for Amman or Aqaba on this website, then complete your registration on the official NASA Space Apps platform. Both are required to take part.</p>
        </div>
        <ol className="participation__steps shell">
          {participationSteps.map((step) => (
            <li key={step.number}>
              <span>{step.number}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.detail}</p>
                {"href" in step && step.href ? (
                  step.external ? (
                    <a className="text-link" href={step.href} target="_blank" rel="noreferrer">
                      Official NASA Space Apps platform <ArrowUpRight aria-hidden="true" size={16} />
                    </a>
                  ) : (
                    <Link className="text-link" href={step.href}>
                      Register for Amman or Aqaba <ArrowRight aria-hidden="true" size={16} />
                    </Link>
                  )
                ) : null}
              </div>
            </li>
          ))}
        </ol>
        <div className="official-callout shell">
          <Globe2 aria-hidden="true" />
          <div><strong>Official NASA registration is mandatory, and separate.</strong><p>Registering here reserves your place at the local event; it is not your NASA Space Apps registration. Never share your NASA password with this website or with anyone on the organizing team.</p></div>
          <a href={officialLinks.register} target="_blank" rel="noreferrer">Official website <ArrowUpRight aria-hidden="true" size={17} /></a>
        </div>
      </section>

      <section className="final-cta" aria-labelledby="cta-title">
        <Starfield className="starfield--cta" />
        <div className="final-cta__orbit" aria-hidden="true" />
        <div className="shell final-cta__inner">
          <p className="eyebrow">AMMAN + AQABA / {event.datesShort}</p>
          <h2 id="cta-title">The Next Frontier<br />starts here.</h2>
          <Link className="button button--primary button--large" href="/register/">REGISTER NOW <ArrowRight aria-hidden="true" size={20} /></Link>
        </div>
      </section>

      {/* Brief §12, in summary. The archive itself stays on /2025. */}
      <aside className="archive-callout" aria-label="Previous edition">
        <div className="shell archive-callout__inner">
          <span>ARCHIVE / 2025</span>
          <div>
            <h2>{experience2025.heading}</h2>
            {experience2025.intro.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <dl className="stat-row stat-row--compact">
              {experience2025.stats.map((stat) => (
                <div className="stat" key={stat.label}>
                  <dt className="stat__value">{stat.value}</dt>
                  <dd className="stat__label">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </div>
          <Link href="/2025/">Explore 2025 <ArrowRight aria-hidden="true" /></Link>
        </div>
        <div className="home-band home-band--inset shell">
          {/* Labelled 2025, like every archive image: the 2026 event has not
              happened, so an undated photo here would read as one of it. */}
          <figure className="gallery-item">
            <PlaceholderImage id="home-2025-teaser" />
            <figcaption className="gallery-item__year">2025</figcaption>
          </figure>
        </div>
      </aside>
    </>
  );
}
