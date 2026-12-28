import { h, s, days } from '../dom.js';
import { analyseWaitTime, UNCATEGORISED } from '../analysis/waitTime.js';
import { fittedText, FONTS } from '../text.js';
import { exportButtons } from '../export.js';

const TYPE_COLOURS = { cadence: '#fbecbd', decision: '#fbd5d5', queue: '#e3d7ee', [UNCATEGORISED]: '#e6e6e6' };
const WAIT_NEUTRAL = '#e6e6e6';
const TEAL = '#0f5f6e';

// mode 'overview': working and waiting only. mode 'types': each wait is coloured by its type.
function renderChart(model, result, mode) {
  const steps = model.steps;
  // The chart grows with the number of steps, and scrolls sideways when it is wider than the page.
  const width = Math.max(960, 90 + steps.length * 106);
  const labelWidth = 90;
  const gap = 10;
  const colWidth = (width - labelWidth - gap * steps.length) / steps.length;
  const colX = (i) => labelWidth + gap + i * (colWidth + gap);
  const timelineX = labelWidth + gap;
  const timelineWidth = width - timelineX;
  const dayX = (day) => timelineX + (day / result.leadTime) * timelineWidth;
  const waitColour = (type) => (mode === 'types' ? TYPE_COLOURS[type] : WAIT_NEUTRAL);

  // The row with the share of items that are complete and accurate only appears when the sheet has such values.
  const hasQuality = steps.some((step) => typeof step.completeAccurate === 'number');
  const rows = { step: 10, working: 86, waiting: 132, quality: 178, timeline: hasQuality ? 236 : 190 };
  const svg = s('svg', { viewBox: `0 0 ${width} ${hasQuality ? 286 : 240}`, role: 'img', 'aria-label': 'Wait time chart', class: 'chart', 'data-export-name': mode === 'types' ? 'wait-types' : 'wait-time', style: width > 960 ? `min-width:${width}px` : null });

  for (const [label, y] of [['Step', rows.step + 30], ['Working', rows.working + 20], ['Waiting', rows.waiting + 20], ['Timeline', rows.timeline + 16]]) {
    svg.append(s('text', { x: 0, y, class: 'row-label' }, label));
  }

  if (hasQuality) {
    svg.append(s('text', { x: 0, class: 'row-label' }, s('tspan', { x: 0, y: rows.quality + 14 }, 'Complete and'), s('tspan', { x: 0, y: rows.quality + 29 }, 'accurate')));
  }

  steps.forEach((step, i) => {
    const x = colX(i);
    const mid = x + colWidth / 2;
    const type = step.waitType ?? UNCATEGORISED;
    svg.append(
      s('rect', { x, y: rows.step, width: colWidth, height: 64, rx: 12, fill: '#d4e9f7' }),
      fittedText(step.name, { x: mid, y: rows.step + 32, maxWidth: colWidth - 14, maxLines: 3, lineHeight: 17, font: FONTS.stepName, class: 'step-name' }),
      s('rect', { x, y: rows.working, width: colWidth, height: 34, rx: 8, fill: TEAL }),
      s('text', { x: mid, y: rows.working + 23, 'text-anchor': 'middle', class: 'cell-working' }, step.working),
      s('rect', { x, y: rows.waiting, width: colWidth, height: 34, rx: 8, fill: waitColour(type) }),
      s('text', { x: mid, y: rows.waiting + 23, 'text-anchor': 'middle', class: 'cell-waiting' }, step.waiting),
    );
    if (hasQuality) {
      const value = step.completeAccurate;
      svg.append(
        s('rect', { x, y: rows.quality, width: colWidth, height: 34, rx: 8, fill: '#fff', stroke: '#b9cfd4', 'stroke-width': 1.5 }),
        s('text', { x: mid, y: rows.quality + 23, 'text-anchor': 'middle', class: 'cell-quality' }, typeof value === 'number' ? `${value}%` : '–'),
      );
    }
  });

  for (const seg of result.segments) {
    if (seg.length === 0) continue;
    svg.append(
      s('rect', {
        x: dayX(seg.start),
        y: rows.timeline,
        width: Math.max(1, dayX(seg.start + seg.length) - dayX(seg.start)),
        height: 26,
        fill: seg.kind === 'working' ? TEAL : waitColour(seg.waitType),
      }, s('title', {}, `${seg.step}: ${seg.kind} ${days(seg.length)}`)),
    );
  }
  return svg;
}

const card = (label, value, attrs = {}) =>
  h('div', { class: 'card', ...attrs }, h('div', { class: 'card-label' }, label), h('div', { class: 'card-value' }, value));

const MODES = [
  { id: 'overview', label: 'Work and wait', description: 'Every step is split into time spent working and time spent waiting.' },
  { id: 'types', label: 'Wait types', description: 'Every wait is categorised as cadence, decision gate or queue.' },
];

function renderOverviewCards(result) {
  const quality = result.completeAccurate;
  return h('div', { class: `cards ${quality ? 'cards-5' : 'cards-4'}` },
    card('Waiting', days(result.waiting), { class: 'card neutral' }),
    card('Working', days(result.working), { class: 'card neutral' }),
    card('Lead time', days(result.leadTime), { class: 'card neutral' }),
    card('Flow efficiency', `${Math.round(result.flowEfficiency * 100)}%`, { class: 'card neutral' }),
    quality && card('Complete and accurate overall', `${Math.round(quality.rolled)}%`, { class: 'card neutral', title: `Product of the values of ${quality.steps} steps. Lowest: ${quality.lowest.name} (${quality.lowest.completeAccurate}%).` }),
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
      return h('div', { class: 'card', style: `background:${TYPE_COLOURS[type]}` },
        h('div', { class: 'card-label' }, label(type)),
        h('div', { class: 'card-value' }, days(total)),
        h('div', { class: 'card-label' }, `${share}% of waiting ${model.waitTypes[type]?.hint ?? ''}`.trim()));
    }));
}

export function renderWaitTime(model) {
  const result = analyseWaitTime(model);
  const body = h('div', {});
  const description = h('p', { class: 'muted' });
  const toggle = h('div', { class: 'toggle', role: 'group', 'aria-label': 'View' });

  const show = (mode) => {
    description.textContent = MODES.find((m) => m.id === mode).description;
    for (const button of toggle.children) button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
    body.replaceChildren(h('div', { class: 'chart-scroll' }, renderChart(model, result, mode)), mode === 'types' ? renderTypeCards(model, result) : renderOverviewCards(result));
  };

  for (const mode of MODES) {
    const button = h('button', { type: 'button', 'data-mode': mode.id }, mode.label);
    button.addEventListener('click', () => show(mode.id));
    toggle.append(button);
  }
  show(MODES[0].id);
  return h('section', {}, h('div', { class: 'page-head' }, h('h2', {}, 'Wait time analysis'), exportButtons()), toggle, description, body);
}
