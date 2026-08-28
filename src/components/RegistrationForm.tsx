"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Check, ExternalLink, LoaderCircle } from "lucide-react";
import { officialLinks } from "@/content/event";
import { registrationSchema, type RegistrationField } from "@/lib/registration-schema";

type Errors = Partial<Record<RegistrationField, string[]>>;
type SubmitState = "idle" | "loading" | "success" | "error";

const skills = [
  ["software", "Software"],
  ["data", "Data"],
  ["engineering", "Engineering"],
  ["science", "Science"],
  ["design", "Design"],
  ["storytelling", "Storytelling"],
  ["business", "Business"]
] as const;

export function RegistrationForm() {
  const dirty = useRef(false);
  const [ageGroup, setAgeGroup] = useState("adult");
  const [city, setCity] = useState("amman");
  const [state, setState] = useState<SubmitState>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState("");
  const summaryRef = useRef<HTMLDivElement>(null);
  const successTitleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (!dirty.current || state === "success") return;
      event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [state]);
  // Focus only after React has committed the conditionally rendered message.
  // A requestAnimationFrame scheduled from fetch can run before that commit.
  useEffect(() => {
    if (state === "error") summaryRef.current?.focus();
  }, [state, errors, message]);
  useEffect(() => {
    if (state !== "success") return;
    successTitleRef.current?.focus({ preventScroll: true });
    successTitleRef.current?.scrollIntoView({ block: "start", behavior: document.documentElement.dataset.motion === "on" ? "smooth" : "instant" });
  }, [state]);

  const fieldError = (name: RegistrationField) => errors[name]?.[0];
  const describedBy = (name: RegistrationField, help?: string) => [help, fieldError(name) ? `${name}-error` : ""].filter(Boolean).join(" ") || undefined;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});
    setMessage("");
    const form = new FormData(event.currentTarget);
    const payload = {
      fullName: form.get("fullName"),
      email: form.get("email"),
      phone: form.get("phone") || "",
      localEvent: form.get("localEvent"),
      ageGroup: form.get("ageGroup"),
      participantProfile: form.get("participantProfile"),
      skills: form.getAll("skills"),
      teamStatus: form.get("teamStatus"),
      nasaStatus: form.get("nasaStatus"),
      guardianAcknowledged: form.get("guardianAcknowledged") === "on",
      consent: form.get("consent") === "on",
      website: form.get("website") || ""
    };
    const parsed = registrationSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(parsed.error.flatten().fieldErrors as Errors);
      setMessage("Review the highlighted fields before submitting.");
      setState("error");
      return;
    }

    setState("loading");
    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data)
      });
      const result = (await response.json()) as { message?: string; fieldErrors?: Errors };
      if (!response.ok) {
        setErrors(result.fieldErrors || {});
        setMessage(result.message || "Registration could not be recorded.");
        setState("error");
        return;
      }
      setState("success");
    } catch {
      setMessage("The server could not be reached. Check your connection and try again.");
      setState("error");
    }
  }

  if (state === "success") {
    const officialHref = city === "amman" ? officialLinks.amman : officialLinks.localEvents;
    return (
      <section className="registration-success" aria-labelledby="success-title">
        <div className="registration-success__mark"><Check aria-hidden="true" /></div>
        <p className="eyebrow">LOCAL STEP RECORDED</p>
        <h2 id="success-title" ref={successTitleRef} tabIndex={-1}>Your Jordan registration is recorded.</h2>
        <p className="registration-success__lead">This confirms the local coordination step only. It does not verify or replace your registration on the official NASA Space Apps platform.</p>
        <div className="registration-success__next">
          <span>REQUIRED NEXT STEP</span>
          <h2>Complete official Space Apps registration</h2>
          <p>{city === "amman" ? "Use the verified official Amman Local Event page." : "The official Aqaba page has not been verified yet. Use the Local Events directory and select Aqaba when it is available—do not choose a different city."}</p>
          <a className="button button--primary" href={officialHref} target="_blank" rel="noreferrer">
            Continue to official website <ExternalLink aria-hidden="true" size={18} />
          </a>
        </div>
        <button className="text-button" type="button" onClick={() => setState("idle")}>Submit another local registration</button>
      </section>
    );
  }

  return (
    <form className="registration-form" onSubmit={submit} onInputCapture={() => { dirty.current = true; }} aria-busy={state === "loading"} noValidate>
      <div className="sr-honeypot" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {state === "error" && (
        <div className="error-summary" role="alert" tabIndex={-1} ref={summaryRef}>
          <strong>We could not submit this yet.</strong>
          <p>{message}</p>
        </div>
      )}

      <fieldset>
        <legend><span>01</span> Participant</legend>
        <div className="form-grid">
          <div className="field field--wide">
            <label htmlFor="fullName">Participant full name</label>
            <input id="fullName" name="fullName" autoComplete="name" maxLength={100} aria-invalid={Boolean(fieldError("fullName"))} aria-describedby={describedBy("fullName")} />
            {fieldError("fullName") && <p className="field-error" id="fullName-error">{fieldError("fullName")}</p>}
          </div>
          <div className="field">
            <label htmlFor="email">Contact email</label>
            <input id="email" name="email" type="email" inputMode="email" autoComplete="email" spellCheck={false} autoCapitalize="none" maxLength={254} aria-invalid={Boolean(fieldError("email"))} aria-describedby={describedBy("email", "email-help")} />
            <p className="field-help" id="email-help">For under-18 participants, use a parent or guardian contact email.</p>
            {fieldError("email") && <p className="field-error" id="email-error">{fieldError("email")}</p>}
          </div>
          <div className="field">
            <label htmlFor="phone">Phone / WhatsApp <span>optional</span></label>
            <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={30} aria-invalid={Boolean(fieldError("phone"))} aria-describedby={describedBy("phone")} />
            {fieldError("phone") && <p className="field-error" id="phone-error">{fieldError("phone")}</p>}
          </div>
        </div>
      </fieldset>

      <fieldset>
        <legend><span>02</span> Local event</legend>
        <div className="choice-grid choice-grid--cities">
          {[['amman', 'Amman', 'Official 2026 page verified'], ['aqaba', 'Aqaba', 'Official page pending verification']].map(([value, label, detail]) => (
            <label className="choice-panel" key={value}>
              <input type="radio" name="localEvent" value={value} checked={city === value} onChange={() => setCity(value)} />
              <span className="choice-panel__body"><strong>{label}</strong><small>{detail}</small></span>
            </label>
          ))}
        </div>
        {fieldError("localEvent") && <p className="field-error" id="localEvent-error">{fieldError("localEvent")}</p>}
      </fieldset>

      <fieldset>
        <legend><span>03</span> Participation</legend>
        <div className="form-grid">
          <div className="field field--wide">
            <span className="field-label" id="age-label">Age requirement</span>
            <div className="inline-options" role="radiogroup" aria-labelledby="age-label">
              <label><input type="radio" name="ageGroup" value="adult" checked={ageGroup === "adult"} onChange={() => setAgeGroup("adult")} /> 18 or older</label>
              <label><input type="radio" name="ageGroup" value="minor" checked={ageGroup === "minor"} onChange={() => setAgeGroup("minor")} /> Under 18</label>
            </div>
            {fieldError("ageGroup") && <p className="field-error" id="ageGroup-error">{fieldError("ageGroup")}</p>}
          </div>

          {ageGroup === "minor" && (
            <div className="minor-notice field--wide">
              <strong>Parent or legal guardian required</strong>
              <p>NASA’s 2026 terms require an under-18 participant to be registered by a parent or legal guardian and accompanied by them throughout the event.</p>
              <label className="check-row">
                <input type="checkbox" name="guardianAcknowledged" aria-invalid={Boolean(fieldError("guardianAcknowledged"))} aria-describedby={describedBy("guardianAcknowledged")} />
                <span>I am the parent/legal guardian submitting this local registration and I understand the accompaniment requirement.</span>
              </label>
              {fieldError("guardianAcknowledged") && <p className="field-error" id="guardianAcknowledged-error">{fieldError("guardianAcknowledged")}</p>}
            </div>
          )}

          <div className="field">
            <label htmlFor="participantProfile">Current profile</label>
            <select id="participantProfile" name="participantProfile" defaultValue="" aria-invalid={Boolean(fieldError("participantProfile"))} aria-describedby={describedBy("participantProfile")}>
              <option value="" disabled>Select one</option>
              <option value="student">Student</option>
              <option value="professional">Professional</option>
              <option value="other">Another path</option>
            </select>
            {fieldError("participantProfile") && <p className="field-error" id="participantProfile-error">{fieldError("participantProfile")}</p>}
          </div>
          <div className="field">
            <label htmlFor="teamStatus">Team status</label>
            <select id="teamStatus" name="teamStatus" defaultValue="" aria-invalid={Boolean(fieldError("teamStatus"))} aria-describedby={describedBy("teamStatus")}>
              <option value="" disabled>Select one</option>
              <option value="have-team">I have a team</option>
              <option value="looking">I am looking for a team</option>
              <option value="open">I am open to either</option>
            </select>
            {fieldError("teamStatus") && <p className="field-error" id="teamStatus-error">{fieldError("teamStatus")}</p>}
          </div>
          <div className="field field--wide">
            <span className="field-label" id="skills-label">Skills and interests <small>Choose one or more</small></span>
            <div className="skill-options" aria-labelledby="skills-label">
              {skills.map(([value, label]) => <label key={value}><input type="checkbox" name="skills" value={value} /><span>{label}</span></label>)}
            </div>
            {fieldError("skills") && <p className="field-error" id="skills-error">{fieldError("skills")}</p>}
          </div>
        </div>
      </fieldset>

      <fieldset>
        <legend><span>04</span> Official registration</legend>
        <div className="official-note">
          <strong>This website records local Jordan coordination only.</strong>
          <p>Every participant must also register through the official NASA Space Apps platform before the event. We cannot verify your NASA account or ask for its password.</p>
        </div>
        <div className="field">
          <label htmlFor="nasaStatus">Official NASA Space Apps status</label>
          <select id="nasaStatus" name="nasaStatus" defaultValue="" aria-invalid={Boolean(fieldError("nasaStatus"))} aria-describedby={describedBy("nasaStatus", "nasa-help")}>
            <option value="" disabled>Select one</option>
            <option value="complete">I have registered on the official platform</option>
            <option value="not-yet">I have not registered there yet</option>
            <option value="unsure">I am not sure</option>
          </select>
          <p className="field-help" id="nasa-help">This is self-reported and is not treated as verified.</p>
          {fieldError("nasaStatus") && <p className="field-error" id="nasaStatus-error">{fieldError("nasaStatus")}</p>}
        </div>
      </fieldset>

      <div className="consent-block">
        <label className="check-row">
          <input type="checkbox" name="consent" aria-invalid={Boolean(fieldError("consent"))} aria-describedby={describedBy("consent", "consent-help")} />
          <span>I consent to MENA storing these details to coordinate the 2026 Jordan Local Event, as described in the <a href="/privacy">privacy notice</a>.</span>
        </label>
        <p className="field-help" id="consent-help">Registration is free. Do not include passwords, identification numbers, or sensitive documents.</p>
        {fieldError("consent") && <p className="field-error" id="consent-error">{fieldError("consent")}</p>}
      </div>

      <button className="button button--submit" type="submit" disabled={state === "loading"}>
        {state === "loading" ? <><LoaderCircle className="spin" aria-hidden="true" /> Recording…</> : <>Record local registration <ArrowRight aria-hidden="true" size={19} /></>}
      </button>
      <p className="form-footnote" aria-live="polite">{state === "loading" ? "Recording your local registration…" : "Submitting does not create or confirm an official NASA Space Apps account."}</p>
    </form>
  );
}
