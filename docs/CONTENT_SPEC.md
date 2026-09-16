# Content Specification — NASA Space Apps Challenge, Amman & Aqaba 2026

## Team registration override — 16 September 2026

The client supplied the 2025 local registration form as the guide for a new 2026 team-led submission and confirmed that one lead enters all team members. This supersedes the individual eight-step registration in §7 and the local-first sequence in §6. The active flow is described in `TEAM_REGISTRATION_2026.md`; the old sections remain historical context. Every member completes official NASA registration first, then the lead submits the local team form.

## Navigation consolidation — 16 September 2026

The client approved five primary destinations in this order: **Home · The Event · About · 2025 · Help**, with **Register Now** separate. This supersedes the original route and navigation map in §1 for the current site, while retaining its approved copy and factual constraints.

- `/event/` contains the original Event content plus the Amman/Aqaba cards at `#locations` and the 2026 coming-soon statement at `#challenges`.
- `/2025/` contains the complete 2025 gallery once at `#gallery`; no 2025 photography moves to 2026 pages.
- `/help/` contains the unanswered FAQ at `#faq` and organizer contact details at `#contact`.
- `/locations/`, `/challenges/`, `/gallery/`, `/faq/`, and `/contact/` permanently redirect to those sections. Footer detail links point directly to the canonical anchors.
- The registration flow, legal pages, official NASA registration requirement, and approved copy remain as specified below.

**Status:** for client and maintainer review. This document is the content source of truth for the site rebuild. It contains no page or component code.

**Source:** client brief, MENA ORG, WhatsApp thread of 28 August 2026 (sections numbered 1–21 by the client). Where this document quotes the brief, the copy is **verbatim**. Nothing here is paraphrased, improved, or invented.

**Reading order:** §0 first — three premises in the current repository are now obsolete, and everything downstream depends on knowing that.

---

## §0 — Reconciliation with the existing specification

The repository already has a specification: `AGENTS.md`, `DESIGN.md`, `ASSET_SOURCES.md`, `README.md` and `src/content/event.ts`. This document does not sit alongside them. Where the brief and those documents conflict, **the brief is newer and wins** — but every override is listed here rather than applied silently.

| # | Conflict | Repository today | Brief | Resolution |
|---|---|---|---|---|
| 0.1 | **Event dates** | `event.ts` `dates: "November 14–15, 2026"`, `datesShort: "14—15 NOV 2026"`, cited in `ASSET_SOURCES.md` to spaceappschallenge.org/2026, checked 27 Aug 2026 | **13–14 November 2026** | **Use the brief.** The official-source citation is replaced with a note that the local organizer confirmed 13–14 November on 28 Aug 2026. The next reader must be able to see that the official page said something different and that this was deliberate, not an error. |
| 0.2 | **Registration model** | `AGENTS.md`: "Do not add local submission UI or a backend requirement to the public site." `DESIGN.md` (GitHub Pages edition, 28 Aug): "Replace local form collection with an editorial registration handoff to the official Space Apps platform." `README.md`: "This static website does not collect participant details or run a registration backend." | A real 8-step form POSTing cross-origin to the `nasa-backend` API | **Use the brief.** All three documents need an amendment commit. The site remains a static export with no SSR, no API routes and no database — the backend is a separate deployed service. |
| 0.3 | **Official NASA registration** | `/register` links out to the official platform as the registration action | Local registration is the action | **Moved, not removed.** Official NASA registration remains a **separate mandatory step**. Its message relocates, prominently, to `/register/confirmation`, and the backend's confirmation email carries the same message. See §6. |
| 0.4 | **Routes** | 4 (`/`, `/register`, `/2025`, `/privacy`) | 11 named, 13 in total | See §1. |
| 0.5 | **`participationSteps`** | `event.ts` step 02 "Register officially — Create or confirm your account on the official NASA Space Apps platform"; step 05 contains the inline date "November 14–15" | Local registration comes first; official registration becomes the mandatory second step | Revise both entries. Step 02's meaning changes, not only its wording. |
| 0.6 | **Dormant registration code** | `README.md` "Status" and `AGENTS.md` describe `src/server/registration-route.ts`, `src/lib/db/`, `src/lib/registration-schema.ts` and `src/components/RegistrationForm.tsx` as retained inactive source to be reused later | That code has moved to `nasa-backend` and is built against a superseded 11-field contract | **Delete all four.** See §0.a. |
| 0.8 | **Hero wordmark** | `DESIGN.md` (27 Aug): "Hero: preserve THE NEXT / FRONTIER" | The hero names the event: "NASA Space Apps Challenge / Amman & Aqaba 2026", with the intro line, the dates and two buttons | **Use the brief.** The theme is not deleted — it keeps its own section immediately below the hero, so it is moved rather than lost. This is the one place the brief overrides an explicit DESIGN.md instruction rather than merely adding to it. |
| 0.7 | **Timeline waypoint** | `event.ts` timeline `{ date: "NOV 14—15", title: "Space Apps weekend" }` | 13–14 November | Follows 0.1. The AUG 26 / SEP 17 / OCT 28 global milestones are **not** contradicted by the brief and stay as cited. |

