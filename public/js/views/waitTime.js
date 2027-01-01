import { h, s, days } from '../dom.js';
import { legendPanel } from '../legend.js';
import { analyseWaitTime, UNCATEGORISED } from '../analysis/waitTime.js';
import { fittedText, FONTS } from '../text.js';
import { pageHead } from './page.js';
import { ENTITIES, TEAL, TEAL_STROKE, WAIT_BAR, WAIT_STROKE, strokeFor } from '../palette.js';

const TYPE_COLOURS = { cadence: ENTITIES[3], decision: ENTITIES[4], queue: ENTITIES[2], [UNCATEGORISED]: WAIT_BAR };

// mode 'overview': working and waiting only. mode 'types': each wait is coloured by its type.
// One ribbon shows the whole lead time, and every step has a bar: first the wait, then the work.
function renderChart(model, result, mode) {
  const steps = model.steps;
  const width = 800;
  const labelWidth = 130;
  const valueWidth = 170;
  const barX = labelWidth;
  const barSpace = width - labelWidth - valueWidth;
  const longest = Math.max(1, ...steps.map((step) => step.working + step.waiting));
  const scale = barSpace / longest;
  const rowH = 40;
  const top = 80;
  const height = top + steps.length * rowH + 8;
  const waitColour = (type) => (mode === 'types' ? TYPE_COLOURS[type] : WAIT_BAR);
  const waitLook = (type) => ({ fill: waitColour(type), stroke: mode === 'types' && type !== UNCATEGORISED ? strokeFor(TYPE_COLOURS[type]) : WAIT_STROKE, 'stroke-width': 1 });

  const svg = s('svg', { viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': 'Wait time chart', class: 'chart', 'data-export-name': mode === 'types' ? 'wait-types' : 'wait-time', style: `min-width:${Math.min(width, 640)}px;max-width:${width}px` });

  const ribbonW = width - barX;
  const dayX = (day) => barX + (day / Math.max(result.leadTime, 1)) * ribbonW;
  svg.append(s('text', { x: 0, y: 30, class: 'step-name', 'dominant-baseline': 'central' }, 'Lead time'));
  // The ribbon is clipped to one rounded shape, so it has the same corners as the step bars.
  const ribbon = s('g', { 'clip-path': 'url(#ribbon-clip)' });
  svg.append(s('defs', {}, s('clipPath', { id: 'ribbon-clip' }, s('rect', { x: barX, y: 16, width: ribbonW, height: 28, rx: 4 }))), ribbon);
  for (const seg of result.segments) {
    if (seg.length === 0) continue;
    const look = seg.kind === 'working' ? { fill: TEAL, stroke: TEAL_STROKE, 'stroke-width': 1 } : waitLook(seg.waitType);
    ribbon.append(s('rect', { x: dayX(seg.start), y: 16, width: Math.max(1, dayX(seg.start + seg.length) - dayX(seg.start)), height: 28, ...look },
      s('title', {}, `${seg.step}: ${seg.kind} ${days(seg.length)}`)));
  }

  steps.forEach((step, i) => {
    const y = top + i * rowH;
    const type = step.waitType ?? UNCATEGORISED;
    const waitW = step.waiting * scale;
    const workW = step.working * scale;
    const group = s('g', {}, s('title', {}, `${step.name}: waiting ${days(step.waiting)}, working ${days(step.working)}`));
    group.append(fittedText(step.name, { x: 0, y: y + 12, maxWidth: labelWidth - 12, maxLines: 1, font: FONTS.stepName, class: 'step-name', anchor: 'start' }));
    if (step.waiting > 0) group.append(s('rect', { x: barX, y, width: waitW, height: 24, rx: 4, ...waitLook(type) }));
    if (step.working > 0) group.append(s('rect', { x: barX + waitW, y, width: workW, height: 24, rx: 4, fill: TEAL, stroke: TEAL_STROKE, 'stroke-width': 1 }));
    group.append(s('text', { x: barX + waitW + workW + 10, y: y + 12, 'dominant-baseline': 'central', class: 'row-label' }, `${step.waiting} waiting, ${step.working} working`));
    svg.append(group);
  });
  return svg;
}

const card = (label, value, attrs = {}) =>
  h('div', { class: 'card', ...attrs }, h('div', { class: 'card-label' }, label), h('div', { class: 'card-value' }, value));

const MODES = [
  { id: 'overview', label: 'Work and wait', description: 'Every step is split into time spent working and time spent waiting.' },
  { id: 'types', label: 'Wait types', description: 'Every wait is categorised as cadence, decision gate or queue.' },
];

function renderOverviewCards(result) {
  return h('div', { class: 'cards cards-4' },
    card('Waiting', days(result.waiting), { class: 'card neutral' }),
    card('Working', days(result.working), { class: 'card neutral' }),
    card('Lead time', days(result.leadTime), { class: 'card neutral' }),
    card('Flow efficiency', `${Math.round(result.flowEfficiency * 100)}%`, { class: 'card neutral' }),
  );
}

function renderTypeCards(model, result) {
  const types = Object.keys(model.waitTypes);
  if (result.waitByType[UNCATEGORISED]) types.push(UNCATEGORISED);
  const label = (type) => model.waitTypes[type]?.name ?? 'Uncategorised';
  return h('div', { class: `cards cards-${types.length === 3 ? 3 : 4}` },
    ...types.map((type) => {
      const total = result.waitByType[type] ?? 0;
      const share = result.waiting === 0 ? 0 : Math.round((total / result.waiting) * 100);
      return h('div', { class: 'card', style: `background:${TYPE_COLOURS[type]};border-color:${type === UNCATEGORISED ? WAIT_STROKE : strokeFor(TYPE_COLOURS[type])}` },
        h('div', { class: 'card-label' }, label(type)),
        h('div', { class: 'card-value' }, days(total)),
        h('div', { class: 'card-label' }, `${share}% of waiting ${model.waitTypes[type]?.hint ?? ''}`.trim()));
    }));
}

const panel = (title, ...content) => h('div', { class: 'panel' }, h('h3', {}, title), ...content);

// The boxes below the chart. The wait types only matter in the view that colours the waits.
function renderLegend(model, result, mode) {
  const how = legendPanel('How to read the chart', [
    ['Row', 'A step of the process, in the order in which the work flows.'],
    ['Grey bar', 'The time spent waiting before the step.'],
    ['Teal bar', 'The time spent working on the step.'],
    ['Ribbon', 'The whole lead time at the top, in the same colours.'],
    mode === 'types' && ['Colour', 'The type of a wait.'],
    ['Efficiency', 'Flow efficiency is the working time divided by the lead time.'],
  ]);
  if (mode !== 'types') return [how];

  const types = Object.keys(model.waitTypes);
  if (result.waitByType[UNCATEGORISED]) types.push(UNCATEGORISED);
  return [how, panel('Wait types',
    h('table', { class: 'table' },
      h('tbody', {}, ...types.map((type) => h('tr', {},
        h('td', {}, h('span', { class: 'swatch', style: `background:${TYPE_COLOURS[type]}` })),
        h('td', {}, h('strong', {}, model.waitTypes[type]?.name ?? 'Uncategorised')),
        h('td', {}, type === UNCATEGORISED ? 'A wait without a type in the sheet.' : `Waiting ${model.waitTypes[type].hint}.`))))))];
}

export function renderWaitTime(model) {
  const result = analyseWaitTime(model);
  const modes = MODES;
  const chartArea = h('div', { class: 'chart-scroll' });
  const cards = h('div', { class: 'summary-col' });
  const side = h('div', { class: 'side' });
  const body = h('div', { class: 'split' }, h('div', { class: 'chart-stack' }, chartArea, cards), side);
  const description = h('p', { class: 'muted' });
  const toggle = h('div', { class: 'toggle', role: 'group', 'aria-label': 'View' });

  const show = (mode) => {
    description.textContent = modes.find((m) => m.id === mode).description;
    for (const button of toggle.children) button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
    chartArea.replaceChildren(renderChart(model, result, mode));
    cards.replaceChildren(mode === 'types' ? renderTypeCards(model, result) : renderOverviewCards(result));
    side.replaceChildren(...renderLegend(model, result, mode));
  };

  for (const mode of modes) {
    const button = h('button', { type: 'button', 'data-mode': mode.id }, mode.label);
    button.addEventListener('click', () => show(mode.id));
    toggle.append(button);
  }
  show(modes[0].id);
  return h('section', {}, pageHead('Wait time analysis', body), toggle, description, body);
}
