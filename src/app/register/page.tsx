import type { Metadata } from "next";
import { Suspense } from "react";
import { Placeholder } from "@/components/Placeholder";
import { RegistrationEntry } from "@/components/RegistrationEntry";
import { registerPage } from "@/content/pages";
import { siteHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "Register",
  description: "Register for NASA Space Apps Challenge Amman & Aqaba 2026. Choose your location, then complete the registration form.",
  alternates: { canonical: siteHref("/register/") }
};

export default function RegisterPage() {
  return (
    <article className="register-page">
      <header className="page-head shell">
        <p className="eyebrow">AMMAN & AQABA / 2026</p>
        <h1>{registerPage.heading}</h1>
        <p className="page-head__intro">
          Registration takes a few minutes and is split into eight short steps. Your answers stay in this page until
          you submit them.
        </p>
        <Placeholder id="registration-deadline" className="register-page__deadline" />
      </header>

      <section className="content-section shell">
        <Suspense fallback={null}>
          <RegistrationEntry />
        </Suspense>
      </section>
    </article>
  );
}
