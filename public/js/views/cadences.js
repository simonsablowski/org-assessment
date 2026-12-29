import { h, s } from '../dom.js';
import { analyseCadences, HORIZON_DAYS } from '../analysis/cadences.js';
import { CADENCE_FORMATS } from '../defaults.js';
import { fittedText, FONTS } from '../text.js';
import { pageHead, describe } from './page.js';
import { ENTITIES, INK as INK_COLOUR, PROBLEM, PROBLEM_STROKE, PROBLEM_TEXT, TEAL as TEAL_COLOUR, strokeFor } from '../palette.js';

const TEAL = TEAL_COLOUR;
const ALERT = PROBLEM;
const INK = INK_COLOUR;
const FORMAT_COLOURS = {
  'Written update': ENTITIES[0],
  'Review meeting': ENTITIES[1],
  'Working session': ENTITIES[3],
  'Informal touchpoint': ENTITIES[2],
};
const tierName = (tier) => (tier === null ? 'No tier' : `Tier ${tier}`);
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

function baseChart(width, height, mode) {
  return s('svg', {
    viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': 'Cadence analysis', class: 'chart',
    'data-export-name': `cadences-${mode}`, style: `min-width:${Math.min(width, 640)}px;max-width:${width}px`,
  });
}

// Timeline of the next 13 weeks: one row per touchpoint, one circle per occurrence, coloured by format.
function renderRhythm(result) {
  const labelX = 56;
  const axisX = 240;
  const weekW = 52;
  const weeks = HORIZON_DAYS / 7;
  const rowH = 32;
  const top = 40;
  const width = axisX + weeks * weekW + 16;
  const svg = baseChart(width, top + result.touchpoints.length * rowH + 8, 'rhythm');
  const dayX = (day) => axisX + (day / HORIZON_DAYS) * weeks * weekW;

  for (let week = 0; week < weeks; week++) {
    svg.append(s('text', { x: axisX + week * weekW + weekW / 2, y: 18, 'text-anchor': 'middle', class: 'row-label' }, `W${week + 1}`));
    svg.append(s('line', { x1: axisX + week * weekW, x2: axisX + week * weekW, y1: top - 8, y2: top + result.touchpoints.length * rowH, stroke: '#d5e0e3' }));
  }
  svg.append(s('line', { x1: axisX + weeks * weekW, x2: axisX + weeks * weekW, y1: top - 8, y2: top + result.touchpoints.length * rowH, stroke: '#d5e0e3' }));

  let lastTier;
  result.touchpoints.forEach((t, i) => {
    const y = top + i * rowH;
    if (i === 0 || t.tier !== lastTier) svg.append(s('text', { x: 0, y: y + rowH / 2, 'dominant-baseline': 'central', class: 'row-label' }, tierName(t.tier)));
    lastTier = t.tier;
    svg.append(s('line', { x1: axisX, x2: axisX + weeks * weekW, y1: y + rowH, y2: y + rowH, stroke: '#eef2f3' }));
    svg.append(fittedText(t.touchpoint, { x: axisX - 12, y: y + rowH / 2, maxWidth: axisX - labelX - 16, maxLines: 1, font: FONTS.bubbleName, class: 'matrix-head', anchor: 'end' }));
    const details = [`${t.touchpoint}: ${t.format}, every ${plural(t.interval, 'day')}`, t.participants && `Participants: ${t.participants}`, t.purpose && `Purpose: ${t.purpose}`].filter(Boolean).join('. ');
    if (t.days.length > 30) {
      // Touchpoints that take place almost every day would only draw a smear of circles, so they are shown as a bar.
      svg.append(s('g', {}, s('title', {}, details),
        s('rect', { x: axisX + 2, y: y + rowH / 2 - 8, width: weeks * weekW - 4, height: 16, rx: 8, fill: FORMAT_COLOURS[t.format], stroke: strokeFor(FORMAT_COLOURS[t.format]), 'stroke-width': 1 }),
        s('text', { x: axisX + (weeks * weekW) / 2, y: y + rowH / 2, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'row-label', fill: INK }, t.interval === 1 ? 'every day' : `every ${plural(t.interval, 'day')}`)));
    }
    for (const day of t.days.length > 30 ? [] : t.days) {
      svg.append(s('g', {}, s('title', {}, details), s('circle', { cx: dayX(day), cy: y + rowH / 2, r: 7.5, fill: FORMAT_COLOURS[t.format], stroke: strokeFor(FORMAT_COLOURS[t.format]), 'stroke-width': 1 })));
    }
    if (t.days.length === 0) svg.append(s('text', { x: axisX + 8, y: y + rowH / 2, 'dominant-baseline': 'central', class: 'row-label' }, `Every ${plural(t.interval, 'day')}`));
  });
  return svg;
}

