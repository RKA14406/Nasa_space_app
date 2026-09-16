import { describe, expect, it } from "vitest";
import { awaitingAssets, imageSlots } from "@/content/images";
import { about, challenges, confirmation, contact, eventPage, experience2025, faq, gallery, home, locations, officialRegistrationNotice, registerPage } from "@/content/pages";
import { footer, nav, registerAction } from "@/content/navigation";
import { privacy, privacyUpdated, terms, termsUpdated } from "@/content/legal";

describe("the FAQ", () => {
  it("publishes the client's ten questions, and invents no answers", () => {
    expect(faq.entries).toHaveLength(10);
    // If an `answer` field ever reappears, it must come from the client -- the
    // three that depend on venues, challenge statements and judging criteria
    // cannot be written until those are decided.
    for (const entry of faq.entries) expect(Object.keys(entry)).toEqual(["question"]);
  });
});

describe("challenges is a coming-soon shell, not a 2025 reprint", () => {
  it("carries no challenges at all", () => {
    expect(challenges.cards).toHaveLength(0);
  });

  it("still previews the card structure, so the page is not blank", () => {
    expect(challenges.cardFields.length).toBeGreaterThan(0);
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
    expect(confirmation.submitted).toContain("team registration has been submitted");
  });
});

describe("the official-registration message survives", () => {
  it("exists, and reminds every team member of the official registration", () => {
    const text = officialRegistrationNotice.body.join(" ");
    expect(text).toMatch(/separate from registration on the official/i);
    expect(text).toMatch(/every team member must have an official/i);
  });

  it("is not on /register, where it used to live — it belongs on the confirmation", () => {
    expect(JSON.stringify(registerPage)).not.toMatch(/official NASA Space Apps platform/i);
  });

});

describe("navigation", () => {
  it("uses the five approved primary destinations in order", () => {
    expect(nav.map((item) => item.label)).toEqual([
      "HOME", "THE EVENT", "ABOUT", "2025", "HELP"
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
    expect(footer.links.find((link) => link.label === "Locations")?.href).toBe("/event/#locations");
    expect(footer.links.find((link) => link.label === "Gallery")?.href).toBe("/2025/#gallery");
    expect(footer.links.find((link) => link.label === "Contact")?.href).toBe("/help/#contact");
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

  it("states no venue or address, because neither is confirmed", () => {
    // The cards carry city, lead and a Register button and nothing else. The
    // placeholders that used to hold these open were removed with the rest;
    // what must never happen is a guessed venue appearing here instead.
    const text = JSON.stringify(locations);
    expect(text).not.toMatch(/King Hussein|The ARC|street|building/i);
  });
});

describe("the drafted terms", () => {
  it("keeps the mandatory-registration message, which is the site's top risk", () => {
    const text = terms.sections.flatMap((section) => section.body).join(" ");
    expect(text).toMatch(/every team member must register on the official/i);
    expect(text).toMatch(/registrations are separate/i);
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
    expect(text).toContain("under-18");
    expect(text).not.toContain("motivation question");
    expect(text).not.toMatch(/passport|national id|payment|credit card|salary/);
  });

  it("is dated, so a reader can tell how current it is", () => {
    expect(termsUpdated).toMatch(/\d{4}$/);
  });
});

describe("the drafted privacy policy", () => {
  const text = privacy.sections.flatMap((section) => section.body).join(" ").toLowerCase();

  it("states what is stored, matching the registrations table", () => {
    for (const field of ["phone number", "health or accessibility", "team", "occupation"]) {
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

  it("is dated, so a reader can tell how current it is", () => {
    expect(privacyUpdated).toMatch(/\d{4}$/);
  });
});
