// Placement of labels so that they do not cover each other or other objects.
// Every label offers candidate positions in order of preference. Labels are placed one after the other, each at its
// first candidate that overlaps nothing placed so far; when no candidate is free, the one with the least overlap is used.
// The result depends only on the input, so a diagram looks the same every time.

// Rectangles are { x, y, w, h } with (x, y) at the centre.
export function overlapArea(a, b) {
  const dx = Math.min(a.x + a.w / 2, b.x + b.w / 2) - Math.max(a.x - a.w / 2, b.x - b.w / 2);
  const dy = Math.min(a.y + a.h / 2, b.y + b.h / 2) - Math.max(a.y - a.h / 2, b.y - b.h / 2);
  return dx > 0 && dy > 0 ? dx * dy : 0;
}

// `labels` is a list of arrays of candidate rectangles; `obstacles` are rectangles that labels must stay away from.
// Returns the chosen candidate of every label, in the same order.
export function placeLabels(labels, obstacles = []) {
  const taken = [...obstacles];
  return labels.map((candidates) => {
    let best = candidates[0];
    let bestOverlap = Infinity;
    for (const candidate of candidates) {
      const overlap = taken.reduce((sum, other) => sum + overlapArea(candidate, other), 0);
      if (overlap < bestOverlap) {
        best = candidate;
        bestOverlap = overlap;
        if (overlap === 0) break;
      }
    }
    taken.push(best);
    return best;
  });
}
