"use client";

import { useSearchParams } from "next/navigation";
import { confirmation } from "@/content/pages";

const cityNames = { amman: "Amman", aqaba: "Aqaba" } as const;

/**
 * Shows the location the participant chose, from the query string the form
 * redirects with.
 *
 * Nothing personal is carried here — only the city, which is one of two public
 * values. If someone opens this page directly with no location, the line is
 * omitted rather than guessed: showing the wrong city would be worse than
 * showing none, since it is what the participant will plan travel around.
 */
export function ConfirmationDetails() {
  const location = useSearchParams().get("location");
  if (location !== "amman" && location !== "aqaba") return null;

  return (
    <p className="confirmation-page__location">
      <span>{confirmation.selectedLocationLabel}</span> <strong>{cityNames[location]}</strong>
    </p>
  );
}
