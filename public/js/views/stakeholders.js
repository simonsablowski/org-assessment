import { h, s } from '../dom.js';
import { legendPanel } from '../legend.js';
import { analyseStakeholders } from '../analysis/stakeholders.js';
import { fittedText, FONTS } from '../text.js';
import { pageHead, describe } from './page.js';
import { RINGS, TRACK, TIER_FILLS, TIER_STROKES } from '../palette.js';

const TIER_COLOURS = TIER_FILLS;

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
      s('rect', { x, y: 0, width: colW, height, rx: 8, fill: TRACK }),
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
  [272, 204, 142].forEach((r, i) => svg.append(s('circle', { cx: c, cy: c, r: r * scale, fill: RINGS[i] })));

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

  // The FUI theme adds a radar sweep around the initiative. It is left out of exported charts.
  const sweepRadius = 272 * scale;
  const sweep = s('g', { class: 'radar-sweep fui-only', style: `--origin:${c}px ${c}px` });
  const steps = 14;
  for (let i = 0; i < steps; i++) {
    const a0 = (-80 + (80 / steps) * i) * (Math.PI / 180);
    const a1 = (-80 + (80 / steps) * (i + 1)) * (Math.PI / 180);
    const point = (a) => `${(c + sweepRadius * Math.sin(a)).toFixed(1)} ${(c - sweepRadius * Math.cos(a)).toFixed(1)}`;
    sweep.append(s('path', { d: `M ${c} ${c} L ${point(a0)} A ${sweepRadius} ${sweepRadius} 0 0 1 ${point(a1)} Z`, fill: 'var(--accent, #4fd8ff)', 'fill-opacity': (0.04 + 0.3 * ((i + 1) / steps)).toFixed(3) }));
  }
  svg.append(sweep);

  // The name sits inside its circle. A larger circle means more decision power.
  placed.forEach((p) => {
    svg.append(
      s('g', {},
        s('title', {}, `${p.name}: decision power ${p.influence}, need ${p.dependency}, support ${p.alignment}, contact ${p.communicationIntensity}, tier ${p.tier}`),
        p.tier === 1 && s('circle', { cx: p.x, cy: p.y, r: p.radius, fill: 'none', stroke: TIER_STROKES[p.tier], 'stroke-width': 1.5, class: 'ping fui-only' }),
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

  const how = legendPanel('How to read the chart', [
    ['Centre', 'The initiative sits in the middle.'],
    ['Size', 'A larger circle means more decision power.'],
    ['Distance', 'A shorter distance means stronger support.'],
    ['Lines', 'A thicker line means more frequent and closer contact with the stakeholder.'],
    ['Colour', 'The colour shows the tier.'],
  ]);

  const { tier1MinScore, tier2MinScore } = model.tiering;
  const tierBadge = (tier) => h('span', { class: 'tier-badge', style: `background:${TIER_COLOURS[tier]};border-color:${TIER_STROKES[tier]}` }, tier);
  const tierPanel = legendPanel('Tiers', [
    ['Score', 'Decision power + need + resistance'],
    ['Resistance', '6 minus support, so low support means high resistance'],
    [tierBadge(1), `From a score of ${tier1MinScore}`],
    [tierBadge(2), `From a score of ${tier2MinScore}`],
    [tierBadge(3), `Below ${tier2MinScore}`],
  ]);
  const tierTable = () => h('div', { class: 'table-box' }, h('h3', {}, 'Scores'),
    h('table', { class: 'table table-fixed table-compact' },
      h('thead', {}, h('tr', {}, h('th', { class: 'narrow' }, 'Tier'), h('th', {}, 'Stakeholder'), ...['Power', 'Need', 'Support', 'Contact', 'Resist.', 'Score'].map((t) => h('th', { class: 'num' }, t)))),
      h('tbody', {}, ...result.stakeholders.map((p) => h('tr', {},
        h('td', {}, h('span', { class: 'tier-badge', style: `background:${TIER_COLOURS[p.tier]};border-color:${TIER_STROKES[p.tier]}` }, p.tier)),
        h('td', {}, p.name), h('td', { class: 'num' }, p.influence), h('td', { class: 'num' }, p.dependency), h('td', { class: 'num' }, p.alignment), h('td', { class: 'num' }, p.communicationIntensity), h('td', { class: 'num' }, p.alignmentRisk), h('td', { class: 'num' }, h('strong', {}, p.score)))))));

  const tiersHow = legendPanel('How to read the chart', [
    ['Column', 'A column is a tier, and tier 1 stakeholders need the most attention.'],
    ['Order', 'Within a tier the stakeholder with the highest score comes first.'],
    ['Colour', 'The colours are the same as in the overview.'],
  ]);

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
