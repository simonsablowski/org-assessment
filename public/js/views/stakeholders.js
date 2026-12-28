import { h, s } from '../dom.js';
import { analyseStakeholders } from '../analysis/stakeholders.js';
import { fittedText, FONTS } from '../text.js';
import { placeLabels } from '../labels.js';
import { pageHead, describe } from './page.js';

const TIER_COLOURS = { 1: '#fbd5d5', 2: '#fbecbd', 3: '#d4e9f7' };
const TIER_STROKES = { 1: '#b03a2e', 2: '#b7861a', 3: '#2f7fb3' };

export function renderStakeholders(model) {
  const result = analyseStakeholders(model);
  // The map grows with the number of stakeholders so that bubbles and names keep apart.
  const scale = Math.max(1, Math.sqrt(model.stakeholders.length / 6.5));
  const size = Math.round(640 * scale);
  const c = size / 2;
  const radiusFor = (alignment) => (115 + (5 - alignment) * 37) * scale;
  const LABEL = { w: 124, h: 24 };

  const svg = s('svg', { viewBox: `0 0 ${size} ${size}`, role: 'img', 'aria-label': 'Stakeholder analysis', class: 'chart', 'data-export-name': 'stakeholders', style: `min-width:${Math.min(size, 700)}px` });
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

  const how = h('div', { class: 'panel' }, h('h3', {}, 'How to read the map'),
    h('ul', { class: 'steps' },
      h('li', {}, h('strong', {}, 'Centre. '), 'The initiative sits in the middle.'),
      h('li', {}, h('strong', {}, 'Size. '), 'A larger circle means more influence.'),
      h('li', {}, h('strong', {}, 'Distance. '), 'A shorter distance means stronger alignment and support.'),
      h('li', {}, h('strong', {}, 'Lines. '), 'A thicker line means more intensive communication.'),
      h('li', {}, h('strong', {}, 'Colour. '), 'The colour shows the tier.')));

  const { tier1MinScore, tier2MinScore } = model.tiering;
  const tierPanel = h('div', { class: 'panel' }, h('h3', {}, 'Tiers'),
    h('p', { class: 'muted' }, `Score = influence + dependency + alignment risk (6 minus alignment). Tier 1 from ${tier1MinScore}, tier 2 from ${tier2MinScore}, otherwise tier 3.`),
    h('table', { class: 'table' },
      h('thead', {}, h('tr', {}, ...['Tier', 'Stakeholder', 'Infl.', 'Dep.', 'Risk', 'Score'].map((t) => h('th', {}, t)))),
      h('tbody', {}, ...result.stakeholders.map((p) => h('tr', {},
        h('td', {}, h('span', { class: 'tier-badge', style: `background:${TIER_COLOURS[p.tier]};border-color:${TIER_STROKES[p.tier]}` }, p.tier)),
        h('td', {}, `${p.id}: ${p.name}`), h('td', {}, p.influence), h('td', {}, p.dependency), h('td', {}, p.alignmentRisk), h('td', {}, h('strong', {}, p.score)))))));

  const layout = h('div', { class: `split${model.stakeholders.length > 9 ? ' split-wide' : ''}` }, h('div', { class: 'chart-scroll' }, svg), h('div', { class: 'side' }, how, tierPanel));
  return h('section', {}, pageHead('Stakeholder analysis', layout),
    describe('Stakeholders are placed around the initiative: a larger circle means more influence and a shorter distance means stronger alignment.'), layout);
}