**Explicitly preserved, not overridden by anything here:** the `DESIGN.md` colour system, typography, layout scale, motion budget, starfield, orbit motif, photography rules, `prefers-reduced-motion` behaviour, and WCAG 2.2 AA baseline; the `AGENTS.md` rules against inventing venues, schedules, sponsors, prizes, mentors, judges, biographies or challenge statements; and the rule that nothing may imply MENA ORG or a Local Lead is NASA, or that local registration replaces official NASA registration.

### §0.a — Code flagged for deletion

Built against the **old 11-field contract**. Field names, response shape and origin have all changed. **Do not adapt the old form** — it is not a starting point.

| Path | Now owned by |
|---|---|
| `src/server/registration-route.ts` | `nasa-backend`, `src/app/api/register/route.ts` |
| `src/lib/db/` (`index.ts`, `postgres.ts`, `sqlite.ts`, `types.ts`) | `nasa-backend`, its store layer |
| `src/lib/registration-schema.ts` | `nasa-backend`, `src/lib/registration-schema.ts` (23-field rewrite) |
| `src/components/RegistrationForm.tsx` | rebuilt from scratch against the contract in §7 |

The deletion commit must reference the `nasa-backend` commit that now owns each path, so the history records where the code went rather than reading as a loss.

### §0.b — README flagged for update

`README.md` currently states: *"Registration links to the official NASA Space Apps platform. This static website does not collect participant details or run a registration backend."* This becomes false the day the form ships. The "Overview", "Environment", "Routes" and "Status" sections all need revision. Not rewritten in this document — flagged.

---

## §1 — Site map

### §1.a — Defects in the brief, resolved

| Defect | Resolution |
|---|---|
| **Two sections numbered "14. REGISTRATION"** (messages 2:22 pm and 2:23 pm) | The second is a strict superset of the first — it repeats the location-selection step verbatim and then adds the full 8-step form. **Use the second; discard the first.** No content is lost. |
| **Numbers 11, 19 and 20 are missing** | Numbering gaps in the message thread, not missing content. Sections 10 → 12 and 18 → 21 are continuous in substance. **No follow-up needed**; recorded here so nobody hunts for them later. |
| **ABOUT structured two different ways** | The brief first proposes MENA ORG (§10), Founder (§10) and Local Leadership (§9) as separate sections. A later message (2:28 pm) explicitly merges them under one ABOUT / TEAM page, calling it cleaner and easier for the user. **The later message wins. ABOUT is one page.** |

The Arabic in the thread is instruction to the build team, not site copy. **The site is English.**

### §1.b — Routes

Existing: 4. Named in the brief: 11. Implied and also required: 2 more (`/register/confirmation`, `/terms`). Total 13.

| Route | Status | Brief sections | Notes |
|---|---|---|---|
| `/` | exists — rebuilt | 1; teasers of 2, 3, 12 | Hero image or video required |
| `/about` | **new** | 2, 10, 9 — merged in that order | About NASA Space Apps → In Jordan → MENA ORG → Founder → Local Leadership |
| `/event` | **new** | 3, 4, 5, 6 | The Event, Event Details, Who Can Participate, What Happens |
| `/locations` | **new** | 8; lead cards drawn from 9 | "CHOOSE YOUR LOCATION" |
| `/challenges` | **new** | 7 | **Shell only.** No 2025 challenges. Reads as "coming soon". |
| `/2025` | exists — extended | 12 | Existing archive plus the 2025 Experience stats |
| `/gallery` | **new** | 13 | Ten 2025 photographs, each year-labelled; see §5 |
| `/faq` | **new** | 16 | Ten questions supplied; **no answers supplied** |
| `/contact` | **new** | 17 | |
| `/register` | exists — **replaced** | 14 (second version) | Location selector, then the 8-step form |
| `/register/confirmation` | **new** | 15, plus the moved §0.3 message | |
| `/privacy` | exists — **placeholdered** | — | Current copy describes a site that collects nothing; see §8 |
| `/terms` | **new** — placeholder | — | See §8 |

### §1.c — Navigation (brief §21)

```
HOME | ABOUT | THE EVENT | LOCATIONS | CHALLENGES | 2025 | GALLERY | FAQ | CONTACT
```

Plus, at the edge, a persistent and visually distinct **REGISTER NOW** — the brief specifies a clear, fixed button: a **button, not a nav link**. It stays visible across breakpoints, including inside the mobile menu.

`/register`, `/register/confirmation`, `/privacy` and `/terms` are deliberately **not** in the nav. Registration is reached by the button; the legal pages by the footer and by the consent checkboxes.

### §1.d — Footer (brief §18)

Verbatim contents:

> NASA Space Apps Challenge
> Amman & Aqaba 2026
>
> Organized by MENA ORG

Links, **in the brief's own order** — which differs from the nav, and includes two entries the nav does not:

```
Home · About · The Event · Locations · Challenges · Registration · 2025 Experience · Gallery · FAQ · Contact
```

Then social media icons, email and phone. At the bottom:

> © 2026 NASA Space Apps Challenge – Amman & Aqaba

---

## §2 — Copy, verbatim

Every string below is exactly as the client supplied it. Do not paraphrase, correct, or improve. Where the brief supplies a heading but no body, that is recorded as a placeholder in §4 rather than filled in.

