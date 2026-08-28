export type Star = {
  x: number; y: number; drawX: number; drawY: number;
  vx: number; vy: number; radius: number; phase: number;
  depth: number; alpha: number; active: number; color: string;
};
export type Connection = { from: number; to: number; alpha: number };

export function makeStars(width: number, height: number, compact: boolean, quiet = false): Star[] {
  const cap = compact ? 64 : 155;
  const count = Math.round(Math.min(cap, Math.max(48, width * height / (compact ? 6200 : 8400))) * (quiet ? 0.65 : 1));
  let seed = 2026 + count;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  return Array.from({ length: count }, (_, index) => {
    const x = random() * width, y = random() * height;
    return {
      x, y, drawX: x, drawY: y, vx: (random() - 0.5) * 8, vy: (random() - 0.5) * 8,
      radius: 0.7 + random() * 1.35, phase: random() * Math.PI * 2, depth: 0.3 + random() * 0.7,
      alpha: 0.4 + random() * 0.5, active: 0,
      color: index < 2 ? "234,254,7" : index % 3 === 0 ? "46,150,245" : "235,244,255"
    };
  });
}

// Local neighbourhoods replace the original all-pairs distance loop. Each node
// has a bounded degree, keeping the field readable even around the pointer.
export function connectStars(stars: Star[], reach: number, maxDegree = 3): Connection[] {
  const cells = new Map<string, number[]>();
  const degrees = new Uint8Array(stars.length);
  stars.forEach((star, index) => {
    const key = `${Math.floor(star.drawX / reach)},${Math.floor(star.drawY / reach)}`;
    const cell = cells.get(key);
    if (cell) cell.push(index); else cells.set(key, [index]);
  });
  const links: Connection[] = [];
  const reachSquared = reach * reach;
  stars.forEach((star, index) => {
    const cx = Math.floor(star.drawX / reach), cy = Math.floor(star.drawY / reach);
    for (let x = cx - 1; x <= cx + 1; x++) {
      for (let y = cy - 1; y <= cy + 1; y++) {
        for (const otherIndex of cells.get(`${x},${y}`) || []) {
          if (otherIndex <= index || degrees[index] >= maxDegree || degrees[otherIndex] >= maxDegree) continue;
          const other = stars[otherIndex];
          const dx = star.drawX - other.drawX, dy = star.drawY - other.drawY;
          const squared = dx * dx + dy * dy;
          if (squared >= reachSquared) continue;
          const proximity = 1 - Math.sqrt(squared) / reach;
          links.push({ from: index, to: otherIndex, alpha: proximity * (0.3 + Math.max(star.active, other.active) * 0.46) });
          degrees[index]++; degrees[otherIndex]++;
        }
      }
    }
  });
  return links;
}
