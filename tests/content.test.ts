import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { Placeholder, PlaceholderValue } from "@/components/Placeholder";
import { getPlaceholder, launchBlockers, placeholders } from "@/content/placeholders";
import { awaitingAssets, imageSlots } from "@/content/images";
import { about, challenges, confirmation, contact, eventPage, experience2025, faq, gallery, home, locations, officialRegistrationNotice, registerPage } from "@/content/pages";
import { footer, nav, registerAction } from "@/content/navigation";
import { privacy, terms } from "@/content/legal";

describe("a placeholder cannot be mistaken for confirmed content", () => {
  it("renders every registry entry as a marked, labelled note — never bare prose", () => {
    for (const record of placeholders) {
      const html = renderToStaticMarkup(createElement(Placeholder, { id: record.id }));
      expect(html, record.id).toContain(`data-placeholder="${record.id}"`);
      expect(html, record.id).toContain('role="note"');
      expect(html, record.id).toContain("To be confirmed");
      expect(html, record.id).toContain(record.label);
      // The prose is the label alone. If the marker or the attribute were ever
      // dropped, this is the assertion that fails: strip the markup and what is
      // left must still announce itself as unconfirmed.
      const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      expect(text.toLowerCase(), record.id).toContain("to be confirmed");
    }
  });

  it("marks the inline variant the same way", () => {
    const html = renderToStaticMarkup(createElement(PlaceholderValue, { id: "venue-amman" }));
    expect(html).toContain('data-placeholder="venue-amman"');
    expect(html).toContain("To be confirmed");
  });

  it("never states the fact it is standing in for", () => {
    // A label that guessed at the answer would defeat the whole registry, so no
    // label may contain a date, a street address, or a legal-sounding clause.
    for (const record of placeholders) {
      expect(record.label, record.id).not.toMatch(/\b(20\d\d|street|road|st\.|building|shall|hereby|warrant)\b/i);
    }
  });

  it("throws on an unknown id rather than silently rendering nothing", () => {
    // @ts-expect-error — the point of the test is the runtime guard behind the type
    expect(() => getPlaceholder("no-such-placeholder")).toThrow(/Unknown placeholder id/);
  });

  it("has unique ids and records who must approve each one", () => {
    expect(new Set(placeholders.map((p) => p.id)).size).toBe(placeholders.length);
    for (const record of placeholders) {
      expect(record.awaiting.length, record.id).toBeGreaterThan(0);
      expect(record.blocks.length, record.id).toBeGreaterThan(0);
    }
  });

  it("keeps the two legal blockers marked as launch blockers", () => {
    // The client said the final legal wording must be approved before
    // registration launches. That is not a cosmetic gap.
    expect(launchBlockers.map((p) => p.id).sort()).toEqual(["legal-privacy", "legal-terms"]);
  });
});

describe("every unapproved item in the brief has a registry entry", () => {
  it("covers the seven the client listed, plus the ones they imply", () => {
    const ids = placeholders.map((p) => p.id);
    for (const id of [
      "venue-amman", "venue-aqaba",        // final venues
      "address-amman", "address-aqaba",    // exact addresses
      "challenges-2026",                   // official 2026 challenge statements
      "agenda",                            // detailed agenda
      "registration-deadline",             // registration deadline
      "eligibility-local",                 // local eligibility requirements
      "legal-terms", "legal-privacy"       // final legal wording
    ]) {
      expect(ids, `client listed this as unapproved: ${id}`).toContain(id);
    }
  });

  it("routes every FAQ answer through the registry, because the brief gave none", () => {
    expect(faq.entries).toHaveLength(10);
    for (const entry of faq.entries) {
      expect(() => getPlaceholder(entry.answer), entry.question).not.toThrow();
    }
  });
});