### `/` — Home (brief §1)

Title block:

> NASA Space Apps Challenge
> Amman & Aqaba 2026

Intro line:

> Join the world's largest annual global hackathon and use NASA's open data to solve real-world challenges on Earth and in space.

Displayed prominently:

> 13–14 November 2026
>
> Amman & Aqaba, Jordan

Two buttons:

> REGISTER NOW
> LEARN MORE

The brief requires a Hero Image or Video, from the 2025 edition or suitable Space Apps imagery, and the logos clearly present. See §5.

### `/about` (brief §2, §10, §9 — merged)

**Section 1 — heading:**

> ABOUT NASA SPACE APPS CHALLENGE

> NASA Space Apps Challenge is the largest annual global hackathon, bringing together a worldwide community of innovators to use NASA's data and Space Agency Partner data to address real-world challenges on Earth and in space.

**Section 2 — heading:**

> NASA SPACE APPS IN JORDAN

> Following the successful 2025 edition in Jordan, MENA ORG is continuing to host the NASA Space Apps Challenge Local Event in Jordan in 2026, bringing the experience to Amman & Aqaba.

**Section 3 — heading:**

> ORGANIZED BY MENA ORG

MENA logo, plus:

> MENA ORG is a women-led organization dedicated to advancing STEM education, space exploration, innovation, and youth development across the region.

**Section 4 — heading:**

> OUR ROLE

> As the local organizer of NASA Space Apps Challenge in Jordan, MENA ORG brings together youth, STEM communities, industry, academia, and the wider innovation ecosystem to create a collaborative environment where ideas can evolve into real-world solutions.

**Section 5 — heading:**

> MEET THE FOUNDER

Photograph of Eng. Salam Abualhayjaa, background removed.

> Eng. Salam Abualhayjaa
> Founder & CEO, MENA ORG

Bio:

> Jordanian astronaut candidate and space systems engineer dedicated to inspiring the next generation of space innovators.

**Section 6 — heading:**

> LOCAL LEADERSHIP

With their photographs:

> Eng. Wessam Sweiss
> Amman Local Lead
>
> Kamal Dia
> Aqaba Local Lead

Beneath them:

> Leading the local execution of NASA Space Apps Challenge 2026 across Amman and Aqaba.

### `/event` (brief §3, §4, §5, §6)

**Heading:**

> NASA SPACE APPS CHALLENGE 2026

> A Two-Day Innovation Experience

> Participants will:
>
> Explore NASA's open data and challenge themes
> Develop innovative ideas
> Build and refine solutions
> Receive guidance from mentors and experts
> Present their projects to judges
> Connect with peers and industry professionals

**Section — heading:**

> EVENT DETAILS

> Date
> 13–14 November 2026
>
> Locations
> Amman & Aqaba, Jordan
>
> Duration
> Two-Day Hackathon

**Section — heading:**

> WHO CAN PARTICIPATE?

> Students & Young Professionals
> Developers & Engineers
> Designers & Creatives
> Researchers & Scientists
> Entrepreneurs & Innovators
> Mentors & Industry Experts

The brief suggests cards or icons rather than a long text block. Closing line of the section:

> Bring your skills, ideas, and curiosity and collaborate with others to create innovative solutions.

**Section — heading "WHAT HAPPENS AT THE HACKATHON?", as six steps:**

> 01 — EXPLORE
> Explore NASA's open data and challenge themes.
>
> 02 — IDEATE
> Choose a challenge and develop your idea.
>
> 03 — BUILD
> Build and refine your solution with your team.
>
> 04 — COLLABORATE
> Work with people from different backgrounds and skill sets.
>
> 05 — GET MENTORED
> Receive guidance from mentors and experts.
>
> 06 — PRESENT
> Present your final project to the judges.

### `/locations` (brief §8)

**Heading:**

> CHOOSE YOUR LOCATION

Two cards:

> AMMAN
> Eng. Wessam Sweiss
> Amman Local Lead
>
> AQABA
> Kamal Dia
> Aqaba Local Lead

**Restructured by the client on 30 August 2026 — the cards are now typographic and carry no photograph.** The city name is the visual anchor, set as display type in the same family as the homepage Jordan section, with the official Space Apps locale mark above it. Everything else stays: Local Lead name, role, the location line, and the Register button.

*Previously:* each card carried a Local Lead photo with background removed, name, position, location, **venue**, **map**, and a Register button. Venue and map are placeholders — see §4.

### `/challenges` (brief §7)

**Heading:**

> 2026 CHALLENGES

**Simplified by the client on 30 August 2026.** The three empty card skeletons read as a broken page and were replaced by one centred statement: *"Challenge statements will be published here once NASA releases them."* The heading, the explanatory line and the official-NASA link stay. The card component and its styles are **kept** — this becomes a grid again when the statements are released; only the empty instances stopped rendering.

The brief is explicit that **no 2025 challenges appear**, and that the page must be ready to receive the 2026 Official Challenge Statements when they are released.

**The page contains no 2025 challenges.** It is a shell awaiting the official 2026 statements, and it must read as a deliberate **"coming soon"**, never as broken or empty. The card structure it will eventually hold, per the brief:

> Challenge Title
> Short Description
>
> VIEW CHALLENGE →