// Grid of tiers and formats: how many touchpoints of each format a tier has, and how often the tier is contacted.
function renderTiers(result, formats) {
  const labelW = 90;
  const cellW = 160;
  const cellH = 48;
  const head = 52;
  const width = labelW + formats.length * cellW + 2 * 80 + 8;
  const svg = baseChart(width, head + result.tiers.length * cellH + 8, 'tiers');
  const max = Math.max(1, ...result.tiers.flatMap((t) => Object.values(t.formats)));

  formats.forEach((format, column) => {
    svg.append(fittedText(format, { x: labelW + column * cellW + cellW / 2, y: head / 2, maxWidth: cellW - 12, maxLines: 2, lineHeight: 16, font: FONTS.bubbleName, class: 'matrix-head' }));
  });
  ['Touchpoints', 'Per month'].forEach((label, i) => {
    svg.append(s('text', { x: labelW + formats.length * cellW + i * 80 + 40, y: head / 2, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'matrix-head' }, label));
  });

  result.tiers.forEach((tier, row) => {
    const y = head + row * cellH;
    svg.append(s('text', { x: 0, y: y + cellH / 2, 'dominant-baseline': 'central', class: 'matrix-head' }, tierName(tier.tier)));
    formats.forEach((format, column) => {
      const n = tier.formats[format];
      const x = labelW + column * cellW;
      svg.append(s('g', {},
        s('rect', { x, y, width: cellW, height: cellH, fill: n > 0 ? TEAL : '#fff', 'fill-opacity': n > 0 ? 0.15 + 0.7 * (n / max) : 1, stroke: '#d5e0e3' }),
        n > 0 && s('text', { x: x + cellW / 2, y: y + cellH / 2, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'matrix-value', fill: n / max > 0.55 ? '#fff' : INK }, n)));
    });
    svg.append(s('text', { x: labelW + formats.length * cellW + 40, y: y + cellH / 2, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'matrix-total' }, tier.count));
    svg.append(s('text', { x: labelW + formats.length * cellW + 120, y: y + cellH / 2, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'matrix-total' }, tier.perMonth));
  });
  return svg;
}

// Waits that are linked to a touchpoint: the wait compared with the rhythm of the touchpoint.
function renderWaiting(result) {
  const labelW = 230;
  const barW = 540;
  const rowH = 48;
  const top = 8;
  const width = labelW + barW + 150;
  const svg = baseChart(width, top + result.waits.length * rowH + 8, 'waiting');
  const scale = barW / Math.max(...result.waits.map((w) => Math.max(w.waiting, w.maximum)));

  result.waits.forEach((wait, row) => {
    const y = top + row * rowH;
    const cy = y + rowH / 2;
    svg.append(
      fittedText(`${wait.step}`, { x: labelW - 12, y: cy - 8, maxWidth: labelW - 16, maxLines: 1, font: FONTS.bubbleName, class: 'matrix-head', anchor: 'end' }),
      fittedText(wait.touchpoint.touchpoint, { x: labelW - 12, y: cy + 9, maxWidth: labelW - 16, maxLines: 1, font: FONTS.bubbleName, class: 'row-label', anchor: 'end' }),
      // The light bar is the longest possible wait, a full cycle of the touchpoint. The tick is the average wait.
      s('rect', { x: labelW, y: cy - 12, width: wait.maximum * scale, height: 24, fill: '#eef2f3', stroke: '#d5e0e3' }),
      s('rect', { x: labelW, y: cy - 8, width: Math.max(2, wait.waiting * scale), height: 16, fill: wait.longerThanCycle ? ALERT : TEAL, stroke: wait.longerThanCycle ? PROBLEM_STROKE : null, 'stroke-width': 1 }, s('title', {}, `${wait.step} waits ${plural(wait.waiting, 'day')} for "${wait.touchpoint.touchpoint}", which takes place every ${plural(wait.maximum, 'day')}`)),
      s('line', { x1: labelW + wait.expected * scale, x2: labelW + wait.expected * scale, y1: cy - 14, y2: cy + 14, stroke: INK, 'stroke-width': 2 }),
      s('text', { x: labelW + Math.max(wait.waiting, wait.maximum) * scale + 12, y: cy, 'dominant-baseline': 'central', class: 'matrix-total', fill: wait.longerThanCycle ? PROBLEM_TEXT : INK }, `${plural(wait.waiting, "day")}, cycle ${plural(wait.maximum, "day")}`),
    );
  });
  return svg;
}

