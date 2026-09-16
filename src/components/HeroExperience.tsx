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
        if (!entered.current) {
          entered.current = true;
          const intro = gsap.timeline({ defaults: { ease: "power3.out", duration: 0.65 }, onComplete: () => { element.dataset.entered = "true"; } });
          intro.from(".starfield", { opacity: 0.15, duration: 0.6, clearProps: "opacity" }, 0)
            .from(".hero__kicker", { opacity: 0.35, y: 10 }, 0)
            .from("[data-hero-line]", { yPercent: 32, opacity: 0.25, stagger: 0.09, clearProps: "transform,opacity" }, 0.08)
            .from(".hero__intro", { y: 16, opacity: 0.25, clearProps: "transform,opacity" }, 0.2)
            .from(".hero__facts, .hero__actions", { y: 12, opacity: 0.4, stagger: 0.06, duration: 0.5, clearProps: "transform,opacity" }, 0.3);
        }
      }, element);
      cleanup = () => media.revert();
    }).catch(() => { /* The server-rendered hero remains usable without motion. */ });
    return () => { disposed = true; cleanup(); };
  }, [allowed]);
  return <section ref={root} className="hero" aria-labelledby="hero-title">{children}</section>;
}
