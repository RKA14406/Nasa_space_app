"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { loadGsap, loadScrollTrigger } from "@/lib/motion";
import { useMotion } from "./MotionProvider";

export function PortraitScene({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const { allowed } = useMotion();
  useEffect(() => {
    const element = root.current;
    if (!element || !allowed) return;
    let disposed = false;
    let cleanup = () => {};
    void Promise.all([loadGsap(), loadScrollTrigger()]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger);
      const media = gsap.matchMedia();
      media.add("(min-width: 901px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(".organizer__photo img", { y: 12, scale: 1.025 }, { y: -12, ease: "none", scrollTrigger: { trigger: element, start: "top bottom", end: "bottom top", scrub: 0.5 } });
      }, element);
      cleanup = () => media.revert();
    }).catch(() => {});
    return () => { disposed = true; cleanup(); };
  }, [allowed]);
  return <div ref={root} className="organizer__image">{children}</div>;
}