const panel = (title, ...content) => h('div', { class: 'panel' }, h('h3', {}, title), ...content);

export function renderCadences(model, waitTime) {
  const result = analyseCadences(model, waitTime);

  const formatsPanel = panel('Formats',
    h('table', { class: 'table' },
      h('tbody', {}, ...model.formats.map((format) => h('tr', {},
        h('td', {}, h('span', { class: 'swatch', style: `background:${FORMAT_COLOURS[format]};border-color:${strokeFor(FORMAT_COLOURS[format])}` })),
        h('td', {}, h('strong', {}, format)),
        h('td', {}, CADENCE_FORMATS[format]))))));
  // Summary boxes below the chart, like the ones of the wait time analysis.
  const box = (label, value) => h('div', { class: 'card neutral' }, h('div', { class: 'card-label' }, label), h('div', { class: 'card-value' }, value));
  const summary = () => h('div', { class: 'cards cards-2' }, box('Touchpoints', result.touchpoints.length), box('Contacts per month', result.perMonth));

  const modes = [
    {
      id: 'rhythm', label: 'Rhythm', description: 'Every circle is one occurrence of a touchpoint with stakeholders in the next 13 weeks.',
      chart: renderRhythm(result), cards: summary(),
      side: [
        panel('How to read the chart',
          h('ul', { class: 'steps' },
            h('li', {}, 'A row is a touchpoint, a circle is one occurrence in the next 13 weeks.'),
            h('li', {}, 'The colour of the circle shows the format.'),
            h('li', {}, 'Touchpoints are grouped by the tier of the stakeholders, tier 1 first.'))),
        formatsPanel,
      ],
    },
    {
      id: 'tiers', hidden: true, label: 'By tier', description: 'The grid counts the touchpoints of each stakeholder tier by format and shows how often the tier is contacted.',
      chart: renderTiers(result, model.formats), cards: summary(),
      side: [
        panel('How to read the chart',
          h('ul', { class: 'steps' },
            h('li', {}, 'A row is a stakeholder tier, a column is a format.'),
            h('li', {}, 'A cell counts the touchpoints. The darker, the more.'),
            h('li', {}, 'Tier 1 stakeholders have high decision power and high resistance and need the most intensive cadence.'),
            h('li', {}, 'Tier 2 stakeholders benefit from regular lightweight updates.'),
            h('li', {}, 'Tier 3 stakeholders can be served with periodic updates and a clear channel to reach out.'))),
      ],
    },
  ];
  if (result.waits.length > 0) {
    modes.push({
      id: 'waiting', label: 'Waiting', description: 'Every wait time step that waits for a touchpoint is compared with the rhythm of that touchpoint.',
      chart: renderWaiting(result),
      cards: h('div', { class: 'cards cards-2' }, box('Waits longer than a cycle', result.longerThanCycle)),
      side: [
        panel('How to read the chart',
          h('ul', { class: 'steps' },
            h('li', {}, 'A row is a wait time step that waits for a touchpoint.'),
            h('li', {}, 'The light bar is the longest possible wait: a full cycle of the touchpoint. The black line is the average wait, half a cycle.'),
            h('li', {}, 'The coloured bar is the wait that was measured. Red means it is longer than a full cycle, so the rhythm of the touchpoint does not explain it.'))),
      ],
    });
  }

  const chartArea = h('div', { class: 'chart-scroll' });
  const side = h('div', { class: 'side' });
  const cards = h('div', { class: 'summary-col' });
  const layout = h('div', { class: 'split' }, h('div', { class: 'chart-stack' }, chartArea, cards), side);
  const toggle = h('div', { class: 'toggle', role: 'group', 'aria-label': 'View' });
  const description = describe('');
  const show = (id) => {
    const mode = modes.find((m) => m.id === id);
    description.textContent = mode.description;
    chartArea.replaceChildren(mode.chart);
    cards.replaceChildren(...(mode.cards ? [mode.cards] : []));
    side.replaceChildren(...mode.side);
    for (const button of toggle.children) button.setAttribute('aria-pressed', String(button.dataset.mode === id));
  };
  // A view with hidden: true stays in the code but is not offered. The toggle is left out when one view remains.
  const shown = modes.filter((m) => !m.hidden);
  for (const mode of shown) {
    const button = h('button', { type: 'button', 'data-mode': mode.id, 'aria-pressed': 'false' }, mode.label);
    button.addEventListener('click', () => show(mode.id));
    toggle.append(button);
  }
  show('rhythm');

  return h('section', {}, pageHead('Cadence analysis', layout), shown.length > 1 ? toggle : null, description, layout);
}
