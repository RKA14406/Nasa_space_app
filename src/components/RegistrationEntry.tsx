"use client";

import { useSearchParams } from "next/navigation";
import { TeamRegistrationForm } from "./TeamRegistrationForm";
import type { LocalEvent } from "@/contracts/registration.v1";
import { registerPage } from "@/content/pages";

/**
 * Reads the city pre-selected by the location cards on /event, if any.
 *
 * The client asked for the location choice to be explicit and up front, so it
 * is also step 2 of the form: arriving from a location card fills it in,
 * arriving cold asks for it. Either way the participant can see and change it
 * before submitting — a choice made two pages ago and never shown again is not
 * an explicit choice.
 */
export function RegistrationEntry() {
  const params = useSearchParams();
  const requested = params.get("location");
  const initial: LocalEvent | undefined =
    requested === "amman" || requested === "aqaba" ? requested : undefined;

  return (
    <>
      <h2 className="form-lede">{registerPage.formHeading}</h2>
      <TeamRegistrationForm initialLocation={initial} />
    </>
  );
}