And optionally: Challenge ID, challenge category/theme, official NASA challenge link.

### Homepage 2025 teaser — winners photograph (client, 30 August 2026)

The teaser image is now the winners photograph — a team receiving their award on stage — moved there because the client wanted it more prominent. It keeps its year label, like every 2025 image.

It appears in three places, deliberately: the homepage teaser, the `/2025` grid, and `/gallery`. A teaser showing the photograph you find on the page it links to *is* the connection, and `/gallery` is the complete set by definition.

### `/2025` — section intro (client, 30 August 2026)

Replaces "A local story, preserved clearly." and the two paragraphs beneath it. Verbatim:

> THE 2025 EDITION
>
> A look back at where it started.
>
> Explore highlights from NASA Space Apps Challenge Jordan 2025, featuring teams, projects, mentors, and moments from our local event.

### `/2025` (brief §12)

**Heading:**

> OUR 2025 EXPERIENCE

**Replaced by the client on 30 August 2026**, now two paragraphs where it was one. Verbatim:

> In 2025, NASA Space Apps brought together young innovators in Jordan to explore NASA's data, tackle real-world challenges, and turn ideas into solutions.
>
> The experience connected participants with mentors, experts, and teammates from diverse backgrounds creating a space to learn, collaborate, and build together.

*Raised with the client, shipped as given:* the second paragraph is missing a comma after "backgrounds".

Rendered in two places — `/2025` and the homepage teaser. The heading and the four stats are unchanged.

*Previously:*
> The 2025 edition established NASA Space Apps in Jordan as a platform connecting young talent with space, technology, innovation, and real-world problem solving.

Stats:

> 249
> Participants
>
> 3
> Winning Teams
>
> 2
> Locations
> Amman & Aqaba
>
> 48
> Hours

This joins the existing `/2025` archive, which already holds the three winning teams. Per `DESIGN.md`, 2025 imagery stays on this route and keeps its archival treatment, distinct from 2026.

### `/gallery` (brief §13)

**Heading:**

> GALLERY

Updatable. Subjects the brief names:

> NASA Space Apps 2025
> Participants
> Teams
> Projects
> Mentors
> Judges
> Event moments
> Amman
> Aqaba

### `/faq` (brief §16)

**Heading:**

> FREQUENTLY ASKED QUESTIONS

The ten questions, verbatim:

> What is NASA Space Apps Challenge?
> Who can participate?
> Do I need coding experience?
> Can I participate without a team?
> Can I choose between Amman and Aqaba?
> What happens during the hackathon?
> Where will the event take place?
> How do I register?
> What are the challenges?
> How are projects judged?

**The brief supplies no answers.** All ten are placeholders (§4). Several — *Where will the event take place?*, *What are the challenges?*, *How are projects judged?* — cannot be answered until venues, the 2026 statements and the judging criteria are approved.

### `/contact` (brief §17)

**Heading:**

> CONTACT US

> MENA ORG
>
> 📞 +962 790607949
> 📧 contact@menaorg.com

> Instagram
> @NASA_SpaceApps_Amman
>
> LinkedIn
> Official NASA Space Apps Amman / MENA LinkedIn

With clickable icons. The full Instagram and LinkedIn URLs are an open question (§9).

### `/register` (brief §14, second version)

**Heading:**

> REGISTER NOW

First step:

> SELECT YOUR LOCATION
>
> AMMAN
> AQABA

The brief twice insists this be unmistakable and captured with the registration data — once in §14, and again in the closing message: the participant must see from the very beginning that they choose Amman or Aqaba, and that choice is saved with the registration data.

Then:

> REGISTRATION FORM

Split into steps, per the client, so it is not long and off-putting — it must not read as one intimidating wall. Field-by-field content, labels and rules are in §7, which is the settled contract.

### `/register/confirmation` (brief §15)

**Heading:**

> REGISTRATION RECEIVED

> Thank you for registering for NASA Space Apps Challenge Amman & Aqaba 2026.

Then, showing the participant's own choice:

> Selected Location: Amman / Aqaba

Then:

> Your registration has been successfully submitted. Further information will be shared with you by email.

**Plus the relocated official-registration message — see §6. This is the most important block of copy on the site.**

---

## §3 — What the site must answer

The client's stated goal: any visitor should be able to move through *What is NASA Space Apps → Who can participate → What happens → Where is it → How to register → What are the challenges → How to contact us* without having to ask anyone for basic information.

Also stated as a governing constraint: this is a **Local Website for NASA Space Apps Challenge – Amman & Aqaba 2026**. It focuses on the local Jordanian experience and does **not** rebuild NASA's global site.

---

## §4 — Placeholders

> **RETIRED 30 August 2026.** The placeholder layer no longer exists. Everything below describes what it did and why, because the reasoning still governs what may be written on this site — but `src/content/placeholders.ts`, `src/components/Placeholder.tsx` and their styles are deleted, and no page renders a "To be confirmed" box.
>
> Slots and sections with nothing to show were **removed instead**: the homepage hero band, the Venue and Map rows on `/locations`, the Agenda row on `/event`, the registration deadline on `/register`, the Eligibility section on `/about`, and the ten FAQ answers. `/faq` publishes the questions alone.
>
> **The rule survives the machinery.** Nothing here may be filled with a guess. The venues, the deadline, the eligibility rules, the judging criteria and the FAQ answers are still undecided — the difference is that the site is now silent about them rather than visibly holding a space. **That silence is the risk this layer existed to prevent**, so the outstanding items are tracked in §9 and an e2e test asserts no placeholder box ever returns.

