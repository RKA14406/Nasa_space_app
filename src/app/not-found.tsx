import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Starfield } from "@/components/Starfield";

export default function NotFound() {
  return (
    <section className="not-found">
      <Starfield quiet />
      <div><p className="eyebrow">404 / SIGNAL LOST</p><h1>This coordinate<br />does not exist.</h1><Link className="button button--primary" href="/"><ArrowLeft aria-hidden="true" /> Return to 2026</Link></div>
    </section>
  );
}
