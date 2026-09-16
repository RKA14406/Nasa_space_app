import type { Metadata } from "next";
import { Suspense } from "react";
import { RegistrationEntry } from "@/components/RegistrationEntry";
import { registerPage } from "@/content/pages";
import { siteHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "Register",
  description: "Register your team for NASA Space Apps Challenge Amman & Aqaba 2026 after completing official NASA registration.",
  alternates: { canonical: siteHref("/register/") }
};

export default function RegisterPage() {
  return (
    <article className="register-page">
      <header className="page-head shell">
        <p className="eyebrow">AMMAN & AQABA / 2026</p>
        <h1>{registerPage.heading}</h1>
        <p className="page-head__intro">
          One team lead can submit a team of four to six after the members complete official NASA registration.
          The local form has six short steps, and your answers stay on this page until you submit them.
        </p>
      </header>

      <section className="content-section shell">
        <Suspense fallback={null}>
          <RegistrationEntry />
        </Suspense>
      </section>
    </article>
  );
}
