"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { TeamLocation, TeamRegistrationResponseV2 } from "@/contracts/registration.v2";
import { apiBaseUrl } from "@/lib/registration-client";
import { officialLinks } from "@/content/event";
import { blankMember, emptyTeamForm, toTeamPayload, validateTeamStep, type TeamFormState } from "@/lib/team-registration-form";

const titles = ["Official registration", "Your team", "Organization & age", "Team lead", "Experience", "Declarations"];
const fieldsByStep = [
  ["officialRegistered", "localEvent", "participationMode"],
  ["teamName", "members", "memberPermission"],
  ["affiliated", "organizationType", "organizationName", "registeringFromSchool", "adultShepherd", "guardianConsentConfirmed"],
  ["nationality", "city", "organization", "fieldOfStudy", "occupation", "profileUrl"],
  ["previousProjects", "priorSpaceAppsYear"],
  ["agreesConduct", "emergencyContact", "mediaConsent", "healthOrAccessNeeds", "additionalNotes", "consentPrivacy"]
];
const stepForError = (field: string) => Math.max(1, fieldsByStep.findIndex(fields => fields.includes(field)) + 1);

function TextField({ label, name, value, onChange, error, type = "text", optional = false, maxLength = 160 }: {
  label: string; name: string; value: string; onChange: (value: string) => void;
  error?: string; type?: string; optional?: boolean; maxLength?: number;
}) {
  return <div className="field">
    <label className="field-label" htmlFor={name}>{label} {optional && <span className="field-optional">Optional</span>}</label>
    <input id={name} name={name} type={type} maxLength={maxLength} value={value}
      onChange={event => onChange(event.target.value)} aria-invalid={Boolean(error) || undefined}
      aria-describedby={error ? `${name}-error` : undefined} />
    {error && <p className="field-error" id={`${name}-error`}>{error}</p>}
  </div>;
}

function YesNo({ label, name, value, onChange, error }: {
  label: string; name: string; value: boolean | null; onChange: (value: boolean) => void; error?: string;
}) {
  return <fieldset className="field" aria-describedby={error ? `${name}-error` : undefined}>
    <legend className="field-label">{label}</legend>
    <div className="inline-options">
      {[true, false].map(option => <label className="check-row" key={String(option)}>
        <input type="radio" name={name} checked={value === option} onChange={() => onChange(option)} />
        {option ? "Yes" : "No"}
      </label>)}
    </div>
    {error && <p className="field-error" id={`${name}-error`}>{error}</p>}
  </fieldset>;
}

