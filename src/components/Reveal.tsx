"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useMotion } from "./MotionProvider";

export function Reveal({ children, className = "", variant = "text" }: { children: ReactNode; className?: string; variant?: "text" | "image" | "soft" }) {
  const ref = useRef<HTMLDivElement>(null);
  const entered = useRef(false);
  const { allowed } = useMotion();

  useEffect(() => {
    const element = ref.current;
    if (!element || !allowed || entered.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let animation: Animation | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          entered.current = true;
          animation = element.animate(
            [
              { opacity: 0.25, transform: `translateY(${variant === "image" ? 36 : variant === "soft" ? 0 : 18}px)` },
              { opacity: 1, transform: "translateY(0)" }
            ],
            { duration: variant === "soft" ? 400 : 720, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
          );
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -8%", threshold: 0.12 }
    );
    observer.observe(element);
    return () => { observer.disconnect(); animation?.cancel(); };
  }, [allowed, variant]);

  return <div ref={ref} className={`reveal ${className}`}>{children}</div>;
}
