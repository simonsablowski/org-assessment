import { h, s } from '../dom.js';
import { analyseSkills, SKILL_LEVELS } from '../analysis/skills.js';
import { fittedText, FONTS } from '../text.js';
import { pageHead, describe } from './page.js';
import { PROBLEM, TEAL, TEAL_LIGHT } from '../palette.js';

const CELL_W = 76;
const CELL_H = 48;
const LABEL_WIDTH = 170;
const HEADER_HEIGHT = 44;
const GAP = PROBLEM;
const MET = TEAL;
const RADIUS = 16;

// A circle that is divided into four quarters. The level says how many quarters are filled, clockwise from the top:
// level 0 is empty, level 4 is full.
function pie(cx, cy, level, radius = RADIUS) {
  const parts = [s('circle', { cx, cy, r: radius, fill: '#fff' })];
  if (level >= 4) {
    parts.push(s('circle', { cx, cy, r: radius, fill: MET }));
  } else if (level > 0) {
    const angle = (level / 4) * 2 * Math.PI;
    const x = cx + radius * Math.sin(angle);
    const y = cy - radius * Math.cos(angle);
    parts.push(s('path', { d: `M ${cx} ${cy} L ${cx} ${cy - radius} A ${radius} ${radius} 0 ${level > 2 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)} Z`, fill: MET }));
  }
  parts.push(s('circle', { cx, cy, r: radius, fill: 'none', stroke: TEAL_LIGHT, 'stroke-width': 1 }));
  return parts;
}

// The same circle as a small icon for the table of levels.
const pieIcon = (level) => s('svg', { class: 'pie-icon', viewBox: '0 0 40 40', width: 32, height: 32, role: 'img', 'aria-label': SKILL_LEVELS[level] }, ...pie(20, 20, level, 17));

// One chart in three variants: what is there (current levels), what is needed (needed levels) and the gaps between them.
function renderChart(result, mode) {
  const gridX = LABEL_WIDTH;
  const gridY = HEADER_HEIGHT;
  const showGap = mode === 'gaps';
  const width = gridX + result.teams.length * CELL_W + (showGap ? 90 : 24);
  const height = gridY + result.skills.length * CELL_H + 8;

  const svg = s('svg', {
    viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': 'Skills analysis', class: 'chart', 'data-export-name': `skills-${mode}`,
    style: `min-width:${Math.min(width, 640)}px;max-width:${width}px`,
  });

  // The first word of a team name is enough as a column title, and the full name shows on hover.
  const firstWords = result.teams.map((team) => team.split(/[\s/&,]+/)[0]);
  const shortNames = result.teams.map((team, i) => (firstWords.filter((w) => w === firstWords[i]).length === 1 ? firstWords[i] : team));
  result.teams.forEach((team, column) => {
    const x = gridX + column * CELL_W + CELL_W / 2;
    svg.append(s('g', {}, s('title', {}, team),
      fittedText(shortNames[column], { x, y: gridY - 16, maxWidth: CELL_W - 6, maxLines: 1, font: FONTS.bubbleName, class: 'matrix-head' })));
  });
  if (showGap) svg.append(s('text', { x: gridX + result.teams.length * CELL_W + 14, y: gridY - 12, class: 'row-label' }, 'Gap'));

  result.skills.forEach((skill, row) => {
    const y = gridY + row * CELL_H;
    svg.append(fittedText(skill.name, { x: gridX - 12, y: y + CELL_H / 2, maxWidth: LABEL_WIDTH - 36, maxLines: 2, lineHeight: 16, font: FONTS.bubbleName, class: 'matrix-head', anchor: 'end' }));
    result.teams.forEach((team, column) => {
      const cell = skill.cells.get(team);
      const x = gridX + column * CELL_W;
      if (!cell) {
        svg.append(s('rect', { x, y, width: CELL_W, height: CELL_H, class: 'matrix-self' }));
        return;
      }
      const people = cell.people === null ? '' : `, ${cell.people} ${cell.people === 1 ? 'person' : 'people'}`;
      const details = `${team}: ${SKILL_LEVELS[cell.current]} (${cell.current}) now, ${SKILL_LEVELS[cell.needed]} (${cell.needed}) needed${people}`;
      const group = s('g', {}, s('title', {}, `${skill.name} - ${details}`));
      if (showGap) {
        const strength = cell.gap > 0 ? 0.25 + 0.75 * (cell.gap / 4) : 0.12;
        group.append(
          s('rect', { x, y, width: CELL_W, height: CELL_H, fill: cell.gap > 0 ? GAP : MET, 'fill-opacity': strength, stroke: '#d5e0e3', 'stroke-width': 1 }),
          s('text', { x: x + CELL_W / 2, y: y + CELL_H / 2, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'matrix-value', fill: cell.gap > 0 && strength > 0.5 ? '#fff' : '#222' }, cell.gap > 0 ? `-${cell.gap}` : '0'),
        );
      } else {
        group.append(
          s('rect', { x, y, width: CELL_W, height: CELL_H, fill: '#fff', stroke: '#d5e0e3', 'stroke-width': 1 }),
          ...pie(x + CELL_W / 2, y + CELL_H / 2, mode === 'current' ? cell.current : cell.needed),
        );
        // A ring around the circle marks a gap: the team is below the level it needs.
        if (mode === 'current' && cell.gap > 0) group.append(s('circle', { cx: x + CELL_W / 2, cy: y + CELL_H / 2, r: RADIUS + 4, fill: 'none', stroke: GAP, 'stroke-width': 1.5 }));
      }
      // An orange dot in the corner marks a skill that only one person in this team has.
      if (cell.singlePoint && mode !== 'needed') {
        group.append(s('circle', { cx: x + CELL_W - 9, cy: y + 9, r: 8, fill: GAP }), s('text', { x: x + CELL_W - 9, y: y + 9, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'skill-mark' }, '1'));
      }
      svg.append(group);
    });
    if (showGap) svg.append(s('text', { x: gridX + result.teams.length * CELL_W + 14, y: y + CELL_H / 2, 'dominant-baseline': 'central', class: 'matrix-total' }, skill.gap));
  });
  return svg;
}

