import { h, s } from '../dom.js';
import { analyseDependencies } from '../analysis/dependencies.js';
import { fittedText, FONTS } from '../text.js';
import { placeLabels } from '../labels.js';
import { pageHead, describe } from './page.js';
import { LINE, strokeFor } from '../palette.js';
import { renderMatrix } from './matrix.js';

const NODE = { w: 140, h: 56 };
const LABEL = { w: 50, h: 15 };
const STYLES = {
  technical: { label: 'Technical', dash: null },
  approval: { label: 'Approval', dash: '9 6' },
  knowledge: { label: 'Knowledge', dash: '1.5 5' },
};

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
    s('marker', { id: 'arrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 8, markerHeight: 8, orient: 'auto-start-reverse' },
      s('path', { d: 'M0,0 L10,5 L0,10 z', fill: LINE }))));

  // Parallel links between the same two teams are drawn side by side.
  const groups = new Map();
  for (const link of result.dependencies) {
    const key = [link.team, link.dependsOn].sort().join('|');
    groups.set(key, [...(groups.get(key) ?? []), link]);
  }

  const labels = [];
  for (const [key, group] of groups) {
    const [a, b] = key.split('|');
    const pa = pos.get(a);
    const pb = pos.get(b);
    const len = Math.hypot(pb.x - pa.x, pb.y - pa.y);
    const perp = { x: -(pb.y - pa.y) / len, y: (pb.x - pa.x) / len };
    group.forEach((link, i) => {
      const offset = (i - (group.length - 1) / 2) * 34;
      const from = pos.get(link.team);
      const to = pos.get(link.dependsOn);
      // The line runs between the centres, moved sideways by `offset`. It starts where it leaves the box of
      // the team and ends where it enters the box it points to, so the arrow tip always touches that box.
      const start = { x: from.x + perp.x * offset, y: from.y + perp.y * offset };
      const direction = { x: to.x - from.x, y: to.y - from.y };
      const leaving = insideBox(from, start, direction);
      const entering = insideBox(to, start, direction);
      const tStart = leaving ? leaving[1] : 0;
      const tEnd = entering ? entering[0] : 1;
      const at = (t) => ({ x: start.x + direction.x * t, y: start.y + direction.y * t });
      const q1 = at(tStart);
      const q2 = at(tEnd);
      svg.append(s('line', {
        x1: q1.x, y1: q1.y, x2: q2.x, y2: q2.y,
        class: 'dep-line',
        'stroke-dasharray': STYLES[link.type].dash,
        'marker-end': 'url(#arrow)',
      }, s('title', {}, `${link.team} to ${link.dependsOn}: ${STYLES[link.type].label}, ${link.frequency} × ${link.risk} = ${link.cost}`)));
      // The label sits in the middle of its own line, on a white background, so that it is clear which line it belongs to.
      // Labels of parallel lines are staggered along the lines so that they do not touch the neighbouring line.
      // If that spot is taken by another label or a team box, the label slides along its line (see placeLabels).
      const text = `${link.frequency} × ${link.risk} = ${link.cost}`;
      const t0 = 0.5 + (i - (group.length - 1) / 2) * 0.28;
      const candidates = [t0, ...Array.from({ length: 33 }, (_, k) => 0.1 + k * 0.025).sort((a, b) => Math.abs(a - 0.5) - Math.abs(b - 0.5))]
        .map((t) => ({ x: q1.x + (q2.x - q1.x) * t, y: q1.y + (q2.y - q1.y) * t, w: LABEL.w, h: LABEL.h }));
      labels.push({ text, candidates });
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
  const placed = placeLabels(labels.map((l) => l.candidates), boxes);
  labels.forEach((l, i) => svg.append(s('text', { x: placed[i].x, y: placed[i].y + 4, 'text-anchor': 'middle', class: 'dep-label' }, l.text)));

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
      s('line', { x1: 2, x2: 58, y1: 4, y2: 4, class: 'dep-line', 'stroke-dasharray': STYLES[type].dash }));
    el.replaceWith(svgEl);
  });

  const calc = h('div', { class: 'panel' }, h('h3', {}, 'Calculation'), h('p', {}, model.formula),
    h('p', { class: 'muted' }, `Frequency: ${model.scales.frequency}. Risk: ${model.scales.risk}.`));

  const total = h('div', { class: 'cards cards-2' }, h('div', { class: 'card neutral' }, h('div', { class: 'card-label' }, 'Total coordination cost'), h('div', { class: 'card-value' }, result.totalCost)));

  const table = h('table', { class: 'table' },
    h('thead', {}, h('tr', {}, ...['Team', 'Outgoing', 'Incoming', 'Total'].map((t) => h('th', {}, t)))),
    h('tbody', {}, ...result.teams.map((t) => h('tr', {}, h('td', {}, t.name), h('td', {}, t.outgoing), h('td', {}, t.incoming), h('td', {}, h('strong', {}, t.total))))),
  );
  const teamsPanel = h('div', { class: 'table-box' }, h('h3', {}, 'Cost by team'), table,
    h('p', { class: 'muted' }, 'An arrow points from the team that depends to the team it depends on.'));

  // The matrix shows the same data as a grid. Its chart and legend replace the diagram when the view is switched.
  const matrixView = renderMatrix(result);
  const matrixLegend = h('div', { class: 'panel' }, h('h3', {}, 'How to read the matrix'),
    h('ul', { class: 'steps' },
      h('li', {}, 'A row depends on a column.'),
      h('li', {}, 'A darker cell means a higher coordination cost.'),
      h('li', {}, 'An orange frame marks two teams that depend on each other.'),
      h('li', {}, 'Teams are ordered by total cost.')),
    matrixView.matrix.mutualPairs > 0 && h('p', { class: 'muted' }, `${matrixView.matrix.mutualPairs} pair${matrixView.matrix.mutualPairs === 1 ? '' : 's'} of teams depend on each other.`));

  const chartArea = h('div', { class: 'chart-scroll' });
  const side = h('div', { class: 'side' });
  const layout = h('div', { class: 'split' });
  const chartStack = h('div', { class: 'chart-stack' }, chartArea, total, teamsPanel);
  const modes = [
    { id: 'diagram', label: 'Diagram', chart: svg, legend: diagramLegend, wide: count > 8, description: 'Every arrow points from a team to the team it depends on, and its label shows frequency times risk.' },
    { id: 'matrix', label: 'Matrix', chart: matrixView.svg, legend: matrixLegend, wide: count > 8, description: 'A row depends on a column, and the colour of a cell shows the coordination cost of everything that the row needs from the column.' },
  ];
  const toggle = h('div', { class: 'toggle', role: 'group', 'aria-label': 'View' });
  const description = describe('');
  const show = (id) => {
    const mode = modes.find((m) => m.id === id);
    description.textContent = mode.description;
    chartArea.replaceChildren(mode.chart);
    side.replaceChildren(mode.legend, calc);
    for (const button of toggle.children) button.setAttribute('aria-pressed', String(button.dataset.mode === id));
  };
  for (const mode of modes) {
    const button = h('button', { type: 'button', 'data-mode': mode.id, 'aria-pressed': 'false' }, mode.label);
    button.addEventListener('click', () => show(mode.id));
    toggle.append(button);
  }
  layout.append(chartStack, side);
  show('diagram');

  return h('section', {}, pageHead('Dependency analysis', layout), toggle, description, layout);
}
