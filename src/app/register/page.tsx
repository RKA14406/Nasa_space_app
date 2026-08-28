import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { RegistrationForm } from "@/components/RegistrationForm";
import { Starfield } from "@/components/Starfield";
import { event, officialLinks } from "@/content/event";

export const metadata: Metadata = {
  title: "Local Registration",
  description: "Register locally for NASA Space Apps Challenge Jordan 2026 in Amman or Aqaba, then complete the required official Space Apps registration.",
  alternates: { canonical: "/register" }
};

export default function RegisterPage() {
  return (
    <div className="register-page">
      <section className="register-intro">
        <Starfield quiet />
        <div className="shell register-intro__inner">
          <Link className="back-link" href="/"><ArrowLeft aria-hidden="true" size={17} /> Back to 2026</Link>
          <p className="eyebrow">LOCAL REGISTRATION / JORDAN</p>
          <h1>Choose your city.<br />Join the mission.</h1>
          <p>{event.dates} · Amman + Aqaba</p>
        </div>
      </section>

      <div className="register-layout shell">
        <aside className="registration-guide" aria-labelledby="registration-guide-title">
          <p className="eyebrow">TWO REQUIRED PROCESSES</p>
          <h2 id="registration-guide-title">Local coordination is step one.</h2>
          <ol>
            <li><span>01</span><div><strong>Submit this local form</strong><p>MENA records the details needed to coordinate your chosen Jordan Local Event.</p></div></li>
            <li><span>02</span><div><strong>Register on the official platform</strong><p>Create or confirm your account at spaceappschallenge.org and select the correct Local Event.</p></div></li>
            <li><span><CheckCircle2 aria-hidden="true" /></span><div><strong>Complete both steps</strong><p>The local site cannot verify your official NASA registration status.</p></div></li>
          </ol>
          <a className="registration-guide__link" href={officialLinks.participantTerms} target="_blank" rel="noreferrer">Read 2026 Participant Terms <ArrowUpRight aria-hidden="true" size={16} /></a>
          <p className="registration-guide__minor"><strong>Under 18?</strong> A parent or legal guardian must register the participant and accompany them throughout the event.</p>
        </aside>
        <RegistrationForm />
      </div>
    </div>
  );
}