### §4.a — Why they were a typed layer, not comments

Placeholders live in **`src/content/placeholders.ts`** as a typed registry and render through a single `<Placeholder />` component with a visually distinct treatment.

TODO comments are not acceptable, and the reason is concrete: a TODO is invisible in the rendered page, so an unapproved venue address or a draft legal sentence can ship as though it were confirmed information. A typed registry can be counted, tested and listed; a comment cannot.

Proposed record shape:

```
id       stable slug, referenced from the page
label    what the reader sees in place of the content
awaiting what specifically must be approved
owner    who approves it — client, legal, or MENA ORG
blocks   which routes and sections cannot ship without it
```

A test asserts that no registry entry renders as ordinary prose, and the count of unresolved placeholders is reportable at build time.

### §4.b — The registry

The client listed these as **not yet approved**: final venues, exact addresses, official 2026 challenge statements, detailed agenda, registration deadline, local eligibility requirements, and final registration/legal requirements — with the instruction not to supply them ourselves, but to leave them as placeholders or editable until confirmed.

| id | Awaiting | Owner | Blocks |
|---|---|---|---|
| `venue-amman` | Final venue name | Client | `/locations` Amman card, `/faq` "Where will the event take place?" |
| `venue-aqaba` | Final venue name | Client | `/locations` Aqaba card, same FAQ |
| `address-amman` | Exact address + map | Client | `/locations` Amman map |
| `address-aqaba` | Exact address + map | Client | `/locations` Aqaba map |
| `challenges-2026` | Official 2026 challenge statements | NASA / Client | `/challenges` in full, `/faq` "What are the challenges?" |
| `agenda` | Detailed two-day agenda | Client | `/event` |
| `registration-deadline` | Deadline date | Client | `/register`, `/` |
| `eligibility-local` | Local eligibility requirements | Client | `/register`, `/faq` "Who can participate?" |
| `legal-terms` | Final legal wording | Legal review | `/terms` |
| `legal-privacy` | Final legal wording | Legal review | `/privacy` |
| `faq-answers` | All ten answers | Client | `/faq` — every entry |
| `judging-criteria` | How projects are judged | Client | `/faq` "How are projects judged?" |

The brief also states plainly, of the registration form, that the final legal wording must be approved **before registration launches**. That makes `legal-terms` and `legal-privacy` launch blockers, not cosmetic gaps.

### §4.c — `/challenges` specifically

Not an empty page and not an error state. A deliberate shell: the 2026 heading, an explanation that the official statements are released by NASA closer to the event, the card structure visible as a preview, and a link to the official Space Apps 2026 page. It must read as *"this is coming"*, and it must contain **zero** 2025 challenges.

---

## §5 — Images

### §5.a — The client's requirement

The brief devotes an entire message to this and is emphatic. In substance: the site must be **visual, not text-only**, especially the Home page; a strong Hero Image or Video at the top; varied photography of participants, teams, the event and projects **between the sections**; no needless repetition of the same image; images used structurally — full-width sections, cards, backgrounds, gallery; high quality on both desktop and mobile; and, stated directly, that images are **distributed across the whole site, not placed only on the Gallery page**.

### §5.b — The blocker

The client's assets are in a Google Drive folder, "NASA Space Apps Amman & Aqaba – Website Assets", with the instruction to review it in full and to say what is missing.

**Resolved 30 August 2026.** The organizer supplied a folder of full-resolution originals (6000×4000 and 5184×2916) from the 2025 Amman edition, and every remaining slot now carries a real photograph, used uncropped. Provenance is recorded in `ASSET_SOURCES.md`.

**Slots with no suitable photograph were removed rather than left empty.** The homepage hero band is the one that went: the only artwork for it carries the event name, dates and cities as baked-in type, and the `<h1>` directly above renders all three as live text, so the full frame printed everything twice — and cropping it to the imagery was rejected. Restore that band only with an image carrying no type of its own. An empty box on a live page is worse than a section that is simply not there.

The `gallery-images` placeholder is retired for the same reason, and `/gallery` now shows ten real photographs.

*Originally:* that Drive was not accessible, which blocked final visuals but not layout.

Until then: every slot gets a **placeholder image treatment at the correct dimensions**, so the layout is real and swapping in a photograph is a file drop with no reflow. Consistent with `ASSET_SOURCES.md` and `DESIGN.md`: **no stock imagery and no generated images** — no generated people, no invented venues, no fabricated event photography.

### §5.c — Slots