describe("challenges is a coming-soon shell, not a 2025 reprint", () => {
  it("carries no challenges at all", () => {
    expect(challenges.cards).toHaveLength(0);
  });

  it("explains itself rather than rendering empty", () => {
    expect(getPlaceholder(challenges.placeholder).label.length).toBeGreaterThan(0);
  });

  it("mentions 2026 and never 2025", () => {
    expect(challenges.heading).toContain("2026");
    expect(JSON.stringify(challenges)).not.toContain("2025");
  });
});

describe("copy is the client's, verbatim", () => {
  it("keeps the exact home intro", () => {
    expect(home.intro).toBe(
      "Join the world's largest annual global hackathon and use NASA's open data to solve real-world challenges on Earth and in space."
    );
  });

  it("uses the organizer-confirmed dates everywhere they appear", () => {
    expect(home.dates).toBe("13–14 November 2026");
    expect(eventPage.details.rows.find((r) => r.label === "Date")?.value).toBe("13–14 November 2026");
  });

  it("keeps the six hackathon steps and the six participant groups", () => {
    expect(eventPage.hackathon.steps.map((s) => s.title)).toEqual([
      "EXPLORE", "IDEATE", "BUILD", "COLLABORATE", "GET MENTORED", "PRESENT"
    ]);
    expect(eventPage.who.groups).toHaveLength(6);
    expect(eventPage.participantsWill).toHaveLength(6);
  });

  it("keeps the 2025 stats exactly as given", () => {
    expect(experience2025.stats.map((s) => s.value)).toEqual(["249", "3", "2", "48"]);
  });

  it("keeps the contact details and both leads", () => {
    expect(contact.email).toBe("contact@menaorg.com");
    expect(contact.phone).toBe("+962 790607949");
    expect(about.leadership.people.map((p) => p.name)).toEqual(["Eng. Wessam Sweiss", "Kamal Dia"]);
    expect(about.founder.name).toBe("Eng. Salam Abualhayjaa");
  });

  it("keeps the gallery subjects and the confirmation copy", () => {
    expect(gallery.subjects).toHaveLength(9);
    expect(confirmation.heading).toBe("REGISTRATION RECEIVED");
    expect(confirmation.submitted).toContain("Further information will be shared with you by email.");
  });
});

describe("the official-registration message survives", () => {
  it("exists, and says local registration is not sufficient", () => {
    const text = officialRegistrationNotice.body.join(" ");
    expect(text).toMatch(/not your NASA Space Apps registration/i);
    expect(text).toMatch(/must also register on the official/i);
  });

  it("is not on /register, where it used to live — it belongs on the confirmation", () => {
    expect(JSON.stringify(registerPage)).not.toMatch(/official NASA Space Apps platform/i);
  });

  it("records that the confirmation email carries the same words", () => {
    expect(officialRegistrationNotice.emailParityNote).toMatch(/confirmation email/i);
  });
});

describe("navigation", () => {
  it("is the nine links the client listed, in order", () => {
    expect(nav.map((item) => item.label)).toEqual([
      "HOME", "ABOUT", "THE EVENT", "LOCATIONS", "CHALLENGES", "2025", "GALLERY", "FAQ", "CONTACT"
    ]);
  });

  it("keeps REGISTER NOW out of the nav — it is a button, not a link in the list", () => {
    expect(nav.map((item) => item.label)).not.toContain("REGISTER NOW");
    expect(registerAction.href).toBe("/register/");
  });

  it("keeps the footer list in the client's own order, which is not the nav's", () => {
    expect(footer.links.map((l) => l.label)).toEqual([
      "Home", "About", "The Event", "Locations", "Challenges",
      "Registration", "2025 Experience", "Gallery", "FAQ", "Contact"
    ]);
  });
});

