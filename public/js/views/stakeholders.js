import { h, s } from '../dom.js';
import { analyseStakeholders } from '../analysis/stakeholders.js';
import { fittedText, FONTS } from '../text.js';
import { pageHead, describe } from './page.js';
import { ENTITIES, strokeFor } from '../palette.js';

const TIER_COLOURS = { 1: ENTITIES[4], 2: ENTITIES[3], 3: ENTITIES[0] };
const TIER_STROKES = { 1: strokeFor(ENTITIES[4]), 2: strokeFor(ENTITIES[3]), 3: strokeFor(ENTITIES[0]) };

// Only the tier of each stakeholder: one column per tier, ordered by score.
function renderTiers(result) {
  const width = 720;
  const gap = 16;
  const colW = (width - 2 * gap) / 3;
  const chipH = 40;
  const top = 56;
  const tiers = [1, 2, 3].map((tier) => ({ tier, people: result.stakeholders.filter((p) => p.tier === tier).sort((a, b) => b.score - a.score || a.id.localeCompare(b.id)) }));
  const rows = Math.max(1, ...tiers.map((t) => t.people.length));
  const height = top + rows * (chipH + 8) + 8;
  const svg = s('svg', { viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': 'Stakeholder tiers', class: 'chart', 'data-export-name': 'stakeholder-tiers', style: `min-width:640px;max-width:${width}px` });

  tiers.forEach(({ tier, people }, i) => {
    const x = i * (colW + gap);
    svg.append(
      s('rect', { x, y: 0, width: colW, height, rx: 8, fill: '#f4f7f8' }),
      s('text', { x: x + 16, y: 32, 'dominant-baseline': 'central', class: 'step-name' }, `Tier ${tier}`),
    );
    people.forEach((p, n) => {
      const y = top + n * (chipH + 8);
      svg.append(s('g', {},
        s('title', {}, `${p.name}: score ${p.score}`),
        s('rect', { x: x + 16, y, width: colW - 32, height: chipH, rx: 8, fill: TIER_COLOURS[tier], stroke: TIER_STROKES[tier], 'stroke-width': 1.5 }),
        fittedText(p.name, { x: x + colW / 2, y: y + chipH / 2, maxWidth: colW - 48, maxLines: 1, font: FONTS.bubbleName, class: 'bubble-name' })));
    });
  });
  return svg;
}

export function renderStakeholders(model) {
  const result = analyseStakeholders(model);
  // The map grows with the number of stakeholders so that bubbles and names keep apart.
  const scale = Math.max(1, Math.sqrt(model.stakeholders.length / 5));
  const size = Math.round(560 * scale);
  const c = size / 2;
  const radiusFor = (alignment) => (112 + (5 - alignment) * 26) * scale;

  const svg = s('svg', { viewBox: `0 0 ${size} ${size}`, role: 'img', 'aria-label': 'Stakeholder analysis', class: 'chart', 'data-export-name': 'stakeholders', style: `min-width:${Math.min(size, 700)}px;max-width:${size}px` });
  [272, 204, 142].forEach((r, i) => svg.append(s('circle', { cx: c, cy: c, r: r * scale, fill: ['#eef5fc', '#e1eef9', '#d4e8f6'][i] })));

  const people = [...model.stakeholders].sort((a, b) => a.id.localeCompare(b.id));
  const tiers = new Map(result.stakeholders.map((p) => [p.id, p]));
  const OUTER = 272 * scale;
  // All distances are stretched by one factor, so that the circle of the stakeholder who is farthest out touches the outer ring.
  const bubble = (person) => 30 + person.influence * 3;
  const stretch = Math.min(...people.map((person) => (OUTER - bubble(person)) / radiusFor(person.alignment)));
  const placed = people.map((person, i) => {
    const angle = (-90 + (360 / people.length) * i + 20) * (Math.PI / 180);
    const r = radiusFor(person.alignment) * stretch;
    return { ...person, ...tiers.get(person.id), x: c + r * Math.cos(angle), y: c + r * Math.sin(angle), radius: bubble(person) };
  });

  for (const p of placed) {
    svg.append(s('line', {
      x1: c, y1: c, x2: p.x, y2: p.y, class: 'comm-line',
      'stroke-width': p.communicationIntensity === 0 ? 1 : 1.5 + p.communicationIntensity * 1.5,
      'stroke-dasharray': p.communicationIntensity === 0 ? '3 5' : null,
    }));
  }

  svg.append(
    s('circle', { cx: c, cy: c, r: 52, class: 'centre-box' }),
    fittedText(model.initiative, { x: c, y: c, maxWidth: 88, maxLines: 2, lineHeight: 16, font: FONTS.nodeName, class: 'node-name on-dark' }),
  );

  // The name sits inside its circle. A larger circle means more decision power.
  placed.forEach((p) => {
    svg.append(
      s('g', {},
        s('title', {}, `${p.name}: decision power ${p.influence}, need ${p.dependency}, support ${p.alignment}, contact ${p.communicationIntensity}, tier ${p.tier}`),
        s('circle', { cx: p.x, cy: p.y, r: p.radius, fill: TIER_COLOURS[p.tier], stroke: TIER_STROKES[p.tier], 'stroke-width': 1.5 }),
        fittedText(p.name, { x: p.x, y: p.y, maxWidth: p.radius * 2 - 16, maxLines: 2, lineHeight: 16, font: FONTS.bubbleName, class: 'bubble-name' }),
      ),
    );
  });

  // Crop the chart to its content, so that there is no empty space around it.
  const boxes = [{ x: c - 272 * scale, y: c - 272 * scale, w: 544 * scale, h: 544 * scale }];
  placed.forEach((p) => boxes.push({ x: p.x - p.radius, y: p.y - p.radius, w: 2 * p.radius, h: 2 * p.radius }));
  const pad = 8;
  const minX = Math.min(...boxes.map((b) => b.x)) - pad;
  const minY = Math.min(...boxes.map((b) => b.y)) - pad;
  const maxX = Math.max(...boxes.map((b) => b.x + b.w)) + pad;
  const maxY = Math.max(...boxes.map((b) => b.y + b.h)) + pad;
  svg.setAttribute('viewBox', `${minX} ${minY} ${maxX - minX} ${maxY - minY}`);
  svg.setAttribute('style', `min-width:${Math.min(Math.round(maxX - minX), 640)}px;max-width:${Math.round(maxX - minX)}px`);

  const how = h('div', { class: 'panel' }, h('h3', {}, 'How to read the chart'),
    h('ul', { class: 'steps' },
      h('li', {}, h('strong', {}, 'Centre. '), 'The initiative sits in the middle.'),
      h('li', {}, h('strong', {}, 'Size. '), 'A larger circle means more decision power, which is the power over the decision.'),
      h('li', {}, h('strong', {}, 'Distance. '), 'A shorter distance means stronger support.'),
      h('li', {}, h('strong', {}, 'Lines. '), 'A thicker line means more contact.'),
      h('li', {}, h('strong', {}, 'Colour. '), 'The colour shows the tier.'),
      h('li', {}, h('strong', {}, 'Name. '), 'The name of the stakeholder is written inside the circle.')));

  const { tier1MinScore, tier2MinScore } = model.tiering;
  const tierPanel = h('div', { class: 'panel' }, h('h3', {}, 'Tiers'),
    h('ul', { class: 'steps' },
      h('li', {}, 'Decision power is the power over the decision, need is what the work needs from them, and support is their attitude today.'),
      h('li', {}, 'Score = decision power + need + resistance.'),
      h('li', {}, 'Resistance = 6 minus support.'),
      h('li', {}, `Tier 1 from a score of ${tier1MinScore}, tier 2 from ${tier2MinScore}, tier 3 below.`)));
  const tierTable = () => h('div', { class: 'table-box' }, h('h3', {}, 'Scores'),
    h('table', { class: 'table table-fixed table-compact' },
      h('thead', {}, h('tr', {}, h('th', { class: 'narrow' }, 'Tier'), h('th', {}, 'Stakeholder'), ...['Power', 'Need', 'Resist.', 'Score'].map((t) => h('th', { class: 'num' }, t)))),
      h('tbody', {}, ...result.stakeholders.map((p) => h('tr', {},
        h('td', {}, h('span', { class: 'tier-badge', style: `background:${TIER_COLOURS[p.tier]};border-color:${TIER_STROKES[p.tier]}` }, p.tier)),
        h('td', {}, p.name), h('td', { class: 'num' }, p.influence), h('td', { class: 'num' }, p.dependency), h('td', { class: 'num' }, p.alignmentRisk), h('td', { class: 'num' }, h('strong', {}, p.score)))))));

  const tiersHow = h('div', { class: 'panel' }, h('h3', {}, 'How to read the chart'),
    h('ul', { class: 'steps' },
      h('li', {}, 'A column is a tier, and tier 1 stakeholders need the most attention.'),
      h('li', {}, 'Within a tier the stakeholder with the highest score comes first.'),
      h('li', {}, 'The colours are the same as in the overview.')));

  const modes = [
    { id: 'overview', label: 'Overview', description: 'Stakeholders are placed around the initiative: a larger circle means more decision power and a shorter distance means stronger support.', chart: svg, side: [how, tierPanel] },
    { id: 'tiers', hidden: true, label: 'Tiers', description: 'Every stakeholder is placed in its tier, which is calculated from decision power, need and resistance.', chart: renderTiers(result), side: [tiersHow, tierPanel] },
  ];
  const chartArea = h('div', { class: 'chart-scroll' });
  const below = h('div', {});
  const side = h('div', { class: 'side' });
  const layout = h('div', { class: 'split' }, h('div', { class: 'chart-stack' }, chartArea, below), side);
  const description = describe('');
  const toggle = h('div', { class: 'toggle', role: 'group', 'aria-label': 'View' });
  const show = (id) => {
    const mode = modes.find((m) => m.id === id);
    description.textContent = mode.description;
    chartArea.replaceChildren(mode.chart);
    below.replaceChildren(tierTable());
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
  show('overview');
  return h('section', {}, pageHead('Stakeholder analysis', layout), shown.length > 1 ? toggle : null, description, layout);
}