export function TeamRegistrationForm({ initialLocation }: { initialLocation?: TeamLocation }) {
  const router = useRouter();
  const [state, setState] = useState<TeamFormState>(() => emptyTeamForm(initialLocation));
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [dirty, setDirty] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const initialStep = useRef(true);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  useEffect(() => {
    if (initialStep.current) { initialStep.current = false; return; }
    headingRef.current?.focus();
  }, [step]);

  const update = <K extends keyof TeamFormState>(key: K, value: TeamFormState[K]) => {
    setDirty(true);
    setState(current => ({ ...current, [key]: value }));
  };
  const updateMember = (index: number, key: "fullName" | "email" | "phone" | "under18", value: string | boolean) => {
    setDirty(true);
    setState(current => ({ ...current, members: current.members.map((member, i) => i === index ? { ...member, [key]: value } : member) }));
  };
  const error = (name: string) => errors[name] && <p className="field-error" id={`${name}-error`}>{errors[name]}</p>;
  const focusError = (field: string) => {
    const name = field === "members" ? "member-0-name" : field;
    window.requestAnimationFrame(() => document.querySelector<HTMLElement>(`[name="${name}"]`)?.focus());
  };
  const advance = () => {
    const found = validateTeamStep(step, state);
    setErrors(found);
    if (Object.keys(found).length) {
      setStatus("Please review the marked answers before continuing.");
      focusError(Object.keys(found)[0]);
      return;
    }
    setStatus("");
    setStep(value => Math.min(6, value + 1));
  };
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    for (let candidate = 1; candidate <= 6; candidate++) {
      const found = validateTeamStep(candidate, state);
      if (Object.keys(found).length) {
        setErrors(found);
        setStep(candidate);
        setStatus("Please review the marked answers before submitting.");
        if (candidate === step) focusError(Object.keys(found)[0]);
        return;
      }
    }
    if (!apiBaseUrl) { setStatus("Registration is unavailable. Please contact contact@menaorg.com."); return; }
    setSubmitting(true);
    setStatus("");
    try {
      const response = await fetch(`${apiBaseUrl}/api/v2/register`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(toTeamPayload(state))
      });
      const result = await response.json() as TeamRegistrationResponseV2;
      if (response.status === 201 && result.ok) {
        setDirty(false);
        router.push(`/register/confirmation/?location=${result.data.localEvent}`);
        return;
      }
      if (!result.ok && result.error.code === "VALIDATION_ERROR" && result.error.fields) {
        const serverErrors = Object.fromEntries(Object.entries(result.error.fields).map(([key, list]) => [key, list.join(" ")]));
        setErrors(serverErrors);
        const first = Object.keys(serverErrors)[0];
        if (first) setStep(stepForError(first));
        setStatus("Some answers need correcting. Review the marked fields, then submit again.");
      } else if (!result.ok) {
        setStatus(`${result.error.message} ${result.error.requestId ? `Reference: ${result.error.requestId}.` : ""}`);
      }
    } catch {
      setStatus("We could not reach the registration service. Your team was not registered. Please try again.");
    } finally { setSubmitting(false); }
  };

  return <form className="registration-form team-form" onSubmit={submit} noValidate>
    <div className="form-progress">
      <p className="form-progress__label">Step {step} of 6 — {titles[step - 1]}</p>
      <ol className="form-progress__track">{titles.map((title, index) =>
        <li key={title} data-state={index + 1 < step ? "done" : index + 1 === step ? "current" : "ahead"} aria-current={index + 1 === step ? "step" : undefined}>
          <span className="sr-only">{title}</span>
        </li>)}</ol>
    </div>
    <h2 className="form-step-heading" tabIndex={-1} ref={headingRef}>{titles[step - 1]}</h2>

    {step === 1 && <div className="team-form__stack">
      <p>This is the local team form for 2026. Every member must register on the official NASA Space Apps website first.</p>
      <p><a className="text-link" href={officialLinks.register} target="_blank" rel="noreferrer">Open official NASA registration</a></p>
      <label className="check-row"><input type="checkbox" name="officialRegistered" checked={state.officialRegistered}
        onChange={event => update("officialRegistered", event.target.checked)} />
        <span>I confirm that our team has registered on the official NASA Space Apps website.</span></label>
      {error("officialRegistered")}
      <fieldset className="field"><legend className="field-label">Which local event did your team register for?</legend>
        <div className="choice-grid">{(["amman", "aqaba"] as const).map(city => <label className="choice-panel" key={city} data-selected={state.localEvent === city || undefined}>
          <input type="radio" name="localEvent" checked={state.localEvent === city} onChange={() => {
            update("localEvent", city); update("participationMode", city === "amman" ? "amman-in-person" : "");
          }} /><span className="choice-panel__body">{city.toUpperCase()}</span>
        </label>)}</div>{error("localEvent")}</fieldset>
      {state.localEvent === "amman" && <p className="field-help">Amman participation is in person. Remote attendance is unavailable.</p>}
      {state.localEvent === "aqaba" && <fieldset className="field"><legend className="field-label">How will your team participate?</legend>
        <div className="inline-options">
          <label className="check-row"><input type="radio" name="participationMode" checked={state.participationMode === "aqaba-remote"} onChange={() => update("participationMode", "aqaba-remote")} />Online / remote</label>
          <label className="check-row"><input type="radio" name="participationMode" checked={state.participationMode === "amman-in-person"} onChange={() => update("participationMode", "amman-in-person")} />In person at the Amman event</label>
        </div>{error("participationMode")}</fieldset>}
      <p className="field-help">No overnight accommodation is provided. Teams travelling to Amman arrange their own travel and stay.</p>
    </div>}

    {step === 2 && <div className="team-form__stack">
      <p>Use the same team details as your official NASA registration.</p>
      <p>Enter the team lead as Member 1. Their name, email and phone will carry through to the submission.</p>
      <TextField label="Team name" name="teamName" value={state.teamName} onChange={value => update("teamName", value)} error={errors.teamName} maxLength={120} />
      <div className="field"><label className="field-label" htmlFor="memberCount">Total team members</label>
        <select id="memberCount" value={state.members.length} onChange={event => {
          const count = Number(event.target.value);
          setState(current => ({ ...current, members: Array.from({ length: count }, (_, i) => current.members[i] ?? blankMember()) }));
          setDirty(true);
        }}>{[4, 5, 6].map(count => <option key={count} value={count}>{count} members</option>)}</select></div>
      <div className="team-form__members" role="group" aria-label="Team members">{state.members.map((member, index) =>
        <fieldset className="team-form__member" key={index}>
          <legend>Member {index + 1}{index === 0 ? " — team lead" : ""}</legend>
          <div className="form-grid">
            <TextField label="Full name" name={`member-${index}-name`} value={member.fullName} onChange={value => updateMember(index, "fullName", value)} maxLength={120} />
            <TextField label="Email" name={`member-${index}-email`} type="email" value={member.email} onChange={value => updateMember(index, "email", value)} maxLength={254} />
            <TextField label="Phone / WhatsApp" name={`member-${index}-phone`} type="tel" value={member.phone} onChange={value => updateMember(index, "phone", value)} maxLength={32} />
          </div>
        </fieldset>)}</div>{error("members")}
      <label className="check-row"><input type="checkbox" name="memberPermission" checked={state.memberPermission}
        onChange={event => update("memberPermission", event.target.checked)} />
        I confirm that each team member has agreed to me submitting their details.</label>{error("memberPermission")}
    </div>}

    {step === 3 && <div className="team-form__stack">
      <YesNo label="Are you affiliated with an organization?" name="affiliated" value={state.affiliated} onChange={value => {
        update("affiliated", value);
        if (!value) setState(current => ({ ...current, organizationType: "", organizationName: "" }));
      }} error={errors.affiliated} />
      {state.affiliated && <div className="form-grid">
        <div className="field"><label className="field-label" htmlFor="organizationType">Organization type</label>
          <select id="organizationType" name="organizationType" value={state.organizationType} onChange={event => update("organizationType", event.target.value as TeamFormState["organizationType"])}>
            <option value="">Choose a type</option><option value="university">University / college</option><option value="company">Company</option>
            <option value="school">School</option><option value="nonprofit">NGO / nonprofit</option><option value="other">Other</option>
          </select>{error("organizationType")}</div>
        <TextField label="Organization name" name="organizationName" value={state.organizationName} onChange={value => update("organizationName", value)} error={errors.organizationName} />
      </div>}
      <YesNo label="Are you registering from a school?" name="registeringFromSchool" value={state.registeringFromSchool}
        onChange={value => update("registeringFromSchool", value)} error={errors.registeringFromSchool} />
      <fieldset className="field"><legend className="field-label">Under-18 team members</legend>
        <p className="field-help">Choose an answer for each member. Under-18 members need signed consent and a registered adult shepherd present for in-person participation.</p>
        {state.members.map((member, index) => <YesNo key={index} label={`${member.fullName || `Member ${index + 1}`} is under 18`} name={`member-${index}-under18`}
          value={member.under18} onChange={value => updateMember(index, "under18", value)} />)}{error("members")}
      </fieldset>
      {state.members.some(member => member.under18) && <fieldset className="team-form__member"><legend>Adult shepherd</legend>
        <div className="form-grid">
          <TextField label="Full name" name="adultShepherdName" value={state.adultShepherd?.fullName ?? ""}
            onChange={value => update("adultShepherd", { ...state.adultShepherd, fullName: value, email: state.adultShepherd?.email ?? "", phone: state.adultShepherd?.phone ?? "" })} />
          <TextField label="Email" name="adultShepherdEmail" type="email" value={state.adultShepherd?.email ?? ""}
            onChange={value => update("adultShepherd", { fullName: state.adultShepherd?.fullName ?? "", email: value, phone: state.adultShepherd?.phone ?? "" })} />
          <TextField label="Phone" name="adultShepherdPhone" type="tel" value={state.adultShepherd?.phone ?? ""}
            onChange={value => update("adultShepherd", { fullName: state.adultShepherd?.fullName ?? "", email: state.adultShepherd?.email ?? "", phone: value })} />
        </div>{error("adultShepherd")}</fieldset>}
      {state.members.some(member => member.under18) && <div>
        <label className="check-row"><input type="checkbox" name="guardianConsentConfirmed" checked={state.guardianConsentConfirmed}
          onChange={event => update("guardianConsentConfirmed", event.target.checked)} />
          I confirm that signed guardian consent has been arranged for each under-18 member.</label>
        {error("guardianConsentConfirmed")}
      </div>}
    </div>}

    {step === 4 && <div className="form-grid">
      <p className="team-form__lead-note">Member 1 is the team lead. Their contact details were entered with the team roster.</p>
      <TextField label="Nationality" name="nationality" value={state.nationality} onChange={value => update("nationality", value)} error={errors.nationality} maxLength={80} />
      <TextField label="City of residence" name="city" value={state.city} onChange={value => update("city", value)} error={errors.city} maxLength={80} />
      <TextField label="University / school / workplace" name="organization" value={state.organization} onChange={value => update("organization", value)} error={errors.organization} />
      <TextField label="Field of study or academic background" name="fieldOfStudy" value={state.fieldOfStudy} onChange={value => update("fieldOfStudy", value)} error={errors.fieldOfStudy} />
      <TextField label="Occupation" name="occupation" value={state.occupation} onChange={value => update("occupation", value)} error={errors.occupation} />
      <TextField label="LinkedIn / GitHub profile" name="profileUrl" type="url" value={state.profileUrl} onChange={value => update("profileUrl", value)} error={errors.profileUrl} optional maxLength={200} />
    </div>}

    {step === 5 && <div className="team-form__stack">
      <div className="field"><label className="field-label" htmlFor="previousProjects">Previous projects, competitions or hackathons <span className="field-optional">Optional</span></label>
        <textarea id="previousProjects" name="previousProjects" rows={5} maxLength={2000} value={state.previousProjects} onChange={event => update("previousProjects", event.target.value)} /></div>
      <fieldset className="field"><legend className="field-label">Has your team participated in NASA Space Apps in 2025 or 2024?</legend>
        <div className="inline-options">{(["2025", "2024", "none"] as const).map(value => <label className="check-row" key={value}>
          <input type="radio" name="priorSpaceAppsYear" checked={state.priorSpaceAppsYear === value} onChange={() => update("priorSpaceAppsYear", value)} />
          {value === "none" ? "No" : `Yes, ${value}`}</label>)}</div>{error("priorSpaceAppsYear")}</fieldset>
    </div>}

    {step === 6 && <div className="team-form__stack">
      <label className="check-row"><input type="checkbox" name="agreesConduct" checked={state.agreesConduct} onChange={event => update("agreesConduct", event.target.checked)} />
        <span>I agree to the <a href={officialLinks.participantTerms} target="_blank" rel="noreferrer">NASA Space Apps participant rules</a> and <Link href="/terms/" target="_blank">local event rules</Link>.</span></label>{error("agreesConduct")}
      <label className="check-row"><input type="checkbox" checked={state.emergencyContact !== null} onChange={event => update("emergencyContact", event.target.checked ? { fullName: "", relationship: "", phone: "" } : null)} />Add an emergency contact (optional)</label>
      {state.emergencyContact && <div className="form-grid">
        <TextField label="Contact name" name="emergencyName" value={state.emergencyContact.fullName} onChange={value => update("emergencyContact", { ...state.emergencyContact!, fullName: value })} />
        <TextField label="Relationship" name="emergencyRelationship" value={state.emergencyContact.relationship} onChange={value => update("emergencyContact", { ...state.emergencyContact!, relationship: value })} maxLength={80} />
        <TextField label="Phone" name="emergencyPhone" type="tel" value={state.emergencyContact.phone} onChange={value => update("emergencyContact", { ...state.emergencyContact!, phone: value })} maxLength={32} />
      </div>}{error("emergencyContact")}
      <YesNo label="Do you consent to being photographed or filmed for event documentation and outreach?" name="mediaConsent"
        value={state.mediaConsent} onChange={value => update("mediaConsent", value)} error={errors.mediaConsent} />
      <div className="field"><label className="field-label" htmlFor="healthOrAccessNeeds">Health considerations, allergies or accessibility needs <span className="field-optional">Optional</span></label>
        <p className="field-help">Share only what the local organizers need to support your attendance.</p>
        <textarea id="healthOrAccessNeeds" rows={4} maxLength={2000} value={state.healthOrAccessNeeds} onChange={event => update("healthOrAccessNeeds", event.target.value)} /></div>
      <div className="field"><label className="field-label" htmlFor="additionalNotes">Additional notes <span className="field-optional">Optional</span></label>
        <textarea id="additionalNotes" rows={4} maxLength={2000} value={state.additionalNotes} onChange={event => update("additionalNotes", event.target.value)} /></div>
      <label className="check-row"><input type="checkbox" name="consentPrivacy" checked={state.consentPrivacy} onChange={event => update("consentPrivacy", event.target.checked)} />
        <span>I have read and accept the <Link href="/privacy/" target="_blank">Privacy Policy</Link> for this team submission.</span></label>{error("consentPrivacy")}
    </div>}

    <div className="sr-honeypot" aria-hidden="true"><label htmlFor="teamWebsite">Leave empty</label>
      <input id="teamWebsite" name="website" tabIndex={-1} autoComplete="off" value={state.website} onChange={event => update("website", event.target.value)} /></div>
    <div className="form-status" role="status" aria-live="polite">{status && <p className="form-status__message">{status}</p>}</div>
    <div className="form-actions">
      {step > 1 && <button type="button" className="button button--ghost" onClick={() => { setStep(value => value - 1); setErrors({}); setStatus(""); }}><ArrowLeft size={18} aria-hidden="true" /> Back</button>}
      {step < 6 ? <button type="button" className="button button--primary" onClick={advance}>Continue <ArrowRight size={18} aria-hidden="true" /></button>
        : <button type="submit" className="button button--primary" disabled={submitting}>{submitting ? "Submitting…" : "Submit team registration"}</button>}
    </div>
  </form>;
}
