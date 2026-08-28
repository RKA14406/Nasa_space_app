"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { loadGsap } from "@/lib/motion";
import { useMotion } from "./MotionProvider";

export function HeroExperience({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const entered = useRef(false);
  const { allowed } = useMotion();
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => { element.dataset.visible = String(entry.isIntersecting); });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const element = root.current;
    if (!element || !allowed) return;
    let disposed = false;
    let cleanup = () => {};
    void loadGsap().then(({ gsap }) => {
      if (disposed) return;
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const orbital = element.querySelector<HTMLElement>(".hero__orbital");
        if (!entered.current) {
          entered.current = true;
          const intro = gsap.timeline({ defaults: { ease: "power3.out", duration: 0.65 }, onComplete: () => { element.dataset.entered = "true"; } });
          intro.from(".starfield", { opacity: 0.15, duration: 0.6, clearProps: "opacity" }, 0)
            .from(".hero__kicker", { opacity: 0.35, y: 10 }, 0)
            .from("[data-hero-line]", { yPercent: 32, opacity: 0.25, stagger: 0.09, clearProps: "transform,opacity" }, 0.08)
            .from(".hero__intro", { y: 16, opacity: 0.25, clearProps: "transform,opacity" }, 0.2)
            .from(".hero__facts, .hero__actions", { y: 12, opacity: 0.4, stagger: 0.06, duration: 0.5, clearProps: "transform,opacity" }, 0.3)
            .fromTo(".hero__trajectory", { strokeDashoffset: 1 }, { strokeDashoffset: 0, autoRound: false, duration: 1.2 }, 0.12);
        }
        if (!orbital || !window.matchMedia("(pointer: fine)").matches) return;
        const xTo = gsap.quickTo(orbital, "x", { duration: 0.8, ease: "power3.out" });
        const yTo = gsap.quickTo(orbital, "y", { duration: 0.8, ease: "power3.out" });
        const move = (event: PointerEvent) => {
          xTo((event.clientX / window.innerWidth - 0.5) * 22);
          yTo((event.clientY / window.innerHeight - 0.5) * 14);
        };
        const leave = () => { xTo(0); yTo(0); };
        element.addEventListener("pointermove", move, { passive: true });
        element.addEventListener("pointerleave", leave);
        return () => { element.removeEventListener("pointermove", move); element.removeEventListener("pointerleave", leave); };
      }, element);
      cleanup = () => media.revert();
    }).catch(() => { /* The server-rendered hero remains usable without motion. */ });
    return () => { disposed = true; cleanup(); };
  }, [allowed]);
  return <section ref={root} className="hero" aria-labelledby="hero-title">{children}</section>;
}