describe("image slots", () => {
  it("gives every slot real dimensions, so a placeholder occupies the photo's space", () => {
    for (const slot of imageSlots) {
      expect(slot.width, slot.id).toBeGreaterThan(0);
      expect(slot.height, slot.id).toBeGreaterThan(0);
    }
    expect(new Set(imageSlots.map((s) => s.id)).size).toBe(imageSlots.length);
  });

  it("has a real photograph and real alt text in every slot", () => {
    // A slot with no suitable image is removed, not left empty: an empty box on
    // a live page is worse than a section that is simply not there.
    expect(awaitingAssets).toHaveLength(0);
    for (const slot of imageSlots) {
      expect(slot.src, slot.id).toBeTruthy();
      expect(slot.alt, slot.id).toBeTruthy();
    }
  });

  it("describes each photograph rather than reusing one caption", () => {
    const alts = imageSlots.map((slot) => slot.alt);
    expect(new Set(alts).size).toBe(alts.length);
  });

  it("puts no imagery behind the form, per DESIGN.md", () => {
    expect(imageSlots.some((slot) => slot.route.startsWith("/register"))).toBe(false);
  });
});

describe("locations", () => {
  it("offers exactly the two backend-recognised local events", () => {
    expect(locations.cards.map((c) => c.localEvent)).toEqual(["amman", "aqaba"]);
  });

  it("leaves venue and map to the registry rather than guessing", () => {
    for (const card of locations.cards) {
      expect(() => getPlaceholder(card.venuePlaceholder)).not.toThrow();
      expect(() => getPlaceholder(card.mapPlaceholder)).not.toThrow();
    }
  });
});

describe("the drafted terms", () => {
  it("keeps the mandatory-registration message, which is the site's top risk", () => {
    const text = terms.sections.flatMap((section) => section.body).join(" ");
    expect(text).toMatch(/not your NASA Space Apps registration/i);
    expect(text).toMatch(/must also register on the official/i);
  });

  it("never lets MENA ORG read as NASA", () => {
    // AGENTS.md forbids any wording that presents the organizer as NASA. Legal
    // copy is exactly where that slip would be costly.
    const text = terms.sections.flatMap((section) => section.body).join(" ");
    expect(text).toMatch(/is not NASA, is not part of NASA/i);
  });

  it("describes only fields the form actually collects", () => {
    const collection = terms.sections.find((section) => section.heading === "The information you give us")!;
    const text = collection.body.join(" ").toLowerCase();
    // Naming data we do not collect would be a false statement in a legal
    // document; omitting what we do collect would be worse.
    expect(text).toContain("phone number");
    expect(text).toContain("motivation");
    expect(text).not.toMatch(/passport|national id|payment|credit card|salary/);
  });

  it("stays a launch blocker: drafted is not reviewed", () => {
    const entry = getPlaceholder("legal-terms");
    expect(entry.awaiting).toMatch(/review/i);
    expect(launchBlockers.map((p) => p.id)).toContain("legal-terms");
  });
});

describe("the drafted privacy policy", () => {
  const text = privacy.sections.flatMap((section) => section.body).join(" ").toLowerCase();

  it("states what is stored, matching the registrations table", () => {
    for (const field of ["phone number", "motivation", "team", "occupation"]) {
      expect(text, field).toContain(field);
    }
  });

  it("claims no protection the backend does not actually provide", () => {
    // Each of these is true in the backend: rate limiting stores an HMAC rather
    // than an IP, email_log stores recipient_hash, and the honeypot is dropped.
    // A privacy policy that overstates its safeguards is the worst kind wrong.
    expect(text).toContain("we do not store your ip address");
    expect(text).toMatch(/digest of the recipient/);
    expect(text).toMatch(/discarded and never stored/);
  });

  it("does not promise a retention period nobody has decided", () => {
    // No retention policy exists and no cleanup job runs. Naming a number here
    // would be a commitment the system cannot keep.
    expect(text).not.toMatch(/\b(30|60|90|180|365) days\b/);
    expect(text).toMatch(/limited period/);
  });

  it("keeps MENA ORG distinct from NASA", () => {
    expect(text).toContain("mena org is not nasa");
  });

  it("stays a launch blocker until reviewed", () => {
    expect(getPlaceholder("legal-privacy").awaiting).toMatch(/review/i);
    expect(launchBlockers.map((p) => p.id).sort()).toEqual(["legal-privacy", "legal-terms"]);
  });
});
