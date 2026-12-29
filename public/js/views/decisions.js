import { h, s, days } from '../dom.js';
import { CYNEFIN_DOMAINS } from '../defaults.js';
import { analyseDecisions } from '../analysis/decisions.js';
import { pageHead, describe } from './page.js';
import { ENTITIES, PROBLEM_STROKE, PROBLEM_TEXT, strokeFor } from '../palette.js';

const DOMAIN_COLOURS = { Clear: ENTITIES[1], Complicated: ENTITIES[0], Complex: ENTITIES[3], Chaotic: ENTITIES[4], Confused: ENTITIES[7] };
const RED = PROBLEM_STROKE;

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// Splits a long label into at most two lines.
function wrap(text, max = 44) {
  const lines = [''];
  for (const word of text.split(' ')) {
    const last = lines.length - 1;
    if (lines[last] === '' || (lines[last] + ' ' + word).length <= max) lines[last] = lines[last] === '' ? word : lines[last] + ' ' + word;
    else if (lines.length < 2) lines.push(word);
    else lines[last] += ' ' + word;
  }
  if (lines[1] && lines[1].length > max + 4) lines[1] = lines[1].slice(0, max + 3) + '…';
  return lines;
}

// A "nice" distance between the day labels of the axis.
function tickStep(total) {
  for (const step of [1, 2, 5, 10, 20, 50, 100]) if (total / step <= 10) return step;
  return 200;
}

// One row per decision in the order of the lifetime of the work. A bar starts when the previous decision was made.
function renderSequence(result) {
  const labelW = 290;
  const width = 780;
  const barX = labelW + 8;
  const barW = width - barX - 150;
  const rowH = 48;
  const top = 32;
  const height = top + result.decisions.length * rowH + 8;
  const total = Math.max(result.totalWaiting, 1);
  const x = (day) => barX + (day / total) * barW;
  const svg = s('svg', {
    viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': 'Decisions in sequence', class: 'chart',
    'data-export-name': 'decisions-sequence', style: `max-width:${width}px`,
  });

  const step = tickStep(total);
  for (let day = 0; day <= total; day += step) {
    svg.append(s('line', { x1: x(day), y1: top - 6, x2: x(day), y2: height - 8, stroke: '#e3e3e3' }));
    svg.append(s('text', { x: x(day), y: top - 12, class: 'row-label', 'text-anchor': 'middle' }, String(day)));
  }

  result.decisions.forEach((decision, i) => {
    const y = top + i * rowH;
    const lines = wrap(decision.decision);
    lines.forEach((line, n) => svg.append(s('text', { x: 0, y: y + rowH / 2 + (n - (lines.length - 1) / 2) * 16, 'dominant-baseline': 'central', class: 'row-label', 'text-anchor': 'start' }, line)));
    svg.append(s('rect', {
      x: x(decision.start), y: y + 8, width: Math.max((decision.waiting / total) * barW, 2), height: 32, rx: 8,
      fill: DOMAIN_COLOURS[decision.domain], stroke: decision.flagged ? RED : strokeFor(DOMAIN_COLOURS[decision.domain]), 'stroke-width': decision.flagged ? 2 : 1,
    }));
    const end = x(decision.start + decision.waiting);
    const label = `${days(decision.waiting)}${decision.approvals > 0 ? `, ${plural(decision.approvals, 'approval')}` : ''}`;
    svg.append(s('text', { x: end + 8, y: y + rowH / 2, 'dominant-baseline': 'central', class: 'row-label', style: decision.flagged ? `fill:${PROBLEM_TEXT}` : null }, decision.flagged ? `${label}, does not fit` : label));
  });
  return svg;
}

// One row per domain with the total time that its decisions wait.
function renderDomains(result) {
  const labelW = 110;
  const width = 780;
  const barX = labelW + 8;
  const barW = width - barX - 150;
  const rowH = 56;
  const max = Math.max(1, ...result.domains.map((d) => d.waiting));
  const svg = s('svg', {
    viewBox: `0 0 ${width} ${result.domains.length * rowH + 16}`, role: 'img', 'aria-label': 'Waiting time by Cynefin domain', class: 'chart',
    'data-export-name': 'decisions-domains', style: `max-width:${width}px`,
  });
  result.domains.forEach((item, i) => {
    const y = 8 + i * rowH;
    svg.append(s('text', { x: 0, y: y + 24, 'dominant-baseline': 'central', class: 'step-name' }, item.domain));
    svg.append(s('rect', { x: barX, y: y + 8, width: barW, height: 32, rx: 8, fill: '#f4f7f8' }));
    if (item.waiting > 0) {
      svg.append(s('rect', {
        x: barX, y: y + 8, width: (item.waiting / max) * barW, height: 32, rx: 8,
        fill: DOMAIN_COLOURS[item.domain], stroke: item.flagged > 0 ? RED : strokeFor(DOMAIN_COLOURS[item.domain]), 'stroke-width': item.flagged > 0 ? 2 : 1,
      }));
    }
    svg.append(s('text', { x: barX + barW + 12, y: y + 24, 'dominant-baseline': 'central', class: 'row-label' }, `${days(item.waiting)}, ${plural(item.count, 'decision')}, ${Math.round(item.share * 100)}%`));
  });
  return svg;
}

