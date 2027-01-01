import { s } from '../dom.js';
import { buildMatrix } from '../analysis/dependencies.js';
import { fittedText, FONTS } from '../text.js';
import { PROBLEM_STROKE, TEAL as TEAL_COLOUR, INK as INK_COLOUR, GRID, PAPER, ON_TEAL } from '../palette.js';

const LABEL_WIDTH = 170;
const HEADER_HEIGHT = 130;
const TOTAL_WIDTH = 56;
// The cells grow while there are few teams, so that the matrix uses the space of the page (text sizes stay the same).
const TARGET_WIDTH = 760;
const MIN_CELL = 44;
const MAX_CELL = 64;
const ALERT = PROBLEM_STROKE;

// Matrix of the dependencies: rows depend on columns. The colour of a cell shows the coordination cost,
// an orange outline marks two teams that depend on each other.
export function renderMatrix(result) {
  const matrix = buildMatrix(result);
  const n = matrix.teams.length;
  const CELL = Math.max(MIN_CELL, Math.min(MAX_CELL, Math.floor((TARGET_WIDTH - LABEL_WIDTH - TOTAL_WIDTH) / n)));
  const gridX = LABEL_WIDTH;
  const gridY = HEADER_HEIGHT;
  const width = gridX + n * CELL + TOTAL_WIDTH + 8;
  const height = gridY + n * CELL + CELL + 8;

  const svg = s('svg', {
    viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': 'Dependency matrix', class: 'chart',
    'data-export-name': 'dependency-matrix', style: `min-width:${Math.min(Math.round(width), 640)}px;max-width:${Math.round(width)}px`,
  });

  // Column headers: the team that is depended on, written at an angle above its column.
  matrix.teams.forEach((team, column) => {
    const x = gridX + column * CELL + CELL / 2;
    svg.append(s('g', { transform: `translate(${x} ${gridY - 8}) rotate(-50)` },
      fittedText(team.name, { x: 0, y: 0, maxWidth: 150, maxLines: 1, font: FONTS.bubbleName, class: 'matrix-head', anchor: 'start' })));
  });
  svg.append(s('text', { x: gridX + (n * CELL) / 2, y: 14, 'text-anchor': 'middle', class: 'row-label' }, 'Depends on'));
  svg.append(s('text', { x: 0, y: gridY - 12, class: 'row-label' }, 'Team'));

  const framed = [];
  matrix.teams.forEach((team, row) => {
    const y = gridY + row * CELL;
    svg.append(fittedText(team.name, { x: 0, y: y + CELL / 2, maxWidth: LABEL_WIDTH - 16, maxLines: 2, lineHeight: 16, font: FONTS.bubbleName, class: 'matrix-head', anchor: 'start' }));

    matrix.cells[row].forEach((cell, column) => {
      const x = gridX + column * CELL;
      if (row === column) {
        svg.append(s('rect', { x, y, width: CELL, height: CELL, class: 'matrix-self' }));
        return;
      }
      const group = s('g', {});
      group.append(s('rect', { x, y, width: CELL, height: CELL, fill: PAPER, stroke: GRID, 'stroke-width': 1 }));
      if (cell) {
        const details = cell.items.map((d) => `${d.type}, ${d.frequency} × ${d.risk} = ${d.cost}`).join('; ');
        group.append(s('title', {}, `${team.name} depends on ${matrix.teams[column].name}: ${details}${cell.mutual ? ' (they depend on each other)' : ''}`));
        // The darker the teal, the higher the cost relative to the highest cost.
        const strength = Math.max(0.15, cell.cost / matrix.maxCost);
        group.append(
          s('rect', { x, y, width: CELL, height: CELL, fill: TEAL_COLOUR, 'fill-opacity': 0.15 + 0.7 * strength, stroke: GRID, 'stroke-width': 1 }),
          s('text', { x: x + CELL / 2, y: y + CELL / 2, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'matrix-value', fill: strength > 0.55 ? ON_TEAL : INK_COLOUR }, cell.cost));
        // Two teams that depend on each other get a red outline, drawn last so that no neighbour covers it.
        if (cell.mutual) framed.push(s('rect', { x: x + 1, y: y + 1, width: CELL - 2, height: CELL - 2, fill: 'none', stroke: ALERT, 'stroke-width': 2 }));
      }
      svg.append(group);
    });

    svg.append(s('text', { x: gridX + n * CELL + 10, y: y + CELL / 2, 'dominant-baseline': 'central', class: 'matrix-total' }, matrix.rowTotals[row]));
  });

  svg.append(...framed);

  // Totals below the columns: how much the other teams need from this team.
  const totalsY = gridY + n * CELL;
  svg.append(s('text', { x: 0, y: totalsY + CELL / 2, 'dominant-baseline': 'central', class: 'row-label' }, 'Needed by others'));
  matrix.columnTotals.forEach((value, column) => {
    svg.append(s('text', { x: gridX + column * CELL + CELL / 2, y: totalsY + CELL / 2, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'matrix-total' }, value));
  });
  svg.append(s('text', { x: gridX + n * CELL + 10, y: gridY - 12, class: 'row-label' }, 'Needs'));

  return { svg, matrix };
}
