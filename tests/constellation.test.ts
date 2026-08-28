import { describe, expect, it } from "vitest";
import { connectStars, makeStars } from "@/lib/constellation";
import { journeyNodes, journeySegments } from "@/lib/journey-path";

describe("bounded connected constellation", () => {
  it("is deterministic and caps desktop, mobile and quiet particle counts", () => {
    expect(makeStars(1920, 1080, false)).toHaveLength(155);
    expect(makeStars(1920, 1080, true)).toHaveLength(64);
    expect(makeStars(1920, 1080, false, true).length).toBeLessThan(110);
    expect(makeStars(390, 844, true)).toEqual(makeStars(390, 844, true));
  });
  it("keeps coordinates in bounds and yellow a scarce signal", () => {
    const stars = makeStars(1440, 900, false);
    expect(stars.filter((star) => star.color === "234,254,7")).toHaveLength(2);
    expect(stars.every((star) => star.x >= 0 && star.x <= 1440 && star.y >= 0 && star.y <= 900)).toBe(true);
  });
  it("connects neighbours once without exceeding distance or degree budgets", () => {
    const stars = makeStars(400, 400, false);
    const links = connectStars(stars, 155, 3);
    const degrees = new Array(stars.length).fill(0);
    expect(links.length).toBeGreaterThan(0);
    expect(new Set(links.map((link) => `${link.from}-${link.to}`)).size).toBe(links.length);
    for (const link of links) {
      degrees[link.from]++; degrees[link.to]++;
      expect(Math.hypot(stars[link.from].drawX - stars[link.to].drawX, stars[link.from].drawY - stars[link.to].drawY)).toBeLessThan(155);
      expect(link.alpha).toBeGreaterThan(0);
      expect(link.alpha).toBeLessThanOrEqual(1);
    }
    expect(Math.max(...degrees)).toBeLessThanOrEqual(3);
  });
  it("brightens nearby links when the pointer activates a node", () => {
    const stars = makeStars(200, 200, true);
    const before = connectStars(stars, 105, 2);
    stars.forEach((star) => { star.active = 1; });
    const after = connectStars(stars, 105, 2);
    expect(after.map((link) => [link.from, link.to])).toEqual(before.map((link) => [link.from, link.to]));
    expect(after.every((link, index) => link.alpha > before[index].alpha)).toBe(true);
  });
});

it("joins all six journey waypoints with continuous cubic segments", () => {
  expect(journeySegments).toHaveLength(journeyNodes.length - 1);
  journeySegments.forEach((segment, index) => {
    const numbers = segment.match(/-?\d+/g)!.map(Number);
    expect(numbers.slice(0, 2)).toEqual(journeyNodes[index]);
    expect(numbers.slice(-2)).toEqual(journeyNodes[index + 1]);
  });
});
