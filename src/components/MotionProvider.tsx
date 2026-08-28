"use client";

import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";

const query = "(prefers-reduced-motion: reduce)";
const subscribe = (notify: () => void) => {
  const media = window.matchMedia(query);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
};
const getPreference = () => window.matchMedia(query).matches;
const getServerPreference = () => false;
const MotionContext = createContext({ allowed: true, paused: false, reduced: false, toggle: () => {} });

export function MotionProvider({ children }: { children: ReactNode }) {
  const reduced = useSyncExternalStore(subscribe, getPreference, getServerPreference);
  const [paused, setPaused] = useState(false);
  const allowed = !paused && !reduced;
  useEffect(() => {
    document.documentElement.dataset.motion = allowed ? "on" : "paused";
    return () => { delete document.documentElement.dataset.motion; };
  }, [allowed]);
  return <MotionContext.Provider value={{ allowed, paused, reduced, toggle: () => setPaused((value) => !value) }}>{children}</MotionContext.Provider>;
}

export const useMotion = () => useContext(MotionContext);

export function MotionToggle() {
  const { paused, reduced, toggle } = useMotion();
  const label = reduced ? "Reduced motion enabled" : paused ? "Resume motion" : "Pause motion";
  return (
    <button type="button" className="motion-toggle" onClick={toggle} disabled={reduced} aria-label={label} aria-pressed={paused || reduced} title={label}>
      {paused && !reduced ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
      <span>{reduced ? "Motion off" : paused ? "Resume" : "Pause"}</span>
    </button>
  );
}
