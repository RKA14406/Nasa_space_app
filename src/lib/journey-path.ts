// Each cubic ends at a real milestone, so labels, nodes and path progress agree.
export const journeyNodes = [[72, 395], [270, 75], [520, 360], [145, 320], [430, 290], [520, 490]] as const;
export const journeySegments = [
  "M72 395 C-10 210 100 55 270 75",
  "M270 75 C440 80 580 210 520 360",
  "M520 360 C450 525 200 510 145 320",
  "M145 320 C100 170 385 150 430 290",
  "M430 290 C460 390 410 430 520 490"
] as const;
export const journeyPath = "M72 395 C-10 210 100 55 270 75 C440 80 580 210 520 360 C450 525 200 510 145 320 C100 170 385 150 430 290 C460 390 410 430 520 490";

// Mobile follows the actual chapter positions, not a scaled desktop diagram.
export function mobileJourneySegments(stops: readonly number[]): string[] {
  return stops.slice(0, -1).map((start, index) => {
    const end = stops[index + 1];
    const distance = end - start;
    const bend = index % 2 === 0 ? 40 : 8;
    return `M24 ${start} C${bend} ${start + distance * 0.3} ${48 - bend} ${start + distance * 0.7} 24 ${end}`;
  });
}

export function joinJourneySegments(segments: readonly string[]): string {
  return segments.map((segment, index) => index === 0 ? segment : segment.slice(segment.indexOf("C"))).join(" ");
}
