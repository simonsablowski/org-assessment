import { h, s } from '../dom.js';
import { analyseStakeholders } from '../analysis/stakeholders.js';
import { fittedText, FONTS } from '../text.js';
import { placeLabels } from '../labels.js';
import { pageHead, describe } from './page.js';

const TIER_COLOURS = { 1: '#fbd5d5', 2: '#fbecbd', 3: '#d4e9f7' };
const TIER_STROKES = { 1: '#b03a2e', 2: '#b7861a', 3: '#2f7fb3' };

// Only the tier of each stakeholder: one column per tier, ordered by score.
function renderTiers(result) {
  const width = 720;
  const gap = 16;
  const colW = (width - 2 * gap) / 3;
  const chipH = 36;
  const top = 40;
  const tiers = [1, 2, 3].map((tier) => ({ tier, people: result.stakeholders.filter((p) => p.tier === tier).sort((a, b) => b.score - a.score || a.id.localeCompare(b.id)) }));
  const rows = Math.max(1, ...tiers.map((t) => t.people.length));
  const height = top + rows * (chipH + 8) + 8;
  const svg = s('svg', { viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': 'Stakeholder tiers', class: 'chart', 'data-export-name': 'stakeholder-tiers', style: `min-width:640px;max-width:${width}px` });

  tiers.forEach(({ tier, people }, i) => {
    const x = i * (colW + gap);
    svg.append(
      s('rect', { x, y: 0, width: colW, height, rx: 8, fill: '#f4f7f8' }),
      s('text', { x: x + 12, y: 26, class: 'step-name' }, `Tier ${tier}`),
    );
    people.forEach((p, n) => {
      const y = top + n * (chipH + 8);
      svg.append(s('g', {},
        s('title', {}, `${p.name}: score ${p.score}`),
        s('rect', { x: x + 8, y, width: colW - 16, height: chipH, rx: 8, fill: TIER_COLOURS[tier], stroke: TIER_STROKES[tier], 'stroke-width': 1.5 }),
        fittedText(`${p.id}: ${p.name}`, { x: x + colW / 2, y: y + chipH / 2, maxWidth: colW - 32, maxLines: 1, font: FONTS.bubbleName, class: 'bubble-name' })));
    });
  });
  return svg;
}

export function renderStakeholders(model) {
  const result = analyseStakeholders(model);
  // The map grows with the number of stakeholders so that bubbles and names keep apart.
  const scale = Math.max(1, Math.sqrt(model.stakeholders.length / 6.5));
  const size = Math.round(640 * scale);
  const c = size / 2;
  const radiusFor = (alignment) => (115 + (5 - alignment) * 37) * scale;
  const LABEL = { w: 124, h: 24 };

  const svg = s('svg', { viewBox: `0 0 ${size} ${size}`, role: 'img', 'aria-label': 'Stakeholder analysis', class: 'chart', 'data-export-name': 'stakeholders', style: `min-width:${Math.min(size, 700)}px;max-width:${size}px` });
  [265, 200, 135].forEach((r, i) => svg.append(s('circle', { cx: c, cy: c, r: r * scale, fill: ['#eef5fc', '#e1eef9', '#d4e8f6'][i] })));

  const people = [...model.stakeholders].sort((a, b) => a.id.localeCompare(b.id));
  const tiers = new Map(result.stakeholders.map((p) => [p.id, p]));
  const placed = people.map((person, i) => {
    const angle = (-90 + (360 / people.length) * i + 20) * (Math.PI / 180);
    const r = radiusFor(person.alignment);
    return { ...person, ...tiers.get(person.id), x: c + r * Math.cos(angle), y: c + r * Math.sin(angle), radius: 14 + person.influence * 4 };
  });

  for (const p of placed) {
    svg.append(s('line', {
      x1: c, y1: c, x2: p.x, y2: p.y, class: 'comm-line',
      'stroke-width': p.communicationIntensity === 0 ? 1 : 1.5 + p.communicationIntensity * 1.5,
      'stroke-dasharray': p.communicationIntensity === 0 ? '3 5' : null,
    }));
  }

  svg.append(
    s('rect', { x: c - 75, y: c - 20, width: 150, height: 40, rx: 4, class: 'centre-box' }),
    fittedText(model.initiative, { x: c, y: c, maxWidth: 134, maxLines: 2, lineHeight: 16, font: FONTS.nodeName, class: 'node-name' }),
  );

  // Names sit below their bubble, or above, beside or further away when that spot is taken.
  const obstacles = [{ x: c, y: c, w: 150, h: 40 }, ...placed.map((p) => ({ x: p.x, y: p.y, w: 2 * p.radius + 4, h: 2 * p.radius + 4 }))];
  const spots = placeLabels(placed.map((p) => {
    const below = p.y + p.radius + 4 + LABEL.h / 2;
    const above = p.y - p.radius - 4 - LABEL.h / 2;
    const side = p.radius + 4 + LABEL.w / 2;
    return [
      { x: p.x, y: below, ...LABEL }, { x: p.x, y: above, ...LABEL },
      { x: p.x + side, y: p.y, ...LABEL }, { x: p.x - side, y: p.y, ...LABEL },
      { x: p.x, y: below + 28, ...LABEL }, { x: p.x, y: above - 28, ...LABEL },
      { x: p.x + side, y: p.y + 28, ...LABEL }, { x: p.x - side, y: p.y - 28, ...LABEL },
    ];
  }), obstacles);

  placed.forEach((p, i) => {
    const spot = spots[i];
    svg.append(
      s('g', {},
        s('title', {}, `${p.name}: influence ${p.influence}, dependency ${p.dependency}, alignment ${p.alignment}, tier ${p.tier}`),
        s('circle', { cx: p.x, cy: p.y, r: p.radius, fill: TIER_COLOURS[p.tier], stroke: TIER_STROKES[p.tier], 'stroke-width': 2 }),
        fittedText(p.id, { x: p.x, y: p.y, maxWidth: p.radius * 2 - 10, maxLines: 1, font: FONTS.bubbleId, class: 'bubble-id' }),
        s('rect', { x: spot.x - LABEL.w / 2, y: spot.y - LABEL.h / 2, width: LABEL.w, height: LABEL.h, rx: 4, class: 'name-box' }),
        fittedText(p.name, { x: spot.x, y: spot.y, maxWidth: LABEL.w - 12, maxLines: 1, font: FONTS.bubbleName, class: 'bubble-name' }),
      ),
    );
  });

  // Crop the chart to its content, so that there is no empty space around it.
  const boxes = [{ x: c - 265 * scale, y: c - 265 * scale, w: 530 * scale, h: 530 * scale }];
  placed.forEach((p, i) => {
    boxes.push({ x: p.x - p.radius, y: p.y - p.radius, w: 2 * p.radius, h: 2 * p.radius });
    boxes.push({ x: spots[i].x - LABEL.w / 2, y: spots[i].y - LABEL.h / 2, w: LABEL.w, h: LABEL.h });
  });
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
      h('li', {}, h('strong', {}, 'Size. '), 'A larger circle means more influence.'),
      h('li', {}, h('strong', {}, 'Distance. '), 'A shorter distance means stronger alignment and support.'),
      h('li', {}, h('strong', {}, 'Lines. '), 'A thicker line means more intensive communication.'),
      h('li', {}, h('strong', {}, 'Colour. '), 'The colour shows the tier.')));

  const { tier1MinScore, tier2MinScore } = model.tiering;
  const tierPanel = h('div', { class: 'panel' }, h('h3', {}, 'Tiers'),
    h('ul', { class: 'steps' },
      h('li', {}, 'Score = influence + dependency + alignment risk.'),
      h('li', {}, 'Alignment risk = 6 minus alignment.'),
      h('li', {}, `Tier 1 from a score of ${tier1MinScore}, tier 2 from ${tier2MinScore}, tier 3 below.`)));
  const tierTable = () => h('div', { class: 'table-box' }, h('h3', {}, 'Scores'),
    h('table', { class: 'table' },
      h('thead', {}, h('tr', {}, ...['Tier', 'Stakeholder', 'Infl.', 'Dep.', 'Risk', 'Score'].map((t) => h('th', {}, t)))),
      h('tbody', {}, ...result.stakeholders.map((p) => h('tr', {},
        h('td', {}, h('span', { class: 'tier-badge', style: `background:${TIER_COLOURS[p.tier]};border-color:${TIER_STROKES[p.tier]}` }, p.tier)),
        h('td', {}, `${p.id}: ${p.name}`), h('td', {}, p.influence), h('td', {}, p.dependency), h('td', {}, p.alignmentRisk), h('td', {}, h('strong', {}, p.score)))))));

  const tiersHow = h('div', { class: 'panel' }, h('h3', {}, 'How to read the chart'),
    h('ul', { class: 'steps' },
      h('li', {}, 'A column is a tier, and tier 1 stakeholders need the most attention.'),
      h('li', {}, 'Within a tier the stakeholder with the highest score comes first.'),
      h('li', {}, 'The colours are the same as in the overview.')));

  const modes = [
    { id: 'overview', label: 'Overview', description: 'Stakeholders are placed around the initiative: a larger circle means more influence and a shorter distance means stronger alignment.', chart: svg, side: [how, tierPanel] },
    { id: 'tiers', label: 'Tiers', description: 'Every stakeholder is placed in its tier, which is calculated from influence, dependency and alignment risk.', chart: renderTiers(result), side: [tiersHow, tierPanel] },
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
  for (const mode of modes) {
    const button = h('button', { type: 'button', 'data-mode': mode.id, 'aria-pressed': 'false' }, mode.label);
    button.addEventListener('click', () => show(mode.id));
    toggle.append(button);
  }
  show('overview');
  return h('section', {}, pageHead('Stakeholder analysis', layout), toggle, description, layout);
}