| Route | Slot | Purpose | Dimensions | Notes |
|---|---|---|---|---|
| `/` | `home-hero` | Hero image or video | 2560×1440 (16:9); mobile crop 1080×1350 | The single strongest asset. Video is an open question (§9). |
| `/` | `home-about-teaser` | Section band behind the About teaser | 2400×900 | |
| `/` | `home-2025-teaser` | 2025 experience teaser | 1600×1000 | 2025 material, archival treatment |
| `/about` | `about-founder` | Salam Abualhayjaa portrait | 1200×1600, transparent | Exists: `public/images/organizer/salam-abualhayjaa.webp` |
| `/about` | `about-mena-logo` | Official MENA mark | 512×768, transparent | Exists, unaltered |
| `/about` | `about-lead-amman` | Wessam Sweiss portrait | 1000×1250, transparent | Exists; brief asks for background removed |
| `/about` | `about-lead-aqaba` | Kamal Dia portrait | 1000×1250, transparent | Exists; brief asks for background removed |
| `/event` | `event-band-participants` | Full-width band | 2000×900 | |
| `/event` | `event-band-hackathon` | Full-width band, six-step section | 2000×900 | |
| `/locations` | `location-card-amman` | Card image | 1200×800 | **No invented city photography** — must be a real event or venue photo |
| `/locations` | `location-card-aqaba` | Card image | 1200×800 | Same rule |
| `/challenges` | `challenges-shell` | Quiet background for the coming-soon shell | 2000×800 | |
| `/2025` | `2025-stats-band` | Band behind the four stats | 2400×800 | |
| `/gallery` | `gallery-item` | Grid item, repeated | 1600×1200, thumbnail 800×600 | Quantity unknown until Drive access |
| `/faq` | `faq-band` | Single supporting image | 1800×700 | |
| `/contact` | `contact-band` | Single supporting image | 1800×700 | |
| `/register` | — | none | — | `DESIGN.md`: no parallax or imagery behind form text |

Every slot needs descriptive alt text, per the WCAG 2.2 AA baseline. Alt text is written when the real image arrives — a placeholder's alt describes the placeholder, not an imagined photograph.

---

## §6 — The official NASA registration message

**This is the top risk in the project: people who register locally and never complete the global NASA registration.**

The current `/register` page links out to the official platform, and `AGENTS.md` already forbids implying that local registration replaces it. The form does not change that fact — it changes only where the message lives.

- The message is **moved, not removed**.
- It belongs **prominently** on `/register/confirmation`, alongside "REGISTRATION RECEIVED" — not below the fold, not as a footnote.
- The backend's confirmation email carries the same message; the two must not drift apart.
- Local registration must never be presented as sufficient, and MENA ORG must never be presented as NASA.

The exact wording of the block is drawn from the existing `/register` copy and the official participant terms already cited in `ASSET_SOURCES.md`. It is the one piece of copy that must survive every future edit of that page.

---

## §7 — Registration contract

**Settled. Not re-derived here.** `nasa-backend` is deployed against this exact contract; the form must match it field for field. Any deviation is a production failure, not a design choice.

### §7.a — Transport

```
POST {NEXT_PUBLIC_API_BASE_URL}/api/register
Content-Type: application/json
```

**No credentials.** Do not set `credentials: "include"`. The endpoint is cookie-less, and the backend never sends `Access-Control-Allow-Credentials` (`nasa-backend/src/lib/cors.ts`) — sending credentials fails CORS.

### §7.b — Fields

**Step 1 — Personal**

| Field | Rule |
|---|---|
| `fullName` | required, 2–120 after trim |
| `email` | required, valid email, ≤ 254 |
| `phone` | **required** — not optional — ≤ 32 |
| `country` | required, ISO 3166-1 alpha-2 uppercase; dropdown, default `"JO"` |
| `city` | required, ≤ 80 |
| `organization` | required, ≤ 160 — label: *University / School / Organization* |
| `occupation` | required, ≤ 120 — label: *Current Position / Occupation* |

**Step 2 — Location**

| Field | Rule |
|---|---|
| `localEvent` | required, single-select: `"amman"` \| `"aqaba"` |

The client requires this choice to be explicit and up front: a **card selector, not a dropdown**, shown **before the form begins**.

**Step 3 — Participation**

| Field | Rule |
|---|---|
| `participatedBefore` | required boolean — *Have you participated in NASA Space Apps Challenge before?* |
| `firstHackathon` | required boolean — *Is this your first hackathon?* |

**Step 4 — Skills** — multi-select, 1–12, at least one required, deduplicated. Send these exact slugs:

| Client label | Slug |
|---|---|
| Programming / Development | `programming` |
| Data Science | `data-science` |
| AI / Machine Learning | `ai-ml` |
| Engineering | `engineering` |
| Science / Research | `science-research` |
| UI/UX Design | `ui-ux` |
| Graphic Design | `graphic-design` |
| Media / Video | `media-video` |
| Business / Entrepreneurship | `business` |
| Project Management | `project-management` |
| Storytelling / Communication | `storytelling` |
| Other | `other` |

`skillsOther` — ≤ 200. Required **if and only if** `skills` includes `"other"`; **must be empty otherwise**. **Clear it when "other" is deselected.** The backend enforces the biconditional in both Zod and a database CHECK constraint, and rejects a stale value.

**Step 5 — Team**

| Field | Rule |
|---|---|
| `hasTeam` | required boolean |
| `teamName` | ≤ 120. Required iff `hasTeam`; **must be empty otherwise. Clear on toggle** — same rule and same backend enforcement as `skillsOther` |
| `wantsTeamMatch` | boolean, shown only when `hasTeam` is false |

