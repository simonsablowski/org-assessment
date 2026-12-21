// SVG text does not wrap by itself. These helpers measure text and fit it into a box:
// it wraps at spaces, hyphens and slashes, breaks a single word that is too wide, and ends with an
// ellipsis when it still does not fit in the allowed number of lines. The full text stays available as a tooltip.

import { s } from './dom.js';

// These mirror the font rules in css/styles.css for the same classes. Sizes are SVG units.
export const FONTS = {
  stepName: "600 14px Nunito, system-ui, sans-serif",
  nodeName: "700 15px Nunito, system-ui, sans-serif",
  bubbleName: "600 12.5px Nunito, system-ui, sans-serif",
  bubbleId: "700 18px Nunito, system-ui, sans-serif",
};

let context;
function canvasMeasure(text, font) {
  context ??= document.createElement('canvas').getContext('2d');
  context.font = font;
  return context.measureText(text).width;
}

// Returns { lines, truncated }. `measure(text, font)` returns the width of the text and can be replaced in tests.
export function fitLines(text, { maxWidth, maxLines, font }, measure = canvasMeasure) {
  const width = (t) => measure(t, font);
  const ellipsize = (t) => {
    let result = t.trimEnd();
    while (result && width(`${result}…`) > maxWidth) result = result.slice(0, -1).trimEnd();
    return `${result}…`;
  };

  const tokens = String(text ?? '').trim().replace(/\s+/g, ' ').match(/[^ \-/]+[-/]? ?|[-/] ?/g) ?? [];
  const lines = [];
  let line = '';

  const push = (value) => lines.push(value.trimEnd());
  for (const token of tokens) {
    if (width((line + token).trimEnd()) <= maxWidth) {
      line += token;
      continue;
    }
    if (line) push(line);
    line = token;
    // A single word that is wider than the box is broken between letters.
    while (width(line.trimEnd()) > maxWidth && line.length > 1) {
      let cut = line.length - 1;
      while (cut > 1 && width(line.slice(0, cut)) > maxWidth) cut--;
      push(line.slice(0, cut));
      line = line.slice(cut);
    }
  }
  if (line) push(line);

  if (lines.length <= maxLines) {
    // One long word on one line may still be too wide when it cannot be broken further.
    return { lines: lines.map((l) => (width(l) > maxWidth ? ellipsize(l) : l)), truncated: lines.some((l) => width(l) > maxWidth) };
  }
  const kept = lines.slice(0, maxLines);
  kept[maxLines - 1] = ellipsize(kept[maxLines - 1]);
  return { lines: kept, truncated: true };
}

// A <text> element whose lines are centred on (x, y) and fit into maxWidth.
export function fittedText(text, { x, y, maxWidth, maxLines = 1, lineHeight = 18, font, class: className, anchor = 'middle' }) {
  const { lines, truncated } = fitLines(text, { maxWidth, maxLines, font });
  const first = y - ((lines.length - 1) * lineHeight) / 2;
  return s('text', { x, y: first, 'text-anchor': anchor, class: className, 'dominant-baseline': 'central' },
    ...lines.map((line, i) => s('tspan', { x, y: first + i * lineHeight }, line)),
    truncated && s('title', {}, String(text)),
  );
}
