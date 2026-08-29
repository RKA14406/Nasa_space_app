"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { SKILL_OPTIONS, type LocalEvent } from "@/contracts/registration.v1";
import {
  applyConditionalRules,
  countries,
  emptyForm,
  MOTIVATION_MAX,
  MOTIVATION_MIN,
  skillLabels,
  stepForField,
  steps,
  toPayload,
  toggleSkill,
  validateStep,
  type FormState,
  type StepId
} from "@/lib/registration-form";
import { submitRegistration, type SubmitResult } from "@/lib/registration-client";
import { registerPage } from "@/content/pages";

/**
 * The eight-step registration form.
 *
 * State lives in one object here and is NOT persisted to localStorage: it is
 * personal data on a shared-device risk profile, and the client has not
 * consented to storing it. Going back through the steps keeps everything
 * because nothing is unmounted-and-lost — the state outlives the step.
 */
export function RegistrationForm({ initialLocation }: { initialLocation?: LocalEvent }) {
  const router = useRouter();
  const [state, setState] = useState<FormState>(() =>
    initialLocation ? { ...emptyForm, localEvent: initialLocation } : emptyForm
  );
  const [step, setStep] = useState<StepId>(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [countdown, setCountdown] = useState(0);
  const [dirty, setDirty] = useState(false);
  const statusRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  // Set when a step change is caused by a server-reported field error. The
  // heading-focus effect below must not steal focus from that field: being
  // dropped on a heading instead of the input you have to fix is worse than no
  // focus management at all.
  const pendingFieldFocus = useRef<string | null>(null);

  const set = useCallback(<K extends keyof FormState>(key: K, value: FormState[K]) => {
    setDirty(true);
    // Every write goes through applyConditionalRules, so skillsOther and
    // teamName are cleared the instant their condition stops holding rather
    // than merely being hidden. The backend rejects a stale value.
    setState((current) => applyConditionalRules({ ...current, [key]: value }));
  }, []);

  // Warn before losing answers. Registered only while there is something to
  // lose, and removed the moment the form succeeds.
  useEffect(() => {
    if (!dirty || result?.kind === "success") return;
    const warn = (windowEvent: BeforeUnloadEvent) => windowEvent.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, result]);

  // Rate limiting: count the wait down rather than leaving a dead button.
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setTimeout(() => setCountdown((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [countdown]);

  useEffect(() => {
    const field = pendingFieldFocus.current;
    if (field) {
      pendingFieldFocus.current = null;
      const element = document.querySelector<HTMLElement>(`[name="${field}"]`);
      element?.focus();
      element?.scrollIntoView({ block: "center", behavior: "auto" });
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  const focusField = useCallback((field: string) => {
    const element = document.querySelector<HTMLElement>(`[name="${field}"]`);
    element?.focus();
    element?.scrollIntoView({ block: "center", behavior: "auto" });
  }, []);

  const goNext = () => {
    const stepErrors = validateStep(step, state);
    setErrors(stepErrors);
    const first = Object.keys(stepErrors)[0];
    if (first) {
      focusField(first);
      return;
    }
    setStep((current) => Math.min(8, current + 1) as StepId);
  };

  const goBack = () => {
    setErrors({});
    setStep((current) => Math.max(1, current - 1) as StepId);
  };

  const onSubmit = async (formEvent: React.FormEvent) => {
    formEvent.preventDefault();
    if (submitting || countdown > 0) return;

    const stepErrors = validateStep(8, state);
    setErrors(stepErrors);
    if (Object.keys(stepErrors).length > 0) {
      focusField(Object.keys(stepErrors)[0]);
      return;
    }

    setSubmitting(true);
    setResult(null);
    const outcome = await submitRegistration(toPayload(state));
    setSubmitting(false);
    setResult(outcome);

    if (outcome.kind === "success") {
      setDirty(false);
      router.push(`/register/confirmation/?location=${outcome.data.localEvent}`);
      return;
    }

    if (outcome.kind === "validation") {
      // A 400 means the server disagreed with the client's own checks. Show it
      // where the participant can act on it: on the field, on its step.
      const fieldErrors = Object.fromEntries(
        Object.entries(outcome.fields).map(([field, list]) => [field, list.join(" ")])
      );
      setErrors(fieldErrors);
      const first = Object.keys(fieldErrors)[0];
      if (first) {
        pendingFieldFocus.current = first;
        const target = stepForField(first);
        setStep(target);
        // Already on that step, so no step effect will fire to do it for us.
        if (target === step) {
          pendingFieldFocus.current = null;
          window.requestAnimationFrame(() => focusField(first));
        }
      }
    }

    if (outcome.kind === "rateLimited") setCountdown(outcome.retryAfterSeconds);
    statusRef.current?.focus();
  };

  const motivationLength = state.motivation.trim().length;
  const stepMeta = useMemo(() => steps.find((candidate) => candidate.id === step)!, [step]);

  const error = (field: string) =>
    errors[field] ? (
      <p className="field-error" id={`${field}-error`}>
        {errors[field]}
      </p>
    ) : null;

  const fieldProps = (field: string) => ({
    name: field,
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `${field}-error` : undefined
  });

  return (
    <form className="registration-form" onSubmit={onSubmit} noValidate>
      <div className="form-progress">
        <p className="form-progress__label">
          Step {step} of 8 — {stepMeta.title}
        </p>
        <ol className="form-progress__track">
          {steps.map((candidate) => (
            <li
              key={candidate.id}
              data-state={candidate.id < step ? "done" : candidate.id === step ? "current" : "ahead"}
              aria-current={candidate.id === step ? "step" : undefined}
            >
              <span className="sr-only">{candidate.title}</span>
            </li>
          ))}
        </ol>
      </div>

      <h2 className="form-step-heading" tabIndex={-1} ref={headingRef}>
        {stepMeta.title}
      </h2>

      {step === 1 && (
        <div className="form-grid">
          <div className="field">
            <label className="field-label" htmlFor="fullName">Full Name</label>
            <input id="fullName" type="text" autoComplete="name" maxLength={120} value={state.fullName} onChange={(e) => set("fullName", e.target.value)} {...fieldProps("fullName")} />
            {error("fullName")}
          </div>
          <div className="field">
            <label className="field-label" htmlFor="email">Email Address</label>
            <input id="email" type="email" autoComplete="email" maxLength={254} value={state.email} onChange={(e) => set("email", e.target.value)} {...fieldProps("email")} />
            {error("email")}
          </div>
          <div className="field">
            <label className="field-label" htmlFor="phone">Phone Number</label>
            <input id="phone" type="tel" autoComplete="tel" maxLength={32} value={state.phone} onChange={(e) => set("phone", e.target.value)} {...fieldProps("phone")} />
            <p className="field-help">Include your country code, for example +962.</p>
            {error("phone")}
          </div>
          <div className="field">
            <label className="field-label" htmlFor="country">Country</label>
            <select id="country" autoComplete="country" value={state.country} onChange={(e) => set("country", e.target.value)} {...fieldProps("country")}>
              {countries.map((entry) => (
                <option key={entry.code} value={entry.code}>{entry.name}</option>
              ))}
            </select>
            {error("country")}
          </div>
          <div className="field">
            <label className="field-label" htmlFor="city">City</label>
            <input id="city" type="text" autoComplete="address-level2" maxLength={80} value={state.city} onChange={(e) => set("city", e.target.value)} {...fieldProps("city")} />
            {error("city")}
          </div>
          <div className="field field--wide">
            <label className="field-label" htmlFor="organization">University / School / Organization</label>
            <input id="organization" type="text" autoComplete="organization" maxLength={160} value={state.organization} onChange={(e) => set("organization", e.target.value)} {...fieldProps("organization")} />
            {error("organization")}
          </div>
          <div className="field field--wide">
            <label className="field-label" htmlFor="occupation">Current Position / Occupation</label>
            <input id="occupation" type="text" autoComplete="organization-title" maxLength={120} value={state.occupation} onChange={(e) => set("occupation", e.target.value)} {...fieldProps("occupation")} />
            {error("occupation")}
          </div>
        </div>
      )}

      {step === 2 && (
        <fieldset className="field" {...fieldProps("localEvent")}>
          <legend className="field-label">Which location would you like to participate in?</legend>
          <div className="choice-grid">
            {registerPage.selectLocation.options.map((option) => (
              <label className="choice-panel" key={option.value} data-selected={state.localEvent === option.value || undefined}>
                <input type="radio" name="localEvent" value={option.value} checked={state.localEvent === option.value} onChange={() => set("localEvent", option.value as LocalEvent)} />
                <span className="choice-panel__body">{option.label}</span>
              </label>
            ))}
          </div>
          {error("localEvent")}
        </fieldset>
      )}

      {step === 3 && (
        <>
          <YesNo
            name="participatedBefore"
            legend="Have you participated in NASA Space Apps Challenge before?"
            value={state.participatedBefore}
            onChange={(value) => set("participatedBefore", value)}
            error={errors.participatedBefore}
          />
          <YesNo
            name="firstHackathon"
            legend="Is this your first hackathon?"
            value={state.firstHackathon}
            onChange={(value) => set("firstHackathon", value)}
            error={errors.firstHackathon}
          />
        </>
      )}

      {step === 4 && (
        <>
          <fieldset className="field">
            <legend className="field-label">What skills do you bring?</legend>
            <p className="field-help">Choose at least one.</p>
            <div className="skill-options">
              {SKILL_OPTIONS.map((skill) => (
                <label className="check-row" key={skill} data-selected={state.skills.includes(skill) || undefined}>
                  <input
                    type="checkbox"
                    name="skills"
                    value={skill}
                    checked={state.skills.includes(skill)}
                    onChange={() => {
                      setDirty(true);
                      setState((current) => toggleSkill(current, skill));
                    }}
                  />
                  <span>{skillLabels[skill]}</span>
                </label>
              ))}
            </div>
            {error("skills")}
          </fieldset>
          {state.skills.includes("other") && (
            <div className="field">
              <label className="field-label" htmlFor="skillsOther">Other — which skill?</label>
              <input id="skillsOther" type="text" maxLength={200} value={state.skillsOther} onChange={(e) => set("skillsOther", e.target.value)} {...fieldProps("skillsOther")} />
              {error("skillsOther")}
            </div>
          )}
        </>
      )}

      {step === 5 && (
        <>
          <YesNo
            name="hasTeam"
            legend="Do you already have a team?"
            value={state.hasTeam}
            onChange={(value) => set("hasTeam", value)}
            error={errors.hasTeam}
          />
          {state.hasTeam === true && (
            <div className="field">
              <label className="field-label" htmlFor="teamName">Team Name</label>
              <input id="teamName" type="text" maxLength={120} value={state.teamName} onChange={(e) => set("teamName", e.target.value)} {...fieldProps("teamName")} />
              {error("teamName")}
            </div>
          )}
          {state.hasTeam === false && (
            <label className="check-row">
              <input type="checkbox" name="wantsTeamMatch" checked={state.wantsTeamMatch} onChange={(e) => set("wantsTeamMatch", e.target.checked)} />
              <span>I would like to join a team.</span>
            </label>
          )}
        </>
      )}

      {step === 6 && (
        <div className="form-grid">
          <div className="field field--wide">
            <label className="field-label" htmlFor="hackathonExperience">Previous Hackathon Experience <span className="field-optional">Optional</span></label>
            <textarea id="hackathonExperience" rows={4} maxLength={1000} value={state.hackathonExperience} onChange={(e) => set("hackathonExperience", e.target.value)} {...fieldProps("hackathonExperience")} />
            {error("hackathonExperience")}
          </div>
          <div className="field field--wide">
            <label className="field-label" htmlFor="relevantExperience">Relevant Projects / Experience <span className="field-optional">Optional</span></label>
            <textarea id="relevantExperience" rows={4} maxLength={1000} value={state.relevantExperience} onChange={(e) => set("relevantExperience", e.target.value)} {...fieldProps("relevantExperience")} />
            {error("relevantExperience")}
          </div>
          <div className="field">
            <label className="field-label" htmlFor="linkedinUrl">LinkedIn Profile <span className="field-optional">Optional</span></label>
            <input id="linkedinUrl" type="url" inputMode="url" maxLength={200} placeholder="https://" value={state.linkedinUrl} onChange={(e) => set("linkedinUrl", e.target.value)} {...fieldProps("linkedinUrl")} />
            {error("linkedinUrl")}
          </div>
          <div className="field">
            <label className="field-label" htmlFor="portfolioUrl">GitHub / Portfolio / Website <span className="field-optional">Optional</span></label>
            <input id="portfolioUrl" type="url" inputMode="url" maxLength={200} placeholder="https://" value={state.portfolioUrl} onChange={(e) => set("portfolioUrl", e.target.value)} {...fieldProps("portfolioUrl")} />
            {error("portfolioUrl")}
          </div>
        </div>
      )}

      {step === 7 && (
        <div className="field">
          <label className="field-label" htmlFor="motivation">
            Why do you want to participate in NASA Space Apps Challenge 2026?
          </label>
          <textarea id="motivation" rows={8} maxLength={MOTIVATION_MAX} value={state.motivation} onChange={(e) => set("motivation", e.target.value)} {...fieldProps("motivation")} />
          {/*
            The 50-character minimum needs a live count. Without one the
            participant writes what feels like enough, presses submit, and is
            told only then that it was too short.
          */}
          <p className="field-help" aria-live="polite">
            {motivationLength < MOTIVATION_MIN
              ? `${MOTIVATION_MIN - motivationLength} more characters needed`
              : `${motivationLength} of ${MOTIVATION_MAX} characters`}
          </p>
          {error("motivation")}
        </div>
      )}

      {step === 8 && (
        <div className="consent-block">
          <label className="check-row">
            <input type="checkbox" checked={state.consentTerms} onChange={(e) => set("consentTerms", e.target.checked)} {...fieldProps("consentTerms")} />
            <span>I accept the <Link href="/terms/">Terms &amp; Conditions</Link>.</span>
          </label>
          {error("consentTerms")}

          <label className="check-row">
            <input type="checkbox" checked={state.consentPrivacy} onChange={(e) => set("consentPrivacy", e.target.checked)} {...fieldProps("consentPrivacy")} />
            <span>I accept the <Link href="/privacy/">Privacy Policy</Link>.</span>
          </label>
          {error("consentPrivacy")}

          {/*
            Three SEPARATE checkboxes, and this one may stay false. Declining
            event communications must not block a registration, so it is never
            validated — only sent.
          */}
          <label className="check-row">
            <input type="checkbox" name="consentCommunication" checked={state.consentCommunication} onChange={(e) => set("consentCommunication", e.target.checked)} />
            <span>I consent to my information being used for event-related communication. <span className="field-optional">You can leave this unchecked and still register.</span></span>
          </label>
        </div>
      )}

      {/*
        Honeypot. Hidden from sighted users AND from assistive technology: a
        screen-reader user who fills it in would be silently rejected as a bot.
      */}
      <div className="sr-honeypot" aria-hidden="true">
        <label htmlFor="website">Leave this field empty</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" value={state.website} onChange={(e) => set("website", e.target.value)} />
      </div>

      <div className="form-status" ref={statusRef} tabIndex={-1} role="status" aria-live="polite">
        {result && result.kind !== "success" ? (
          <p className="form-status__message" data-kind={result.kind}>
            {result.kind === "rateLimited" && countdown > 0
              ? `Too many attempts from this connection. You can try again in ${countdown} second${countdown === 1 ? "" : "s"}.`
              : result.message}
          </p>
        ) : null}
      </div>

      <div className="form-actions">
        {step > 1 && (
          <button type="button" className="button button--ghost" onClick={goBack}>
            <ArrowLeft aria-hidden="true" size={18} /> Back
          </button>
        )}
        {step < 8 && (
          <button type="button" className="button button--primary" onClick={goNext}>
            Continue <ArrowRight aria-hidden="true" size={18} />
          </button>
        )}
        {step === 8 && (
          <button type="submit" className="button button--primary button--submit" disabled={submitting || countdown > 0}>
            {submitting ? (
              <>
                <Loader2 aria-hidden="true" size={18} className="spin" /> Submitting…
              </>
            ) : countdown > 0 ? (
              `Try again in ${countdown}s`
            ) : (
              "Submit registration"
            )}
          </button>
        )}
      </div>

      <p className="form-footnote">
        Your answers stay in this page until you submit them. Going back does not lose anything.
      </p>
    </form>
  );
}

function YesNo({
  name,
  legend,
  value,
  onChange,
  error
}: {
  name: string;
  legend: string;
  value: boolean | null;
  onChange: (value: boolean) => void;
  error?: string;
}) {
  return (
    <fieldset className="field" aria-invalid={error ? true : undefined} aria-describedby={error ? `${name}-error` : undefined}>
      <legend className="field-label">{legend}</legend>
      <div className="inline-options">
        <label className="check-row" data-selected={value === true || undefined}>
          <input type="radio" name={name} value="yes" checked={value === true} onChange={() => onChange(true)} />
          <span>Yes</span>
        </label>
        <label className="check-row" data-selected={value === false || undefined}>
          <input type="radio" name={name} value="no" checked={value === false} onChange={() => onChange(false)} />
          <span>No</span>
        </label>
      </div>
      {error ? <p className="field-error" id={`${name}-error`}>{error}</p> : null}
    </fieldset>
  );
}