**Step 6 — Experience** — all optional; send `""` rather than omitting.

| Field | Rule |
|---|---|
| `hackathonExperience` | ≤ 1000 |
| `relevantExperience` | ≤ 1000 |
| `linkedinUrl` | ≤ 200, valid `https://` URL if present, any host |
| `portfolioUrl` | ≤ 200, same rule |

**Step 7 — Motivation**

| Field | Rule |
|---|---|
| `motivation` | required, 50–2000 after trim |

The 50-character minimum needs a **live counter**, or people hit a wall on submit.

**Step 8 — Consent** — three **separate** checkboxes, not one.

| Field | Rule |
|---|---|
| `consentTerms` | required, must be `true` |
| `consentPrivacy` | required, must be `true` |
| `consentCommunication` | required field, **may be `false`** — the user can decline event communications and still submit. **Do not block on it.** |

### §7.c — Sent but not rendered

| Field | Value |
|---|---|
| `ageGroup` | `"adult"` |
| `guardianAcknowledged` | `false` |
| `nasaStatus` | `"unsure"` |
| `website` | honeypot — empty |

The first three are contract fields pending client confirmation. **No UI is built for them**, and they are **not** raised in the open questions. A code comment at the send site must explain that they are deliberately hardcoded pending confirmation and are not dead code — otherwise someone will "fix" them later.

The honeypot must be hidden from sighted users **and from assistive technology**: `aria-hidden`, `tabindex="-1"`, positioned off-screen, `autocomplete="off"`.

The contract also declares an optional `turnstileToken`. It is omitted unless the deployment enables Turnstile; when enabled, the server requires it. Not in scope now — recorded so it is not a surprise later.

### §7.d — Responses

Each needs **distinct copy**. A generic "something went wrong" is a defect.

| Status | Code | Behaviour |
|---|---|---|
| 201 | — | Read **`json.data.id`** — not `json.id`, which silently yields `undefined`. Body is `{ ok: true, data: { id, localEvent, createdAt } }`. |
| 400 | `VALIDATION_ERROR` | `error.fields` is a per-field map. Show inline, focus the first invalid field, jump to its step. |
| 409 | `DUPLICATE_REGISTRATION` | Already registered for this city; offer contact@menaorg.com |
| 409 | `CAPACITY_FULL` | This city is full; suggest the other **if it isn't** |
| 429 | `RATE_LIMITED` | Respect `Retry-After`, disable submit, count down |
| 503 | `REGISTRATION_CLOSED` | Registration is not currently open |
| 500 | `INTERNAL_ERROR` | Show `error.requestId` so the participant can quote it |
| — | network failure | **Must** show contact@menaorg.com — never a silent spinner |

**Backend change required — `Access-Control-Expose-Headers`.** `Retry-After` is not a CORS-safelisted response header. On a cross-origin fetch the browser hides it from JavaScript unless the response carries `Access-Control-Expose-Headers: Retry-After`. `nasa-backend/src/lib/cors.ts` does not send it today, so the frontend cannot read the value and every 429 silently falls back to a 60-second wait — found while building the 429 path in phase 4, and reproduced in `e2e/registration.spec.ts`. The client code is correct; the backend must expose the header. **Phase 5 task.**

The contract additionally defines `ORIGIN_REJECTED`, `PAYLOAD_TOO_LARGE` and `UNSUPPORTED_MEDIA_TYPE`. These indicate a misconfigured or misbehaving client rather than a participant mistake, so they fall through to a generic failure that still surfaces contact@menaorg.com. Flagged here rather than given invented copy.

### §7.e — Mirroring and tests

- `src/contracts/registration.v1.ts` — copied **byte-identical** from `nasa-backend/src/contracts/registration.v1.ts` (132 lines, deliberately dependency-free so it copies verbatim between repositories), with a header comment stating that it is a mirror and must not be edited on one side alone.
- `fixtures/registration.valid.json` — a complete valid payload.
- A test asserting the object the form actually submits satisfies `RegistrationRequestV1`.

### §7.f — Form behaviour

- Multi-step, per the client, so it does not read as one intimidating wall.
- State persists across steps; **going back must not lose data**.
- Validate per step on advance, mirroring the bounds above. The backend re-validates everything — client-side validation is for the user, **never a substitute**.
- Visible progress indicator; dirty-state guard on unload; submit disabled while in flight.
- Errors associated with their controls and summarized after submit; status announced through an `aria-live` region (`DESIGN.md`).
- **Do not persist form data to `localStorage`.** It is personal data on a shared-device risk profile, and the client has not consented to it.

---

## §8 — Privacy and legal: a recorded blocker, not copy

`/privacy` today describes a website that collects nothing. Once the form ships, the site collects **names, email addresses, phone numbers, employer or institution, and free-text essays**. Both `/privacy` and `/terms` need a full rewrite plus legal review.

**Superseded for `/terms` on 30 August 2026, at the client's instruction.** Standard participation terms are now drafted in `src/content/legal.ts` and rendered by `/terms`: organizer identity, the separate and mandatory NASA registration, registration and places, the information the form collects, conduct, ownership of work, photography, changes and cancellation, liability limits, and Jordanian governing law.

