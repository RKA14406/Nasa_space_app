"use client";

import { useEffect, type RefObject } from "react";
import type { gsap } from "gsap";
import { timeline } from "@/content/event";
import { journeySegments, joinJourneySegments, mobileJourneySegments } from "@/lib/journey-path";
import { loadGsap, loadScrollTrigger } from "@/lib/motion";

export function journeyReadingLine(element: HTMLElement) {
  if (window.innerWidth > 900) return window.innerHeight * 0.52;
  const header = document.querySelector<HTMLElement>(".site-header")?.offsetHeight || 0;
  const navigation = element.querySelector<HTMLElement>(".journey-flight__visual")?.offsetHeight || 0;
  return header + navigation + 24;
}

function measureRoute(element: HTMLElement, compact: boolean) {
  const chapters = Array.from(element.querySelectorAll<HTMLElement>(".journey-chapter"));
  const tops = chapters.map((chapter) => chapter.getBoundingClientRect().top);
  const map = element.querySelector<SVGSVGElement>(`[data-flight-map="${compact ? "mobile" : "desktop"}"]`)!;
  let segments: readonly string[] = journeySegments;
  if (compact) {
    const list = element.querySelector<HTMLElement>(".journey-chapters")!;
    const listTop = list.getBoundingClientRect().top;
    const height = list.offsetHeight;
    // Read every node before changing the SVG: no per-frame layout reads.
    const stops = chapters.map((chapter) => {
      const node = chapter.querySelector<HTMLElement>(".journey-chapter__node")!.getBoundingClientRect();
      return Math.round((node.top + node.height / 2 - listTop) * 100) / 100;
    });
    segments = mobileJourneySegments(stops);
    map.setAttribute("viewBox", `0 0 48 ${height}`);
    map.querySelectorAll("[data-route]").forEach((path) => path.setAttribute("d", joinJourneySegments(segments)));
    map.querySelectorAll("[data-flight-segment]").forEach((path, index) => path.setAttribute("d", segments[index]));
    element.dataset.mobileReady = "true";
  }
  return { chapters, tops, map, segments };
}

export function useJourneyMotion(root: RefObject<HTMLDivElement | null>, allowed: boolean) {
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    let disposed = false;
    let frame = 0;
    let media: ReturnType<typeof gsap.matchMedia> | undefined;
    let initializeMotion: (() => void) | undefined;
    let size = "";

    const rebuild = () => {
      frame = 0;
      media?.revert();
      measureRoute(element, window.innerWidth <= 900);
      initializeMotion?.();
    };
    const observer = new ResizeObserver(([entry]) => {
      const nextSize = `${entry.contentRect.width}:${entry.contentRect.height}`;
      if (nextSize === size) return;
      size = nextSize;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(rebuild);
    });
    observer.observe(element.querySelector(".journey-chapters")!);
    rebuild();

    if (allowed) void Promise.all([loadGsap(), loadScrollTrigger(), import("gsap/MotionPathPlugin"), document.fonts.ready]).then(([{ gsap }, { ScrollTrigger }, { MotionPathPlugin }]) => {
      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);
      initializeMotion = () => {
        media = gsap.matchMedia();
        media.add({ motion: "(prefers-reduced-motion: no-preference)", compact: "(max-width: 900px)", desktop: "(min-width: 901px)" }, (context) => {
          if (!context.conditions?.motion) return;
          const { chapters, tops, map, segments } = measureRoute(element, Boolean(context.conditions.compact));
          const path = map.querySelector<SVGPathElement>(".flight-path--progress")!;
          const marker = map.querySelector<SVGGElement>(".flight-signal")!;
          const nodes = Array.from(element.querySelectorAll<HTMLElement | SVGAElement>("[data-waypoint]"));
          const date = element.querySelector<HTMLElement>(".flight-readout__date")!;
          const count = element.querySelector<HTMLElement>(".flight-readout__count")!;
          const lengths = segments.map((d) => {
            const segment = document.createElementNS("http://www.w3.org/2000/svg", "path");
            segment.setAttribute("d", d);
            return segment.getTotalLength();
          });
          const total = lengths.reduce((sum, length) => sum + length, 0);
          const points = [0];
          lengths.forEach((length) => points.push(points[points.length - 1] + length / total));
          const progress = { value: 0 };
          let current = -1;
          const update = () => {
            const next = Math.min(timeline.length - 1, points.filter((point) => progress.value + 0.002 >= point).length - 1);
            if (next === current) return;
            current = next;
            element.dataset.active = String(next);
            const state = (index: number) => index < next ? "passed" : index === next ? "current" : "ahead";
            chapters.forEach((chapter, index) => { chapter.dataset.travel = state(index); });
            nodes.forEach((node) => {
              const index = Number(node.dataset.waypoint);
              node.dataset.travel = state(index);
              if (index === next) node.setAttribute("aria-current", "step"); else node.removeAttribute("aria-current");
            });
            date.textContent = timeline[next].date;
            count.textContent = `${String(next + 1).padStart(2, "0")} / 06`;
          };
          gsap.set(path, { strokeDashoffset: 1 });
          gsap.set(marker, { motionPath: { path, align: path, alignOrigin: [0.5, 0.5], autoRotate: true, start: 0, end: 0 } });
          const distance = tops[tops.length - 1] - tops[0];
          const flight = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: chapters[0], endTrigger: chapters[chapters.length - 1], start: () => `top ${journeyReadingLine(element)}px`, end: () => `top ${journeyReadingLine(element)}px`, scrub: 0.3, invalidateOnRefresh: true, onRefresh: update },
            onUpdate: update
          });
          segments.forEach((_, index) => {
            const position = (tops[index] - tops[0]) / distance;
            const duration = (tops[index + 1] - tops[index]) / distance;
            flight.to(path, { strokeDashoffset: 1 - points[index + 1], autoRound: false, duration }, position)
              .to(marker, { duration, motionPath: { path, align: path, alignOrigin: [0.5, 0.5], autoRotate: true, start: points[index], end: points[index + 1] } }, position)
              .to(progress, { value: points[index + 1], duration }, position);
          });
          // The timeline exists before its segments are appended. Refresh this
          // unpinned trigger now, so late hydration also starts at the reading position.
          flight.scrollTrigger?.refresh();
          update();
          return () => {
            delete element.dataset.active;
            chapters.forEach((chapter) => { delete chapter.dataset.travel; });
            nodes.forEach((node) => { delete node.dataset.travel; node.removeAttribute("aria-current"); });
            date.textContent = "AUG 2026 — JAN 2027";
            count.textContent = "06 MILESTONES";
          };
        }, element);
      };
      rebuild();
    }).catch(() => { /* The complete route and semantic chapters remain available. */ });

    return () => { disposed = true; cancelAnimationFrame(frame); observer.disconnect(); media?.revert(); };
  }, [root, allowed]);
}
