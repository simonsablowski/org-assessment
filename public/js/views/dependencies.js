import { h, s } from '../dom.js';
import { analyseDependencies } from '../analysis/dependencies.js';

const NODE = { w: 140, h: 56 };
const STYLES = {
  technical: { label: 'Technical', dash: null },
  approval: { label: 'Approval', dash: '9 6' },
  knowledge: { label: 'Knowledge', dash: '1.5 5' },
};

// Point on the border of a rectangle around `c` in the direction of `toward`.
function clip(c, toward) {
  const dx = toward.x - c.x;
  const dy = toward.y - c.y;
  const k = 1 / Math.max(Math.abs(dx) / (NODE.w / 2), Math.abs(dy) / (NODE.h / 2));
  return { x: c.x + dx * k, y: c.y + dy * k };
}

export function renderDependencies(model) {
  const result = analyseDependencies(model);
  const width = 620;
  const height = 500;
  const pad = { x: 80, y: 40 };
  const pos = new Map(model.teams.map((t) => [t.id, {
    x: pad.x + (t.position.x / 100) * (width - 2 * pad.x),
    y: pad.y + (t.position.y / 100) * (height - 2 * pad.y),
  }]));

  const svg = s('svg', { viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': 'Dependency analysis', class: 'chart' });
  svg.append(s('defs', {},
    s('marker', { id: 'arrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 8, markerHeight: 8, orient: 'auto-start-reverse' },
      s('path', { d: 'M0,0 L10,5 L0,10 z', fill: '#222' }))));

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
      const p1 = clip(from, to);
      const p2 = clip(to, from);
      const move = (p) => ({ x: p.x + perp.x * offset, y: p.y + perp.y * offset });
      const q1 = move(p1);
      const q2 = move(p2);
      svg.append(s('line', {
        x1: q1.x, y1: q1.y, x2: q2.x, y2: q2.y,
        class: 'dep-line',
        'stroke-dasharray': STYLES[link.type].dash,
        'marker-end': 'url(#arrow)',
      }, s('title', {}, `${link.team} to ${link.dependsOn}: ${STYLES[link.type].label}, ${link.frequency} × ${link.risk} = ${link.cost}`)));
      // Labels sit at different positions along the line so that parallel links do not overlap.
      const t = group.length > 1 ? 0.5 + (i - (group.length - 1) / 2) * 0.0 : 0.5;
      labels.push({ x: q1.x + (q2.x - q1.x) * t + perp.x * 12 * Math.sign(offset || 1), y: q1.y + (q2.y - q1.y) * t + perp.y * 12 * Math.sign(offset || 1), text: `${link.frequency} × ${link.risk} = ${link.cost}` });
    });
  }

  for (const team of model.teams) {
    const p = pos.get(team.id);
    const lines = team.name.includes(' & ') ? team.name.replace(' & ', ' &\n').split('\n') : [team.name];
    svg.append(
      s('rect', { x: p.x - NODE.w / 2, y: p.y - NODE.h / 2, width: NODE.w, height: NODE.h, class: 'node', fill: team.colour }),
      s('text', { x: p.x, y: p.y + 5 - (lines.length - 1) * 9, 'text-anchor': 'middle', class: 'node-name' },
        ...lines.map((line, i) => s('tspan', { x: p.x, dy: i === 0 ? 0 : 18 }, line))),
    );
  }
  for (const l of labels) svg.append(s('text', { x: l.x, y: l.y + 4, 'text-anchor': 'middle', class: 'dep-label' }, l.text));

  const legend = h('div', { class: 'panel' },
    h('h3', {}, 'Legend'),
    ...Object.entries(STYLES).map(([type, style]) => h('div', { class: 'legend-row' },
      h('svg', { class: 'legend-line', viewBox: '0 0 60 8' }),
      h('span', {}, style.label, ' ', h('small', {}, `(${result.byType[type] ?? 0})`)))),
  );
  // Legend lines are SVG, built separately because h() creates HTML elements.
  legend.querySelectorAll('svg').forEach((el, i) => {
    const type = Object.keys(STYLES)[i];
    const svgEl = s('svg', { class: 'legend-line', viewBox: '0 0 60 8' },
      s('line', { x1: 2, x2: 58, y1: 4, y2: 4, class: 'dep-line', 'stroke-dasharray': STYLES[type].dash }));
    el.replaceWith(svgEl);
  });

  const calc = h('div', { class: 'panel' }, h('h3', {}, 'Calculation'), h('p', {}, model.formula),
    h('p', { class: 'muted' }, `Frequency: ${model.scales.frequency}. Risk: ${model.scales.risk}.`));

  const total = h('div', { class: 'panel' }, h('h3', {}, 'Total coordination cost'), h('div', { class: 'big-number' }, result.totalCost));

  const table = h('table', { class: 'table' },
    h('thead', {}, h('tr', {}, ...['Team', 'Outgoing', 'Incoming', 'Total'].map((t) => h('th', {}, t)))),
    h('tbody', {}, ...result.teams.map((t) => h('tr', {}, h('td', {}, t.name), h('td', {}, t.outgoing), h('td', {}, t.incoming), h('td', {}, h('strong', {}, t.total))))),
  );
  const teamsPanel = h('div', { class: 'panel' }, h('h3', {}, 'Cost by team'), table,
    h('p', { class: 'muted' }, 'An arrow points from the team that depends to the team it depends on.'));

  return h('section', {}, h('h2', {}, 'Dependency analysis'),
    h('div', { class: 'split' }, svg, h('div', { class: 'side' }, legend, calc, total, teamsPanel)));
}
