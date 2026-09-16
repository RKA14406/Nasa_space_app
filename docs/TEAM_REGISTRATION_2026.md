# 2026 team registration

On 16 September 2026 the client supplied the 2025 Amman & Aqaba local registration PDF as the guide for the new 2026 form, then explicitly confirmed that one team lead submits the whole team. This supersedes the individual eight-step flow in `CONTENT_SPEC.md` §7. The old API contract remains available for compatibility; the public site now uses v2.

The 2025 form's question sequence is preserved in six digital steps: official NASA registration and local event, team structure and four to six members, organization and under-18 details, lead's personal and education details, prior experience, and final declarations. References to 2025 as the current event become 2026. The prior-participation choices become 2025, 2024, or none. The event dates remain 13–14 November 2026.

The 2025 rules supplied by the client are carried forward: Amman in person; Aqaba remotely or in person at Amman; no overnight accommodation; under-18 members need signed guardian consent and an adult shepherd on the team. The form records confirmation of signed consent but does not collect or store a signed document. The lead confirms each member has agreed to the submission.

Member 1 is the team lead. Their name, email and phone are entered once in the team roster and reused as the contact and lead details in the API payload.

`nasa-backend` owns `POST /api/v2/register`, `registration.v2.ts`, validation, and migration `0006_team_registration.sql`. The site mirrors the contract and sends no cookies. Deploy the migration and backend before the frontend. The v1 endpoint and its stored data remain available; both registration paths count against the same city capacity.

Team member details and the optional health/accessibility field are sensitive. The team summary CSV omits the health field and member roster; full details are available only in the authenticated, audited organizer view. The legal pages are drafts and require client review before launch.
