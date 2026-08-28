"use client";

import { useId, useRef, useState, type MouseEvent } from "react";
import { timeline } from "@/content/event";
import { journeyNodes, journeyPath, journeySegments } from "@/lib/journey-path";
import { useMotion } from "./MotionProvider";
import { journeyReadingLine, useJourneyMotion } from "./useJourneyMotion";

function FlightSignal({ mobile = false }: { mobile?: boolean }) {
  return <g className="flight-signal" transform={mobile ? "translate(24 38)" : "translate(520 490)"} aria-hidden="true"><circle r="14" className="flight-signal__halo" /><path d="M-6 -4L7 0L-6 4Z" /></g>;
}

function FlightPath({ mobile = false, preview }: { mobile?: boolean; preview: number | null }) {
  return <>
    <path className="flight-path flight-path--track" data-route="" d={mobile ? undefined : journeyPath} />
    <path className="flight-path flight-path--progress" data-route="" d={mobile ? undefined : journeyPath} pathLength="1" />
    {journeySegments.map((segment, index) => <path key={index} data-flight-segment={index} data-highlight={preview === index || preview === index + 1 || undefined} className="flight-path flight-path--highlight" d={mobile ? undefined : segment} />)}
  </>;
}

export function OrbitTimeline() {
  const root = useRef<HTMLDivElement>(null);
  const id = useId();
  const { allowed } = useMotion();
  const [hovered, setHovered] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const preview = focused ?? hovered;
  useJourneyMotion(root, allowed);

  const navigate = (event: MouseEvent<Element>, index: number) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(`journey-step-${index}`);
    if (!target || !root.current) return;
    event.preventDefault();
    window.history.replaceState(window.history.state, "", `#journey-step-${index}`);
    target.focus({ preventScroll: true });
    window.scrollTo({ top: target.closest("li")!.getBoundingClientRect().top + window.scrollY - journeyReadingLine(root.current), behavior: allowed ? "smooth" : "instant" });
  };
  const waypoint = (index: number) => ({
    href: `#journey-step-${index}`,
    "aria-label": `${timeline[index].date}: ${timeline[index].title}`,
    "data-waypoint": index,
    "data-preview": preview === index || undefined,
    onClick: (event: MouseEvent<Element>) => navigate(event, index),
    onMouseEnter: () => setHovered(index),
    onMouseLeave: () => setHovered(null),
    onFocus: () => setFocused(index),
    onBlur: () => setFocused(null)
  });

  return (
    <div ref={root} className="journey-flight">
      <div className="journey-flight__visual">
        <div className="flight-readout" aria-hidden="true"><span className="flight-readout__date">AUG 2026 — JAN 2027</span><span className="flight-readout__count">06 MILESTONES</span></div>
        <svg className="flight-map flight-map--desktop" data-flight-map="desktop" viewBox="0 0 600 560" role="group" aria-labelledby={`${id}-title`}>
          <title id={`${id}-title`}>Explore the six milestones of the 2026 journey</title>
          <g className="flight-grid" aria-hidden="true"><ellipse cx="300" cy="280" rx="280" ry="205" transform="rotate(-24 300 280)" /><ellipse cx="300" cy="280" rx="210" ry="145" transform="rotate(-24 300 280)" /><path d="M20 280H580 M300 24V536" /></g>
          <g aria-hidden="true"><FlightPath preview={preview} /></g>
          <g className="flight-map__caption" aria-hidden="true"><text x="267" y="290">THE NEXT</text><text x="267" y="315">FRONTIER</text></g>
          <FlightSignal />
          {journeyNodes.map(([x, y], index) => (
            <g key={index} transform={`translate(${x} ${y})`}><a className="flight-waypoint" {...waypoint(index)}>
              <circle r="26" className="flight-waypoint__target" /><circle r="18" className="flight-waypoint__ring" /><circle r="5" className="flight-waypoint__dot" />
              <text x="26" y="-21" aria-hidden="true">0{index + 1}</text>
            </a></g>
          ))}
        </svg>
        <nav className="flight-mobile-nav" aria-label="Journey waypoints">
          {timeline.map((item, index) => <a className="flight-stop" key={item.date} {...waypoint(index)}><span>0{index + 1}</span></a>)}
        </nav>
        <p className="flight-preview" aria-hidden="true" data-previewing={preview !== null || undefined}>{preview !== null ? `${timeline[preview].date} / ${timeline[preview].title}` : "Scroll to follow. Select a waypoint to explore."}</p>
        <div className="flight-legend" aria-label="Reading progress, not event completion"><span className="flight-legend__past">Explored</span><span className="flight-legend__current">Reading</span><span className="flight-legend__future">Ahead</span></div>
      </div>
      <div className="journey-chapters-wrap">
        <svg className="flight-map flight-map--mobile" data-flight-map="mobile" viewBox="0 0 48 1400" preserveAspectRatio="none" aria-hidden="true"><FlightPath mobile preview={preview} /><FlightSignal mobile /></svg>
        <ol className="journey-chapters">
          {timeline.map((item, index) => (
            <li className={`journey-chapter ${item.featured ? "journey-chapter--event" : ""}`} data-preview={preview === index || undefined} key={item.date} onMouseEnter={() => setHovered(index)} onMouseLeave={() => setHovered(null)}>
              <span className="journey-chapter__node" aria-hidden="true" />
              <div className="journey-chapter__meta"><span>0{index + 1}</span><time>{item.date}</time>{item.featured && <span className="journey-chapter__flag">THE WEEKEND</span>}</div>
              <h3 id={`journey-step-${index}`} tabIndex={-1}>{item.title}</h3>
              <p>{item.detail}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
