import { h, s } from '../dom.js';
import { legendPanel } from '../legend.js';
import { analyseSkills, SKILL_LEVELS } from '../analysis/skills.js';
import { fittedText, FONTS } from '../text.js';
import { pageHead, describe } from './page.js';
import { PROBLEM, PROBLEM_STROKE } from '../palette.js';
import { pie, have, missing } from '../pie.js';

const CELL_W = 76;
const CELL_H = 48;
const LABEL_WIDTH = 170;
const HEADER_HEIGHT = 44;

// The same circle as a small icon for the table of levels.
const pieIcon = (level) => s('svg', { class: 'pie-icon', viewBox: '0 0 40 40', width: 32, height: 32, role: 'img', 'aria-label': SKILL_LEVELS[level] }, ...pie(20, 20, [have(level)], 17));

// One chart: the teal quarters are the level a team has today, the red quarters are the levels that are still missing.
function renderChart(result) {
  const gridX = LABEL_WIDTH;
  const gridY = HEADER_HEIGHT;
  const width = gridX + result.teams.length * CELL_W + 24;
  const height = gridY + result.skills.length * CELL_H + 8;

  const svg = s('svg', {
    viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': 'Skills analysis', class: 'chart', 'data-export-name': 'skills',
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
      group.append(
        s('rect', { x, y, width: CELL_W, height: CELL_H, fill: '#fff', stroke: '#d5e0e3', 'stroke-width': 1 }),
        ...pie(x + CELL_W / 2, y + CELL_H / 2, [have(cell.current), missing(cell.current, cell.needed)]),
      );
      // A red dot in the corner marks a skill that only one person in this team has.
      if (cell.singlePoint) {
        group.append(s('circle', { cx: x + CELL_W - 9, cy: y + 9, r: 8, fill: PROBLEM, stroke: PROBLEM_STROKE, 'stroke-width': 1 }), s('text', { x: x + CELL_W - 9, y: y + 9, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'skill-mark' }, '1'));
      }
      svg.append(group);
    });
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

  const gapRows = result.skills.filter((skill) => skill.gap > 0);
  const gapTable = h('div', { class: 'table-box' }, h('h3', {}, 'Largest gaps'),
    gapRows.length === 0 ? h('p', {}, 'Every team has the level that it needs.')
      : h('table', { class: 'table table-fixed' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Skill'), h('th', { class: 'num' }, 'Teams below'), h('th', { class: 'num' }, 'Total gap'))),
        h('tbody', {}, ...gapRows.map((skill) => h('tr', {},
          h('td', {}, skill.name),
          h('td', { class: 'num' }, [...skill.cells.values()].filter((cell) => cell.gap > 0).length),
          h('td', { class: 'num' }, h('strong', {}, skill.gap)))))));
  const singleTable = h('div', { class: 'table-box' }, h('h3', {}, 'Single points of failure'),
    result.singlePoints.length === 0 ? h('p', {}, 'No team depends on one person for a skill.')
      : h('table', { class: 'table table-fixed' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Skill'), h('th', {}, 'Team'))),
        h('tbody', {}, ...result.singlePoints.map((p) => h('tr', {}, h('td', {}, p.skill), h('td', {}, p.team))))));
  const mode = {
    description: 'Teal quarters show the level that a team has today, and red quarters show the levels that are still missing to reach the level it needs.',
    cards: h('div', { class: 'cards cards-3' }, box('Gaps', result.gapCount), box('Total gap', result.totalGap), box('Single points of failure', result.singlePoints.length)),
    side: [
      legendPanel('How to read the chart', [
        ['Cell', 'A row is a skill and a column is a team.'],
        ['Teal', 'The level that the team has today.'],
        ['Red', 'The levels that are missing to reach the level that the team needs. A circle without red meets its need.'],
        ['Red dot', 'A single point of failure: a skill that only one person in that team has.'],
        ['Order', 'Skills are ordered by their total gap.'],
      ]),
      levels,
    ],
  };

  const layout = h('div', { class: 'split' }, h('div', { class: 'chart-stack' }, h('div', { class: 'chart-scroll' }, renderChart(result)), mode.cards, gapTable, singleTable), h('div', { class: 'side' }, ...mode.side));
  return h('section', {}, pageHead('Skills analysis', layout), describe(mode.description), layout);
}
