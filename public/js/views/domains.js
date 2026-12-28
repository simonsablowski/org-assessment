import { h, s, days } from '../dom.js';
import { CYNEFIN_DOMAINS } from '../defaults.js';
import { UNCLASSIFIED } from '../analysis/domains.js';

const TYPE_COLOURS = { cadence: '#fbecbd', decision: '#fbd5d5', queue: '#e3d7ee', uncategorised: '#e6e6e6' };
const RED = '#a8322a';

const ROW_H = 48;
const LABEL_W = 150;

// One row per domain: a bar of waiting time, split by wait type. Decision gates that do not fit the domain have a red outline.
export function renderDomainChart(result, waitTypes) {
  const width = 960;
  const rows = result.domains.filter((group) => group.steps.length > 0 || group.domain !== UNCLASSIFIED);
  const barX = LABEL_W + 8;
  const barW = width - barX - 180;
  const maxWaiting = Math.max(1, ...rows.map((group) => group.waiting));
  const height = rows.length * ROW_H + 16;
  const svg = s('svg', { viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': 'Waiting time by Cynefin domain', class: 'chart', 'data-export-name': 'wait-domains', style: 'max-width:960px' });

  rows.forEach((group, i) => {
    const y = 8 + i * ROW_H;
    svg.append(s('text', { x: 0, y: y + 18, class: 'step-name' }, group.domain));
    svg.append(s('text', { x: 0, y: y + 34, class: 'row-label' }, `${group.steps.length} ${group.steps.length === 1 ? 'step' : 'steps'}`));
    svg.append(s('rect', { x: barX, y: y + 6, width: barW, height: 28, rx: 6, fill: '#f4f7f8' }));
    let x = barX;
    for (const type of [...Object.keys(waitTypes), 'uncategorised']) {
      const value = group.byType[type] ?? 0;
      if (value === 0) continue;
      const w = (value / maxWaiting) * barW;
      const flagged = type === 'decision' && group.flagged.length > 0;
      svg.append(s('rect', { x, y: y + 6, width: w, height: 28, rx: 6, fill: TYPE_COLOURS[type], stroke: flagged ? RED : '#c9d4d7', 'stroke-width': flagged ? 2 : 1 }));
      x += w;
    }
    svg.append(s('text', { x: barX + barW + 12, y: y + 25, class: 'step-name' }, days(group.waiting)));
  });
  return svg;
}

const panel = (title, ...content) => h('div', { class: 'panel' }, h('h3', {}, title), ...content);

export function renderDomainLegend(result, waitTypes) {
  const how = panel('How to read the chart',
    h('ul', { class: 'steps' },
      h('li', {}, 'A row is a Cynefin domain, and the bar is the time that its steps spend waiting.'),
      h('li', {}, 'The colour of a bar section shows the type of the wait.'),
      h('li', {}, 'A red outline marks a decision gate in the complex or chaotic domain.'),
      h('li', {}, 'Steps without a domain in the sheet are shown as unclassified.')));

  const domains = panel('Domains',
    ...Object.entries(CYNEFIN_DOMAINS).map(([name, domain]) => h('div', { class: 'domain-entry' },
      h('strong', {}, name), `: ${domain.approach}`,
      h('p', { class: 'muted' }, domain.description))));

  const types = panel('Wait types',
    h('table', { class: 'table' },
      h('tbody', {}, ...[...Object.keys(waitTypes), 'uncategorised'].map((type) => h('tr', {},
        h('td', {}, h('span', { class: 'swatch', style: `background:${TYPE_COLOURS[type]}` })),
        h('td', {}, h('strong', {}, waitTypes[type]?.name ?? 'Uncategorised')))))));

  const flaggedPanel = panel('Decision gates that do not fit',
    h('div', { class: 'big-number' }, result.flagged.length),
    h('p', { class: 'muted' }, result.flagged.length === 0
      ? 'No decision gate waits in the complex or chaotic domain.'
      : `${days(result.flaggedWaiting)} of waiting for approval in a domain that needs experiments or immediate action.`),
    result.flagged.length > 0 && h('table', { class: 'table' },
      h('tbody', {}, ...result.flagged.map((item) => h('tr', {},
        h('td', {}, h('strong', {}, item.step)),
        h('td', {}, item.domain),
        h('td', {}, days(item.waiting)))))));

  return [how, flaggedPanel, domains, types];
}
