import { s } from './dom.js';
import { TEAL, TEAL_LIGHT, PROBLEM, PROBLEM_STROKE, PAPER } from './palette.js';

export const PIE_RADIUS = 16;

// A circle that is divided into four quarters. Every segment fills the quarters from `from` to `to`, clockwise from the top.
// Level 0 is empty and level 4 is full. Fractions are allowed.
export function pie(cx, cy, segments, radius = PIE_RADIUS) {
  const parts = [s('circle', { cx, cy, r: radius, fill: PAPER })];
  for (const { from, to, fill, stroke } of segments) {
    const a0 = (Math.max(0, from) / 4) * 2 * Math.PI;
    const a1 = (Math.min(4, to) / 4) * 2 * Math.PI;
    if (a1 - a0 < 0.001) continue;
    if (a1 - a0 > 2 * Math.PI - 0.001) {
      parts.push(s('circle', { cx, cy, r: radius, fill, stroke, 'stroke-width': stroke ? 1 : null }));
      continue;
    }
    const p = (a) => `${(cx + radius * Math.sin(a)).toFixed(2)} ${(cy - radius * Math.cos(a)).toFixed(2)}`;
    parts.push(s('path', { d: `M ${cx} ${cy} L ${p(a0)} A ${radius} ${radius} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p(a1)} Z`, fill, stroke, 'stroke-width': stroke ? 1 : null, 'stroke-linejoin': 'round' }));
  }
  parts.push(s('circle', { cx, cy, r: radius, fill: 'none', stroke: TEAL_LIGHT, 'stroke-width': 1 }));
  return parts;
}

// The colours of the skills chart: teal is what a team has, orange is what it still needs.
export const have = (level) => ({ from: 0, to: level, fill: TEAL });
export const missing = (current, needed) => ({ from: current, to: needed, fill: PROBLEM, stroke: PROBLEM_STROKE });
