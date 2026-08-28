import { describe, expect, it } from "vitest";
import { journeyPath, journeySegments, joinJourneySegments, mobileJourneySegments } from "../src/lib/journey-path";

describe("responsive journey geometry", () => {
  it("joins desktop legs into one continuous route", () => {
    expect(joinJourneySegments(journeySegments)).toBe(journeyPath);
  });
  it("puts mobile stops at actual unequal chapter positions", () => {
    const stops = [38, 268, 530, 812, 1090, 1320];
    const segments = mobileJourneySegments(stops);
    expect(segments).toHaveLength(5);
    segments.forEach((segment, index) => {
      expect(segment).toMatch(new RegExp(`^M24 ${stops[index]} C`));
      expect(segment).toMatch(new RegExp(`24 ${stops[index + 1]}$`));
    });
    expect(joinJourneySegments(segments).match(/M/g)).toHaveLength(1);
  });
  it("has no route without two stops", () => {
    expect(mobileJourneySegments([])).toEqual([]);
    expect(mobileJourneySegments([38])).toEqual([]);
    expect(joinJourneySegments([])).toBe("");
  });
});
