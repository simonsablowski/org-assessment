import { h, s, days } from '../dom.js';
import { analyseWaitTime } from '../analysis/waitTime.js';

const TYPE_COLOURS = { cadence: '#fbecbd', decision: '#fbd5d5', queue: '#e3d7ee' };
const TEAL = '#0f5f6e';

export function renderWaitTime(model) {
  const result = analyseWaitTime(model);
  const steps = model.steps;

  const width = 960;
  const labelWidth = 90;
  const gap = 10;
  const colWidth = (width - labelWidth - gap * steps.length) / steps.length;
  const colX = (i) => labelWidth + gap + i * (colWidth + gap);
  const timelineX = labelWidth + gap;
  const timelineWidth = width - timelineX;
  const dayX = (day) => timelineX + (day / result.leadTime) * timelineWidth;

  const rows = { step: 10, working: 86, waiting: 132, timeline: 190 };
  const height = 270;
  const svg = s('svg', { viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': model.title, class: 'chart' });

  for (const [label, y] of [['Step', rows.step + 30], ['Working', rows.working + 20], ['Waiting', rows.waiting + 20], ['Timeline', rows.timeline + 16]]) {
    svg.append(s('text', { x: 0, y, class: 'row-label' }, label));
  }

  steps.forEach((step, i) => {
    const x = colX(i);
    const mid = x + colWidth / 2;
    svg.append(
      s('rect', { x, y: rows.step, width: colWidth, height: 64, rx: 12, fill: '#d4e9f7' }),
      s('text', { x: mid, y: rows.step + 38, 'text-anchor': 'middle', class: 'step-name' }, step.name),
      s('rect', { x, y: rows.working, width: colWidth, height: 34, rx: 8, fill: TEAL }),
      s('text', { x: mid, y: rows.working + 23, 'text-anchor': 'middle', class: 'cell-working' }, step.working),
      s('rect', { x, y: rows.waiting, width: colWidth, height: 34, rx: 8, fill: TYPE_COLOURS[step.waitType] ?? '#e6e6e6' }),
      s('text', { x: mid, y: rows.waiting + 23, 'text-anchor': 'middle', class: 'cell-waiting' }, step.waiting),
    );
  });

  for (const seg of result.segments) {
    if (seg.length === 0) continue;
    svg.append(
      s('rect', {
        x: dayX(seg.start),
        y: rows.timeline,
        width: Math.max(1, dayX(seg.start + seg.length) - dayX(seg.start)),
        height: 26,
        fill: seg.kind === 'working' ? TEAL : (TYPE_COLOURS[seg.waitType] ?? '#e6e6e6'),
      }, s('title', {}, `${seg.step}: ${seg.kind} ${days(seg.length)}`)),
    );
  }

  for (const event of result.events) {
    const x = dayX(event.day);
    svg.append(
      s('line', { x1: x, x2: x, y1: rows.timeline - 10, y2: rows.timeline + 40, class: 'event-line' }),
      s('text', { x, y: rows.timeline + 58, 'text-anchor': 'middle', class: 'event-label' }, `Day ${event.day}: ${event.label.toLowerCase()}`),
    );
  }

  const card = (label, value, tone) =>
    h('div', { class: `card ${tone ?? ''}` }, h('div', { class: 'card-label' }, label), h('div', { class: 'card-value' }, value));

  const metrics = h('div', { class: 'cards cards-4' },
    card('Waiting', days(result.waiting), 'neutral'),
    card('Working', days(result.working), 'neutral'),
    card('Lead time', days(result.leadTime), 'neutral'),
    card('Flow efficiency', `${Math.round(result.flowEfficiency * 100)}%`, 'neutral'),
  );

  const byType = h('div', { class: 'cards cards-3' },
    ...Object.entries(model.waitTypes).map(([type, label]) =>
      h('div', { class: 'card', style: `background:${TYPE_COLOURS[type]}` },
        h('div', { class: 'card-label' }, label),
        h('div', { class: 'card-value' }, days(result.waitByType[type] ?? 0)))),
  );

  const messages = result.events
    .filter((e) => e.kind === 'deadline')
    .map((e) => e.lateBy > 0
      ? `The ${e.label.toLowerCase()} falls on day ${e.day}. The change arrives ${e.lateBy} days too late.`
      : `The ${e.label.toLowerCase()} falls on day ${e.day}. The change arrives in time.`);
  const biggest = Object.entries(result.waitByType).sort((a, b) => b[1] - a[1])[0];
  const insight = h('div', { class: 'banner' },
    ...messages.map((m) => h('p', {}, m)),
    biggest && h('p', {}, `${Math.round((biggest[1] / result.waiting) * 100)}% of the waiting is caused by ${model.waitTypes[biggest[0]].split(':')[0].toLowerCase()}. Faster working does not shorten any of these waits.`),
  );

  return h('section', {}, h('h2', {}, model.title), svg, metrics, byType, insight);
}
