import { h, s } from '../dom.js';
import { analyseSkills, SKILL_LEVELS, SKILL_LEVEL_TEXT } from '../analysis/skills.js';
import { fittedText, FONTS } from '../text.js';
import { exportButtons } from '../export.js';

const CELL_W = 64;
const CELL_H = 44;
const LABEL_WIDTH = 170;
const HEADER_HEIGHT = 130;
const RIGHT = 90;
const GAP = '#a8322a';
const MET = '#0f5f6e';

// Heatmap: skills in rows, teams in columns. A cell shows "current of needed". Red means that the team is below the
// level it needs, the darker the larger the gap; teal means that the need is met; empty cells are not part of the sheet.
export function renderSkills(model) {
  const result = analyseSkills(model);
  const gridX = LABEL_WIDTH;
  const gridY = HEADER_HEIGHT;
  const width = gridX + result.teams.length * CELL_W + RIGHT;
  const height = gridY + result.skills.length * CELL_H + 8;

  const svg = s('svg', {
    viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': 'Skills map', class: 'chart', 'data-export-name': 'skills',
    style: `min-width:${Math.min(width, 640)}px`,
  });

  result.teams.forEach((team, column) => {
    const x = gridX + column * CELL_W + CELL_W / 2;
    svg.append(s('g', { transform: `translate(${x} ${gridY - 8}) rotate(-50)` },
      fittedText(team, { x: 0, y: 0, maxWidth: 150, maxLines: 1, font: FONTS.bubbleName, class: 'matrix-head', anchor: 'start' })));
  });
  svg.append(s('text', { x: gridX + result.teams.length * CELL_W + 14, y: gridY - 12, class: 'row-label' }, 'Gap'));

  result.skills.forEach((skill, row) => {
    const y = gridY + row * CELL_H;
    svg.append(fittedText(skill.name, { x: gridX - 12, y: y + CELL_H / 2, maxWidth: LABEL_WIDTH - 36, maxLines: 2, lineHeight: 15, font: FONTS.bubbleName, class: 'matrix-head', anchor: 'end' }));
    if (skill.singlePoint) {
      svg.append(s('g', {}, s('title', {}, 'Only one person in the organisation has this skill'),
        s('circle', { cx: 12, cy: y + CELL_H / 2, r: 7, fill: GAP }),
        s('text', { x: 12, y: y + CELL_H / 2, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'skill-mark' }, '1')));
    }
    result.teams.forEach((team, column) => {
      const cell = skill.cells.get(team);
      const x = gridX + column * CELL_W;
      if (!cell) {
        svg.append(s('rect', { x, y, width: CELL_W, height: CELL_H, class: 'matrix-self' }));
        return;
      }
      const strength = cell.gap > 0 ? 0.25 + 0.75 * (cell.gap / 4) : 0.12;
      const dark = cell.gap > 0 ? strength > 0.5 : false;
      const details = `${team}: ${SKILL_LEVELS[cell.current]} (${cell.current}) now, ${SKILL_LEVELS[cell.needed]} (${cell.needed}) needed${cell.people === null ? '' : `, ${cell.people} ${cell.people === 1 ? 'person' : 'people'}`}`;
      svg.append(s('g', {}, s('title', {}, `${skill.name} - ${details}`),
        s('rect', { x, y, width: CELL_W, height: CELL_H, fill: cell.gap > 0 ? GAP : MET, 'fill-opacity': strength, stroke: '#d5e0e3', 'stroke-width': 1 }),
        s('text', { x: x + CELL_W / 2, y: y + CELL_H / 2, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'matrix-value', fill: dark ? '#fff' : '#222' }, `${cell.current} / ${cell.needed}`)));
    });
    svg.append(s('text', { x: gridX + result.teams.length * CELL_W + 14, y: y + CELL_H / 2, 'dominant-baseline': 'central', class: 'matrix-total' }, skill.gap));
  });

  const legend = h('div', { class: 'panel' }, h('h3', {}, 'How to read the map'),
    h('ul', { class: 'steps' },
      h('li', {}, 'A row is a skill, a column is a team.'),
      h('li', {}, 'A cell shows the current level and the needed level.'),
      h('li', {}, 'Red means the team is below the level it needs. The darker, the larger the gap.'),
      h('li', {}, 'Teal means the need is met.'),
      h('li', {}, 'A red dot marks a single point of failure: a skill that only one person has.'),
      h('li', {}, 'Skills are ordered by their total gap.')));

  const levels = h('div', { class: 'panel' }, h('h3', {}, 'Levels'),
    h('table', { class: 'table' },
      h('thead', {}, h('tr', {}, ...['Level', 'Name', 'Meaning'].map((t) => h('th', {}, t)))),
      h('tbody', {}, ...SKILL_LEVELS.map((name, i) => h('tr', {}, h('td', {}, i), h('td', {}, h('strong', {}, name)), h('td', {}, SKILL_LEVEL_TEXT[i]))))),
    h('p', { class: 'muted' }, 'The gap is the needed level minus the current level. A team above the needed level has no gap.'));

  const gaps = h('div', { class: 'panel' }, h('h3', {}, 'Gaps'), h('div', { class: 'big-number' }, result.gapCount),
    h('p', { class: 'muted' }, 'Combinations of skill and team below the needed level.'));
  const total = h('div', { class: 'panel' }, h('h3', {}, 'Total gap'), h('div', { class: 'big-number' }, result.totalGap),
    h('p', { class: 'muted' }, 'The sum of all gaps, in levels.'));
  const single = h('div', { class: 'panel' }, h('h3', {}, 'Single points of failure'), h('div', { class: 'big-number' }, result.singlePoints.length),
    h('p', { class: 'muted' }, result.singlePoints.length > 0 ? `Only one person has: ${result.singlePoints.join(', ')}.` : 'No skill depends on one person.'));

  return h('section', {}, h('div', { class: 'page-head' }, h('h2', {}, 'Skills map'), exportButtons()),
    h('div', { class: `split${result.teams.length > 6 ? ' split-wide' : ''}` }, h('div', { class: 'chart-scroll' }, svg), h('div', { class: 'side' }, legend, levels, gaps, total, single)));
}