const panel = (title, ...content) => h('div', { class: 'panel' }, h('h3', {}, title), ...content);
const swatch = (domain) => h('span', { class: 'swatch', style: `background:${DOMAIN_COLOURS[domain]};border-color:${strokeFor(DOMAIN_COLOURS[domain])}` });

function legend(result, mode) {
  const how = panel('How to read the chart', h('ul', { class: 'steps' },
    ...[...(mode === 'sequence'
      ? [
        'A row is a decision that the work needs, in the order of its lifetime.',
        'The bar starts when the previous decision was made, and its length is the time that the decision waits.',
        'The colour of the bar shows the Cynefin domain of the decision.',
      ]
      : [
        'A row is a Cynefin domain, and the bar is the total time that its decisions wait.',
        'The label shows how many decisions the domain has and its share of the total waiting time.',
      ]),
    'A red outline around a bar flags a decision in the complex or chaotic domain that passes an approval gate.'].map((text) => h('li', {}, text))));

  const flagged = panel('Decisions that do not fit',
    h('p', { class: 'muted' }, result.flagged.length === 0
      ? 'No complex or chaotic decision passes an approval gate.'
      : `${days(result.flaggedWaiting)} of waiting in a domain that needs experiments or immediate action.`),
    result.flagged.length > 0 && h('table', { class: 'table' },
      h('tbody', {}, ...result.flagged.map((d) => h('tr', {},
        h('td', {}, h('strong', {}, d.decision)),
        h('td', {}, d.domain),
        h('td', { style: 'white-space:nowrap' }, days(d.waiting)))))));


  const domains = panel('Domains', ...Object.entries(CYNEFIN_DOMAINS).map(([name, domain]) => h('div', { class: 'domain-entry' },
    swatch(name), ' ', h('strong', {}, name), `: ${domain.approach}`,
    h('p', { class: 'muted' }, domain.description))));

  return [how, flagged, domains];
}

export function renderDecisions(model) {
  const result = analyseDecisions(model);
  const box = (label, value) => h('div', { class: 'card neutral' }, h('div', { class: 'card-label' }, label), h('div', { class: 'card-value' }, value));
  const summary = h('div', { class: 'cards cards-4' },
    box('Decisions that do not fit', result.flagged.length),
    box('Waiting for decisions', days(result.totalWaiting)),
    box('Decisions', result.decisions.length),
    box('Approval gates', result.approvals));
  const modes = [
    { id: 'sequence', label: 'Sequence', description: 'Every decision that the work needs is shown in the order of its lifetime, with its Cynefin domain and its wait.', chart: () => renderSequence(result) },
    { id: 'domains', hidden: true, label: 'Domains', description: 'The waiting time of all decisions is added up per Cynefin domain.', chart: () => renderDomains(result) },
  ];
  const chartArea = h('div', { class: 'chart-scroll' });
  const side = h('div', { class: 'side' });
  const layout = h('div', { class: 'split' }, h('div', { class: 'chart-stack' }, chartArea, summary), side);
  const description = describe('');
  const toggle = h('div', { class: 'toggle', role: 'group', 'aria-label': 'View' });

  const show = (id) => {
    const mode = modes.find((m) => m.id === id);
    description.textContent = mode.description;
    chartArea.replaceChildren(mode.chart());
    side.replaceChildren(...legend(result, id));
    for (const button of toggle.children) button.setAttribute('aria-pressed', String(button.dataset.mode === id));
  };
  // A view with hidden: true stays in the code but is not offered. The toggle is left out when one view remains.
  const shown = modes.filter((m) => !m.hidden);
  for (const mode of shown) {
    const button = h('button', { type: 'button', 'data-mode': mode.id, 'aria-pressed': 'false' }, mode.label);
    button.addEventListener('click', () => show(mode.id));
    toggle.append(button);
  }
  show('sequence');
  return h('section', {}, pageHead('Decision analysis', layout), shown.length > 1 ? toggle : null, description, layout);
}
