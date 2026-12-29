import { h, s } from '../dom.js';
import { analyseDependencies } from '../analysis/dependencies.js';
import { fittedText, FONTS } from '../text.js';
import { placeLabels } from '../labels.js';
import { pageHead, describe } from './page.js';
import { LINE, strokeFor } from '../palette.js';
import { renderMatrix } from './matrix.js';

const NODE = { w: 140, h: 56 };
const PILL = { w: 32, h: 24 };
// Dash patterns are multiples of the line width, so that a thin and a thick line show the same pattern.
const STYLES = {
  technical: { label: 'Technical', dash: () => null },
  approval: { label: 'Approval', dash: (w) => `${(w * 3).toFixed(1)} ${(w * 2).toFixed(1)}` },
  knowledge: { label: 'Knowledge', dash: (w) => `0.1 ${(w * 2).toFixed(1)}` },
};
const LEGEND_WIDTH = 3;

// The part of the line p + t * d (t from 0 to 1) that lies inside the box centred on `c`, as [enter, leave].
// Returns null when the line misses the box.
function insideBox(c, p, d) {
  let enter = 0;
  let leave = 1;
  for (const [origin, direction, half] of [[p.x - c.x, d.x, NODE.w / 2], [p.y - c.y, d.y, NODE.h / 2]]) {
    if (direction === 0) {
      if (Math.abs(origin) > half) return null;
      continue;
    }
    const t1 = (-half - origin) / direction;
    const t2 = (half - origin) / direction;
    enter = Math.max(enter, Math.min(t1, t2));
    leave = Math.min(leave, Math.max(t1, t2));
  }
  return enter <= leave ? [enter, leave] : null;
}