**The drafting is done; the review is not.** No one with legal training has read that text, and it has not been checked against Jordanian consumer or data-protection law, or against the rules covering participants in the EU or UK. `legal-terms` therefore remains a **launch blocker** — the blocker was always the review, not the empty page — and `/terms` stays `noindex`.

**`/privacy` was drafted the same way on 30 August 2026.** Every factual claim in it is tied to the backend that makes it true rather than assumed: the field list matches the `registrations` table; the statements that IP addresses are not stored, that email logs hold a digest rather than an address, and that the honeypot value is discarded, each correspond to real behaviour in `nasa-backend`. Tests assert those claims, so the policy cannot quietly drift from the system it describes.

**One clause needs a decision, not a review.** Retention says "a limited period" because no period has been chosen and `/api/cron/cleanup` does not exist. It promises only what can currently be honoured. Deciding the period and building the endpoint are the two things that let it become specific.

`legal-privacy` remains a launch blocker, and `/privacy` stays `noindex`.

What is in scope: build both pages with the placeholder treatment, wire `consentTerms` and `consentPrivacy` to link to them, and record the blocker with its owner (§4.b, `legal-terms` and `legal-privacy`). The client's own instruction — that the final legal wording must be approved before registration launches — makes these **launch blockers**.

---

## §9 — Open questions for the client

**These are now the only record.** The placeholder boxes that used to hold these open on the pages themselves were removed on 30 August 2026, so nothing on the live site signals that they are missing.



1. **Confirm both venues.** The partnership deck's cover names **"The ARC (King Hussein Business Park)"** beside the dates, which appears to answer the Amman venue — but a proposal deck is not client approval, no Aqaba venue is named anywhere in it, and the deck does not say which city the ARC refers to. `venue-amman`, `venue-aqaba`, `address-amman` and `address-aqaba` all stay placeholders until both are confirmed in writing.
2. **Google Drive access.** Grant access to "NASA Space Apps Amman & Aqaba – Website Assets", or export the files. Blocks all final visuals. The brief also asks us to say what is missing — that answer is impossible until the folder can be seen.
3. **Hero: video or still?** The brief says "Hero Image / Video". Does a usable hero video exist, or is the hero a still?
4. **FAQ answers.** All ten questions were supplied; none of the answers were.
5. **`/challenges` before the 2026 statements.** Should each future card carry the official NASA challenge link, and should the shell link to the official 2026 page in the meantime?
6. **Social URLs.** Full Instagram and LinkedIn URLs. The brief gives the handle `@NASA_SpaceApps_Amman` and describes the LinkedIn as "Official NASA Space Apps Amman / MENA LinkedIn" without a link.
7. **Legal review.** Who owns it, and by when? It gates launch.
8. **Registration deadline**, and whether registration should show a countdown once the date is set.
9. **Local eligibility requirements** — needed before `/faq` "Who can participate?" can be answered honestly.

**Deliberately not asked:** `ageGroup`, `guardianAcknowledged` and `nasaStatus` (§7.c), and the backend origin — the backend is ours and not yet deployed.

---

## §10 — Engineering constraints carried forward

- **Hosted on Vercel** (was a static export on GitHub Pages). Still no API routes and no database in this repo — the backend is a separate deployed service — but `output: "export"` is gone, because static export cannot emit response headers and the CSP needed to be one.
- **No secrets.** Every `NEXT_PUBLIC_*` value is compiled into a bundle anyone can read.
- **`NEXT_PUBLIC_API_BASE_URL` is new and baked in at build time.** Changing it requires a rebuild, not a config change. It goes into `.env.example` and `.github/workflows/pages.yml` as a **repository variable, not a secret**.
- **CSP.** Now shipped as a `<meta>` tag built by `src/lib/csp.ts`, with `connect-src` taking the backend origin from the same `NEXT_PUBLIC_API_BASE_URL` the form posts to, so the policy cannot drift from the fetch target. `frame-ancestors` and reporting are ignored in a meta tag and are deliberately **absent** rather than listed — the site has no clickjacking protection, and claiming otherwise would be worse than the gap. `script-src` needs `'unsafe-inline'` because Next's static export inlines its bootstrap and a nonce requires a server. Previously the site shipped **none**.

The origin is normalised through `new URL(...).origin`, so a trailing slash or a path in the variable cannot break the directive — and cannot inject one either, since an origin has no room for a `;`. **A missing, malformed or non-http value fails the build.** Both alternatives were worse than a broken build: `connect-src 'self'` alone silently blocks every registration and looks identical to the backend being down, and a bare `connect-src` with no source list is malformed enough that a browser may drop the entire policy, disabling every other directive with it. One must be added, and it **must include the backend origin in `connect-src`** or the fetch is blocked in production. The CSP now ships as a real response header from `next.config.ts`, so `frame-ancestors` and HSTS are available and set. This was the reason for leaving GitHub Pages.
- **The backend is not deployed yet**, so `NEXT_PUBLIC_API_BASE_URL` has nothing to point at. Build and test against a local backend until it is; `http://localhost:3000` is already in the backend's non-production origin allowlist.
- **Reduced motion and branding.** `prefers-reduced-motion` support and the `DESIGN.md` system are preserved unchanged.
