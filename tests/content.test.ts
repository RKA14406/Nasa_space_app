import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { Placeholder, PlaceholderValue } from "@/components/Placeholder";
import { getPlaceholder, launchBlockers, placeholders } from "@/content/placeholders";
import { awaitingAssets, getImageSlot, imageSlots } from "@/content/images";
import { about, challenges, confirmation, contact, eventPage, experience2025, faq, gallery, home, locations, officialRegistrationNotice, registerPage } from "@/content/pages";
import { footer, nav, registerAction } from "@/content/navigation";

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

  it("never claims alt text for a photograph that does not exist yet", () => {
    for (const slot of imageSlots) {
      if (slot.src === null) expect(slot.alt, slot.id).toBeNull();
      else expect(slot.alt, slot.id).toBeTruthy();
    }
  });

  it("still knows which slots are blocked on the asset Drive", () => {
    expect(awaitingAssets.length).toBeGreaterThan(0);
    // home-hero is no longer among them: the organizer supplied the official
    // key visual. The rest of the site is still waiting.
    expect(awaitingAssets.map((slot) => slot.id)).not.toContain("home-hero");
    expect(awaitingAssets.map((slot) => slot.id)).toContain("gallery-item");
  });

  it("ships the supplied hero at the slot's declared dimensions", () => {
    const hero = getImageSlot("home-hero");
    expect(hero.src).toBe("/images/hero/space-apps-jordan-2026.webp");
    expect(hero.alt).toBeTruthy();
    expect(hero.width / hero.height).toBeCloseTo(16 / 9, 2);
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
