"use client";

import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";

const query = "(prefers-reduced-motion: reduce)";
const subscribe = (notify: () => void) => {
  const media = window.matchMedia(query);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
};
const getPreference = () => window.matchMedia(query).matches;
const getServerPreference = () => false;
const MotionContext = createContext({ allowed: true });

export function MotionProvider({ children }: { children: ReactNode }) {
  const reduced = useSyncExternalStore(subscribe, getPreference, getServerPreference);
  const allowed = !reduced;
  useEffect(() => {
    document.documentElement.dataset.motion = allowed ? "on" : "paused";
    return () => { delete document.documentElement.dataset.motion; };
  }, [allowed]);
  return <MotionContext.Provider value={{ allowed }}>{children}</MotionContext.Provider>;
}

export const useMotion = () => useContext(MotionContext);