const panel = (title, ...content) => h('div', { class: 'panel' }, h('h3', {}, title), ...content);

export function renderSkills(model) {
  const result = analyseSkills(model);

  const levels = panel('Levels',
    h('table', { class: 'table' },
      h('thead', {}, h('tr', {}, ...['Level', '', 'Meaning'].map((t) => h('th', {}, t)))),
      h('tbody', {}, ...SKILL_LEVELS.map((name, i) => h('tr', {}, h('td', {}, i), h('td', {}, pieIcon(i)), h('td', {}, h('strong', {}, name)))))));
  const box = (label, value) => h('div', { class: 'card neutral' }, h('div', { class: 'card-label' }, label), h('div', { class: 'card-value' }, value));
  const single = panel('Single points of failure',
    h('p', { class: 'muted' }, result.singlePoints.length > 0
      ? `Skills that only one person in a team has: ${result.singlePoints.map((p) => `${p.skill} (${p.team})`).join(', ')}.`
      : 'No team depends on one person for a skill.'));

  const modes = [
    {
      id: 'current', label: 'Current', description: 'The filled quarters of each circle show the level that a team has in a skill today.',
      chart: renderChart(result, 'current'),
      cards: h('div', { class: 'cards cards-2' }, box('Single points of failure', result.singlePoints.length)),
      side: [
        panel('How to read the chart',
          h('ul', { class: 'steps' },
            h('li', {}, 'A row is a skill, a column is a team.'),
            h('li', {}, 'The filled quarters of the circle show the level that the team has today.'),
            h('li', {}, 'An orange ring around a circle marks a gap: the team is below the level it needs.'),
            h('li', {}, 'An orange dot in a circle marks a single point of failure: a skill that only one person in that team has.'),
            h('li', {}, 'Skills are ordered by their total gap.'))),
        levels, single,
      ],
    },
    {
      id: 'needed', label: 'Needed', description: 'The filled quarters of each circle show the level that a team needs in a skill.',
      chart: renderChart(result, 'needed'),
      side: [
        panel('How to read the chart',
          h('ul', { class: 'steps' },
            h('li', {}, 'A row is a skill, a column is a team.'),
            h('li', {}, 'The filled quarters of the circle show the level that the team needs for its work in the next six to twelve months.'),
            h('li', {}, 'Skills are ordered by their total gap.'))),
        levels,
      ],
    },
    {
      id: 'gaps', label: 'Gaps', description: 'Every cell shows by how many levels a team is below the level it needs.',
      chart: renderChart(result, 'gaps'),
      cards: h('div', { class: 'cards cards-3' }, box('Gaps', result.gapCount), box('Total gap', result.totalGap), box('Single points of failure', result.singlePoints.length)),
      side: [
        panel('How to read the chart',
          h('ul', { class: 'steps' },
            h('li', {}, 'The gap is the needed level minus the current level.'),
            h('li', {}, 'Orange means the team is below the level it needs. The darker, the larger the gap.'),
            h('li', {}, 'Teal means the need is met. A team above the needed level has no gap.'),
            h('li', {}, 'The last column adds up the gaps of a skill.'),
            h('li', {}, 'Gaps counts the combinations of skill and team below the needed level.'),
            h('li', {}, 'Total gap is the sum of all gaps, in levels.'))),
        levels,
        single,
      ],
    },
  ];

  const chartArea = h('div', { class: 'chart-scroll' });
  const side = h('div', { class: 'side' });
  const cards = h('div', {});
  const layout = h('div', { class: 'split' }, h('div', { class: 'chart-stack' }, chartArea, cards), side);
  const toggle = h('div', { class: 'toggle', role: 'group', 'aria-label': 'View' });
  const description = describe('');
  const show = (id) => {
    const mode = modes.find((m) => m.id === id);
    description.textContent = mode.description;
    chartArea.replaceChildren(mode.chart);
    cards.replaceChildren(...(mode.cards ? [mode.cards] : []));
    side.replaceChildren(...mode.side);
    for (const button of toggle.children) button.setAttribute('aria-pressed', String(button.dataset.mode === id));
  };
  for (const mode of modes) {
    const button = h('button', { type: 'button', 'data-mode': mode.id, 'aria-pressed': 'false' }, mode.label);
    button.addEventListener('click', () => show(mode.id));
    toggle.append(button);
  }
  show('current');

  return h('section', {}, pageHead('Skills analysis', layout), toggle, description, layout);
}
