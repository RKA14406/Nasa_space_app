import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Globe2 } from "lucide-react";
import { Starfield } from "@/components/Starfield";
import { event, officialLinks } from "@/content/event";
import { siteHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "Registration",
  description: "Find official NASA Space Apps Challenge 2026 registration links and Local Event guidance for Amman and Aqaba, Jordan.",
  alternates: { canonical: siteHref("/register/") }
};

export default function RegisterPage() {
  return (
    <div className="register-page">
      <section className="register-intro">
        <Starfield quiet />
        <div className="shell register-intro__inner">
          <Link className="back-link" href="/"><ArrowLeft aria-hidden="true" size={17} /> Back to 2026</Link>
          <p className="eyebrow">REGISTRATION / JORDAN 2026</p>
          <h1>Choose your city.<br />Join the mission.</h1>
          <p>{event.dates} · Amman + Aqaba</p>
        </div>
      </section>

      <div className="register-layout shell">
        <section className="registration-handoff" aria-labelledby="registration-handoff-title">
          <Globe2 className="registration-handoff__symbol" aria-hidden="true" size={40} />
          <p className="eyebrow">NASA SPACE APPS / OFFICIAL WEBSITE</p>
          <h2 id="registration-handoff-title">Ready for<br />the next frontier?</h2>
          <p>Continue to the official 2026 platform to register. No personal details are collected on this Jordan website.</p>
          <a className="button button--primary" href={officialLinks.register} target="_blank" rel="noreferrer">Register on Space Apps <ArrowUpRight aria-hidden="true" size={18} /></a>
          <p className="registration-handoff__external">Opens spaceappschallenge.org in a new tab.</p>
          <div className="registration-handoff__cities">
            <div><span>01 / AMMAN</span><a className="text-link" href={officialLinks.amman} target="_blank" rel="noreferrer">Amman Local Event <ArrowUpRight aria-hidden="true" size={17} /></a></div>
            <div><span>02 / AQABA</span><a className="text-link" href={officialLinks.localEvents} target="_blank" rel="noreferrer">Find Aqaba in the directory <ArrowUpRight aria-hidden="true" size={17} /></a><p>Use the official directory to check for the correct 2026 Aqaba page.</p></div>
          </div>
        </section>
        <aside className="registration-guide" aria-labelledby="registration-guide-title">
          <p className="eyebrow">YOUR NEXT STEPS</p>
          <h2 id="registration-guide-title">Your mission starts on the official platform.</h2>
          <ol>
            <li><span>01</span><div><strong>Create or confirm your account</strong><p>Use the official Space Apps platform for registration. Never share your NASA password with the local organizing team.</p></div></li>
            <li><span>02</span><div><strong>Choose your Local Event</strong><p>Find Amman or Aqaba in the official directory and follow the instructions on the correct event page.</p></div></li>
            <li><span>03</span><div><strong>Build and submit officially</strong><p>Join a team and submit your project through Space Apps. This website cannot verify your registration status.</p></div></li>
          </ol>
          <a className="registration-guide__link" href={officialLinks.participantTerms} target="_blank" rel="noreferrer">Read 2026 Participant Terms <ArrowUpRight aria-hidden="true" size={16} /></a>
          <p className="registration-guide__minor"><strong>Under 18?</strong> A parent or legal guardian must register the participant and accompany them throughout the event.</p>
        </aside>
      </div>
    </div>
  );
}