export function renderDependencies(model) {
  const result = analyseDependencies(model);
  // Teams sit on a circle. The circle grows with the number of teams so that neighbouring boxes do not overlap.
  const count = model.teams.length;
  const radius = Math.max(190, count > 2 ? 185 / (2 * Math.sin(Math.PI / count)) : 0);
  const pad = { x: 80, y: 40 };
  const width = 2 * pad.x + radius / 0.42;
  const height = 2 * pad.y + radius / 0.42;
  const pos = new Map(model.teams.map((t) => [t.id, {
    x: pad.x + (t.position.x / 100) * (width - 2 * pad.x),
    y: pad.y + (t.position.y / 100) * (height - 2 * pad.y),
  }]));

  const svg = s('svg', { viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': 'Dependency analysis', class: 'chart', 'data-export-name': 'dependencies', style: `min-width:${Math.min(Math.round(width), 760)}px;max-width:${Math.round(width)}px` });
  svg.append(s('defs', {},
    s('marker', { id: 'arrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 12, markerHeight: 12, markerUnits: 'userSpaceOnUse', orient: 'auto' },
      s('path', { d: 'M0,0 L10,5 L0,10 z', fill: LINE }))));

  // Parallel links between the same two teams are drawn as curves that bow to different sides.
  const groups = new Map();
  for (const link of result.dependencies) {
    const key = [link.team, link.dependsOn].sort().join('|');
    groups.set(key, [...(groups.get(key) ?? []), link]);
  }

  const inside = (c, p) => Math.abs(p.x - c.x) <= NODE.w / 2 && Math.abs(p.y - c.y) <= NODE.h / 2;
  const pills = [];
  for (const [key, group] of groups) {
    const [a, b] = key.split('|');
    const pa = pos.get(a);
    const pb = pos.get(b);
    const len = Math.hypot(pb.x - pa.x, pb.y - pa.y);
    const perp = { x: -(pb.y - pa.y) / len, y: (pb.x - pa.x) / len };
    group.forEach((link, i) => {
      const bow = group.length === 1 ? 28 : (i - (group.length - 1) / 2) * 56;
      const from = pos.get(link.team);
      const to = pos.get(link.dependsOn);
      const control = { x: (from.x + to.x) / 2 + perp.x * 2 * bow, y: (from.y + to.y) / 2 + perp.y * 2 * bow };
      const point = (t) => ({
        x: (1 - t) * (1 - t) * from.x + 2 * (1 - t) * t * control.x + t * t * to.x,
        y: (1 - t) * (1 - t) * from.y + 2 * (1 - t) * t * control.y + t * t * to.y,
      });
      // The curve starts where it leaves the box of its team and ends where it enters the box it points to.
      const steps = 240;
      let tStart = 0;
      let tEnd = 1;
      for (let k = 0; k <= steps; k += 1) if (inside(from, point(k / steps))) tStart = k / steps;
      for (let k = steps; k >= 0; k -= 1) if (inside(to, point(k / steps))) tEnd = k / steps;
      const samples = Array.from({ length: 41 }, (_, k) => point(tStart + ((tEnd - tStart) * k) / 40));
      const width = LEGEND_WIDTH;
      svg.append(s('path', {
        d: `M${samples.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L')}`,
        class: 'dep-line', 'stroke-width': width, 'stroke-dasharray': STYLES[link.type].dash(width), 'marker-end': 'url(#arrow)',
      }, s('title', {}, `${link.team} to ${link.dependsOn}: ${STYLES[link.type].label}, ${link.frequency} × ${link.risk} = ${link.cost}`)));
      // The cost sits in a pill on its own line. If that spot is taken, the pill slides along its line (see placeLabels).
      const candidates = Array.from({ length: 33 }, (_, k) => 0.1 + k * 0.025).sort((p, q) => Math.abs(p - 0.5) - Math.abs(q - 0.5))
        .map((t) => ({ ...point(tStart + (tEnd - tStart) * t), w: PILL.w, h: PILL.h }));
      pills.push({ text: String(link.cost), candidates });
    });
  }

  for (const team of model.teams) {
    const p = pos.get(team.id);
    const totals = result.teams.find((t) => t.name === team.name);
    svg.append(s('g', {},
      s('title', {}, totals ? `${team.name}: outgoing ${totals.outgoing}, incoming ${totals.incoming}, total ${totals.total}` : team.name),
      s('rect', { x: p.x - NODE.w / 2, y: p.y - NODE.h / 2, width: NODE.w, height: NODE.h, class: 'node', fill: team.colour, stroke: strokeFor(team.colour), 'stroke-width': 1.5 }),
      fittedText(team.name, { x: p.x, y: p.y, maxWidth: NODE.w - 16, maxLines: 2, lineHeight: 18, font: FONTS.nodeName, class: 'node-name' }),
    ));
  }
  const boxes = model.teams.map((team) => ({ x: pos.get(team.id).x, y: pos.get(team.id).y, w: NODE.w, h: NODE.h }));
  const placed = placeLabels(pills.map((l) => l.candidates), boxes);
  pills.forEach((l, i) => svg.append(s('g', {},
    s('rect', { x: placed[i].x - PILL.w / 2, y: placed[i].y - PILL.h / 2, width: PILL.w, height: PILL.h, rx: PILL.h / 2, class: 'dep-pill' }),
    s('text', { x: placed[i].x, y: placed[i].y, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'dep-label' }, l.text))));

  const diagramLegend = h('div', { class: 'panel' },
    h('h3', {}, 'Legend'),
    ...Object.entries(STYLES).map(([type, style]) => h('div', { class: 'legend-row' },
      h('svg', { class: 'legend-line', viewBox: '0 0 60 8' }),
      h('span', {}, style.label, ' ', h('small', {}, `(${result.byType[type] ?? 0})`)))),
  );
  // Legend lines are SVG, built separately because h() creates HTML elements.
  diagramLegend.querySelectorAll('svg').forEach((el, i) => {
    const type = Object.keys(STYLES)[i];
    const svgEl = s('svg', { class: 'legend-line', viewBox: '0 0 60 8' },
      s('line', { x1: 2, x2: 58, y1: 4, y2: 4, class: 'dep-line', 'stroke-width': LEGEND_WIDTH, 'stroke-dasharray': STYLES[type].dash(LEGEND_WIDTH) }));
    el.replaceWith(svgEl);
  });

  const calc = h('div', { class: 'panel' }, h('h3', {}, 'Calculation'), h('p', {}, model.formula),
    h('p', { class: 'muted' }, `Frequency: ${model.scales.frequency}. Risk: ${model.scales.risk}.`));

  const total = h('div', { class: 'cards cards-2' }, h('div', { class: 'card neutral' }, h('div', { class: 'card-label' }, 'Total coordination cost'), h('div', { class: 'card-value' }, result.totalCost)));

  const table = h('table', { class: 'table table-fixed' },
    h('thead', {}, h('tr', {}, h('th', {}, 'Team'), ...['Outgoing', 'Incoming', 'Total'].map((t) => h('th', { class: 'num' }, t)))),
    h('tbody', {}, ...result.teams.map((t) => h('tr', {}, h('td', {}, t.name), h('td', { class: 'num' }, t.outgoing), h('td', { class: 'num' }, t.incoming), h('td', { class: 'num' }, h('strong', {}, t.total))))),
  );
  const teamsPanel = h('div', { class: 'table-box' }, h('h3', {}, 'Cost by team'), table);
  // The calculation behind every line: frequency times risk.
  const linksPanel = h('div', { class: 'table-box' }, h('h3', {}, 'Dependencies'),
    h('table', { class: 'table table-fixed table-compact' },
      h('thead', {}, h('tr', {}, h('th', {}, 'From'), h('th', {}, 'Depends on'), h('th', { class: 'num' }, 'Freq.'), h('th', { class: 'num' }, 'Risk'), h('th', { class: 'num' }, 'Cost'))),
      h('tbody', {}, ...[...result.dependencies].sort((p, q) => q.cost - p.cost).flatMap((d) => [
        h('tr', { class: d.note ? 'has-note' : null },
          h('td', {}, d.team), h('td', {}, d.dependsOn), h('td', { class: 'num' }, d.frequency), h('td', { class: 'num' }, d.risk), h('td', { class: 'num' }, h('strong', {}, d.cost))),
        // The reasoning of the team, as written in the optional Note column, sits under its row.
        d.note ? h('tr', { class: 'row-note' }, h('td', { colspan: 5 }, d.note)) : null,
      ]))));

  // The matrix shows the same data as a grid. Its chart and legend replace the diagram when the view is switched.
  const matrixView = renderMatrix(result);
  const matrixLegend = h('div', { class: 'panel' }, h('h3', {}, 'How to read the matrix'),
    h('ul', { class: 'steps' },
      h('li', {}, 'A row depends on a column.'),
      h('li', {}, 'A darker cell means a higher coordination cost, and the number is the cost.'),
      h('li', {}, 'A red outline marks two teams that depend on each other.'),
      h('li', {}, 'Teams are ordered by total cost.')),
    matrixView.matrix.mutualPairs > 0 && h('p', { class: 'muted' }, `${matrixView.matrix.mutualPairs} pair${matrixView.matrix.mutualPairs === 1 ? '' : 's'} of teams depend on each other.`));

  const chartArea = h('div', { class: 'chart-scroll' });
  const side = h('div', { class: 'side' });
  const layout = h('div', { class: 'split' });
  const chartStack = h('div', { class: 'chart-stack' }, chartArea, total, teamsPanel, linksPanel);
  const modes = [
    { id: 'diagram', label: 'Diagram', chart: svg, legend: diagramLegend, wide: count > 8, description: 'Every arrow points from a team to the team it depends on. The number on an arrow is its coordination cost.' },
    { id: 'matrix', hidden: true, label: 'Matrix', chart: matrixView.svg, legend: matrixLegend, wide: count > 8, description: 'A row depends on a column, and the colour of a cell shows the coordination cost of everything that the row needs from the column.' },
  ];
  const toggle = h('div', { class: 'toggle', role: 'group', 'aria-label': 'View' });
  const description = describe('');
  const show = (id) => {
    const mode = modes.find((m) => m.id === id);
    description.textContent = mode.description;
    linksPanel.hidden = id !== 'diagram';
    chartArea.replaceChildren(mode.chart);
    side.replaceChildren(mode.legend, calc);
    for (const button of toggle.children) button.setAttribute('aria-pressed', String(button.dataset.mode === id));
  };
  // A view with hidden: true stays in the code but is not offered. The toggle is left out when one view remains.
  const shown = modes.filter((m) => !m.hidden);
  for (const mode of shown) {
    const button = h('button', { type: 'button', 'data-mode': mode.id, 'aria-pressed': 'false' }, mode.label);
    button.addEventListener('click', () => show(mode.id));
    toggle.append(button);
  }
  layout.append(chartStack, side);
  show('diagram');

  return h('section', {}, pageHead('Dependency analysis', layout), shown.length > 1 ? toggle : null, description, layout);
}
